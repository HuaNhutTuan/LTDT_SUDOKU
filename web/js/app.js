/**
 * =========================================================================
 * ĐIỀU PHỐI VIÊN ỨNG DỤNG WEB (MAIN MENU + 4 CHẾ ĐỘ CHƠI + TỰ TẠO MÀN CHƠI)
 * Thiết kế đáp ứng cho cả Máy tính (PC) và Điện thoại (Smartphone/Tablet)
 * =========================================================================
 */

/* ----------------- TRẠNG THÁI TOÀN CỤC KHU VỰC CHƠI (#view-play) ----------------- */
let currentAppView = "menu"; // 'menu' | 'play' | 'guide' | 'creator'
let playSubMode = "classic"; // 'classic' | 'dsatur' | 'lab' | 'race'

let playGraph = new SudokuGraph("9x9");
let playColors = new Array(81).fill(0);
let playPrecolored = new Array(81).fill(false);
let playInitialClues = new Array(81).fill(0);
let playPuzzleLabel = "Cấp độ: Dễ";
let playPuzzleBadgeClass = "badge-easy";

let cornerNotes = Array.from({ length: 81 }, () => new Set());
let centerNotes = Array.from({ length: 81 }, () => new Set());
let playInputMode = "normal"; // 'normal' | 'corner' | 'center'

let playSelectedVertex = null;
let playMistakes = 0;
let playTimerSeconds = 0;
let playTimerInterval = null;

const playUndoStack = [];
const playRedoStack = [];

// Trạng thái DSATUR / Lab / X-Ray / Heatmap / Time-Travel
let isXRayOn = false;
let xrayDigit = 1;
let isHeatmapOn = false;
let heatmapCounts = new Array(81).fill(0);

let pendingHint = null;
let hintTargetVertex = null;
let hintSecondaryVertices = [];

let simTrace = [];
let simIndex = -1;
let simTimer = null;
let simSpeedMs = 160;
let isSimPlaying = false;
let activeSimVertex = null;
let activeSimState = null;

let isTimeTravel = false;
let savedBeforeTimeTravel = null;

// Trạng thái Đua tốc độ với Máy (Race Mode)
let isRaceRunning = false;
let raceStartTime = 0;
let raceClockInterval = null;
let raceBotTimer = null;
let raceBotTrace = [];
let raceBotStepIdx = 0;
let raceBotBoard = [];
let raceBotFinished = false;
let raceBotDeadlocked = false;

// Con trỏ đề tuyển chọn
const curatedIndexPointers = { easy: 0, medium: 0, hard: 0, expert: 0 };
let activeLibraryTab = "easy";

/* ----------------- TRẠNG THÁI XƯỞNG TỰ TẠO MÀN CHƠI (#view-creator) ----------------- */
let creatorGraph = new SudokuGraph("9x9");
let creatorColors = new Array(81).fill(0);
let creatorSelectedVertex = 0;
const creatorUndoStack = [];
let creatorEditingId = null;
let lastFeasibilityCheck = null; // Lưu kết quả kiểm tra khả thi hợp lệ gần nhất
let importModalTarget = "creator"; // 'creator' | 'play'

/* =========================================================================
 * 1. KHỞI TẠO & ĐIỀU HƯỚNG MAIN MENU <-> 3 MỤC CHÍNH
 * ========================================================================= */
window.addEventListener("DOMContentLoaded", () => {
    // Khôi phục giao diện Sáng/Tối đã chọn
    try {
        const savedTheme = localStorage.getItem("sudoku_web_theme_v2");
        if (savedTheme === "dark" || savedTheme === "light") {
            document.body.setAttribute("data-theme", savedTheme);
        }
    } catch (e) {}

    initGuideSection();
    buildCreatorGridDOM();
    renderCreatorBoard();
    refreshUserProfileUI();

    // Khôi phục ván đang chơi của user hiện tại hoặc nạp đề mặc định
    if (!restorePlayGameState()) {
        loadCuratedIntoPlay("easy", 0, false);
    }
    startPlayTimer();

    // Kiểm tra nếu truy cập từ đường link chia sẻ màn chơi (?shared=...)
    const shared = UserVaultManager.parseSharedUrl();
    if (shared) {
        handleIncomingSharedPuzzle(shared);
    }

    window.addEventListener("resize", () => {
        if (currentAppView === "play") renderPlayBoard();
        if (currentAppView === "creator") renderCreatorBoard();
    });

    setupKeyboardShortcuts();
});

function switchAppView(viewName) {
    currentAppView = viewName;
    ["menu", "play", "guide", "creator"].forEach(v => {
        const sec = document.getElementById(`view-${v}`);
        const dbtn = document.getElementById(`dnav-${v}`);
        const mbtn = document.getElementById(`mnav-${v}`);
        if (sec) sec.classList.toggle("active", v === viewName);
        if (dbtn) dbtn.classList.toggle("active", v === viewName);
        if (mbtn) mbtn.classList.toggle("active", v === viewName);
    });

    if (viewName !== "play") {
        pauseSimulation();
    }

    if (viewName === "menu") {
        updateMainMenuSummary();
    } else if (viewName === "play") {
        setTimeout(() => renderPlayBoard(), 30);
    } else if (viewName === "creator") {
        renderCreatorVaultList();
        setTimeout(() => renderCreatorBoard(), 30);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function enterGameMode(subMode) {
    setPlaySubMode(subMode);
    switchAppView("play");
}

function openGuideTab(tabKey) {
    switchAppView("guide");
    switchGuideInnerTab(tabKey);
}

function resumeOrStartPlay() {
    switchAppView("play");
}

function scrollToSavedVault() {
    setTimeout(() => {
        const el = document.getElementById("creator-vault-section");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
}

function toggleTheme() {
    const next = document.body.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.body.setAttribute("data-theme", next);
    try {
        localStorage.setItem("sudoku_web_theme_v2", next);
    } catch (e) {}
}

function updateMainMenuSummary() {
    const saved = UserVaultManager.getSavedPuzzles();
    const filled = playColors.filter(c => c > 0).length;
    const total = playGraph.numVertices;
    const pct = Math.round((filled / total) * 100);

    const heroSaved = document.getElementById("hero-saved-count");
    if (heroSaved) heroSaved.textContent = saved.length;

    const titleEl = document.getElementById("hero-resume-title");
    const metaEl = document.getElementById("hero-resume-meta");
    if (titleEl && metaEl) {
        const modeNames = {
            classic: "Giải Truyền Thống",
            dsatur: "Trợ Lý DSATUR",
            lab: "Mô Phỏng Thuật Toán",
            race: "Đua Tốc Độ Với Máy"
        };
        titleEl.textContent = `${playPuzzleLabel} (${playGraph.variant})`;
        metaEl.textContent = `Chế độ: ${modeNames[playSubMode]} • Đã điền ${filled}/${total} ô (${pct}%)`;
    }
}

function refreshUserProfileUI() {
    const profile = UserVaultManager.getActiveProfile();
    const saved = UserVaultManager.getSavedPuzzles(profile.id);

    const nameEl = document.getElementById("active-profile-name");
    if (nameEl) nameEl.textContent = profile.name;

    const hCount = document.getElementById("header-saved-count");
    if (hCount) hCount.textContent = saved.length;

    document.querySelectorAll(".saved-count-inline").forEach(el => {
        el.textContent = saved.length;
    });
    document.querySelectorAll(".vault-owner-name").forEach(el => {
        el.textContent = profile.name;
    });

    updateMainMenuSummary();
    renderCreatorVaultList();
}

/* =========================================================================
 * 2. MỤC 1: 4 CHẾ ĐỘ CHƠI (CLASSIC, DSATUR, LAB, RACE)
 * ========================================================================= */
function setPlaySubMode(mode) {
    playSubMode = mode;
    ["classic", "dsatur", "lab", "race"].forEach(m => {
        const pill = document.getElementById(`mode-pill-${m}`);
        if (pill) pill.classList.toggle("active", m === mode);
    });

    const layout = document.getElementById("play-workspace-layout");
    if (layout) {
        layout.classList.toggle("mode-classic", mode === "classic");
    }

    // Ẩn/hiện các bảng chuyên biệt theo chế độ
    const xrayCard = document.getElementById("card-xray-panel");
    const solversCard = document.getElementById("card-solvers-panel");
    const raceSetup = document.getElementById("card-race-setup");
    const raceStrip = document.getElementById("race-live-strip");
    const raceMonitor = document.getElementById("card-race-bot-monitor");
    const inspectorCard = document.getElementById("card-dsatur-inspector");
    const simCard = document.getElementById("card-step-visualizer");

    if (mode !== "race" && isRaceRunning) {
        stopHumanVsAiRace();
    }

    if (xrayCard) xrayCard.style.display = (mode === "dsatur" || mode === "lab") ? "block" : "none";
    if (solversCard) solversCard.style.display = (mode === "lab" || mode === "dsatur") ? "block" : "none";
    if (raceSetup) raceSetup.style.display = (mode === "race") ? "block" : "none";
    if (raceStrip) raceStrip.classList.toggle("active", mode === "race");
    if (raceMonitor) raceMonitor.style.display = (mode === "race") ? "block" : "none";
    if (inspectorCard) inspectorCard.style.display = (mode !== "classic") ? "block" : "none";
    if (simCard) simCard.style.display = (mode === "lab") ? "block" : "none";

    if (mode === "classic") {
        isXRayOn = false;
        isHeatmapOn = false;
    }

    const bannerTitle = document.getElementById("mode-banner-title");
    const bannerDesc = document.getElementById("mode-banner-desc");
    const bannerAct = document.getElementById("mode-banner-quick-action");

    const modeConfigs = {
        classic: {
            title: "🧩 Chế độ 1 – Giải Sudoku Truyền Thống:",
            desc: "Giao diện tinh gọn, tập trung giải đố cổ điển với ghi chú nháp 2 lớp, tự kiểm tra xung đột và đồng hồ bấm giờ.",
            actionHtml: `<button class="btn btn-sm btn-primary" onclick="setPlaySubMode('dsatur')">🔬 Bật Trợ Lý DSATUR</button>`
        },
        dsatur: {
            title: "🔬 Chế độ 2 – Giải Sudoku Áp Dụng DSATUR:",
            desc: "Trực quan hóa 20 đỉnh kề, huy hiệu bậc bão hòa động sat(v) trên từng ô trống, miền màu hợp lệ MRV và Kính soi X-Ray.",
            actionHtml: `<button class="btn btn-sm btn-primary" onclick="highlightBestDsaturCell()">🎯 Tìm Đỉnh Max DSATUR</button>`
        },
        lab: {
            title: "⚡ Chế độ 3 – Mô Phỏng & So Sánh Thuật Toán:",
            desc: "Quan sát từng bước gán màu & quay lui của Welsh-Powell, DSATUR thuần túy và DSATUR + Quay lui, kèm Bản đồ nhiệt & Cây tìm kiếm.",
            actionHtml: `<button class="btn btn-sm btn-success" onclick="togglePlaySimulation()">▶ Mô Phỏng Ngay</button>`
        },
        race: {
            title: "🏁 Chế độ 4 – Thử Thách Đua Tốc Độ Với Máy:",
            desc: "Bạn tự giải trên bàn cờ chính trong khi Bot thuật toán giải song song theo thời gian thực. Ai hoàn thành trước sẽ chiến thắng!",
            actionHtml: `<button class="btn btn-sm btn-success" onclick="startHumanVsAiRace()">🏁 Khởi Động Cuộc Đua</button>`
        }
    };

    const cfg = modeConfigs[mode];
    if (bannerTitle) bannerTitle.textContent = cfg.title;
    if (bannerDesc) bannerDesc.textContent = " " + cfg.desc;
    if (bannerAct) bannerAct.innerHTML = cfg.actionHtml;

    if (mode === "race") {
        initRacePreviewBoard();
    }

    renderPlayBoard();
    updatePlayInspector();
    savePlayGameState();
}

/* =========================================================================
 * 3. QUẢN LÝ BÀN CỜ CHƠI, NHẬP SỐ, GHI CHÚ & KIỂM TRA CHIẾN THẮNG
 * ========================================================================= */
function buildPlayGridDOM() {
    const grid = document.getElementById("play-sudoku-grid");
    if (!grid) return;
    grid.innerHTML = "";
    grid.className = `sudoku-grid grid-${playGraph.size}x${playGraph.size}`;

    for (let v = 0; v < playGraph.numVertices; v++) {
        const cell = document.createElement("div");
        cell.className = "cell";
        cell.dataset.vertex = v;
        cell.addEventListener("click", () => {
            playSelectedVertex = v;
            hintTargetVertex = null;
            hintSecondaryVertices = [];
            renderPlayBoard();
            updatePlayInspector();
        });
        grid.appendChild(cell);
    }

    // Numpad
    const np = document.getElementById("play-numpad");
    if (np) {
        np.innerHTML = "";
        np.className = `numpad numpad-${playGraph.size}`;
        for (let c = 1; c <= playGraph.size; c++) {
            const btn = document.createElement("button");
            btn.className = "numpad-btn";
            btn.innerHTML = `${c}<span class="numpad-count" id="play-np-cnt-${c}">0/${playGraph.size}</span>`;
            btn.addEventListener("click", () => handlePlayDigitInput(c));
            np.appendChild(btn);
        }
    }

    renderXRayButtons();
}

function changePlayVariant(variant) {
    if (isRaceRunning) stopHumanVsAiRace();
    pauseSimulation();

    playGraph = new SudokuGraph(variant);
    ["9x9", "6x6", "4x4", "9x9_diagonal"].forEach(v => {
        const id = v === "9x9_diagonal" ? "var-btn-diag" : `var-btn-${v}`;
        const btn = document.getElementById(id);
        if (btn) btn.classList.toggle("btn-primary", v === variant);
    });

    const vBadge = document.getElementById("play-variant-badge");
    if (vBadge) vBadge.textContent = variant === "9x9_diagonal" ? "9×9 ✕" : variant.replace("x", "×");

    generateRandomPlayPuzzle("easy");
}

function loadPuzzleIntoPlay(puzzleStr, variant, labelText, badgeClass = "badge-medium") {
    if (isRaceRunning) stopHumanVsAiRace();
    pauseSimulation();
    exitTimeTravel();

    if (playGraph.variant !== variant) {
        playGraph = new SudokuGraph(variant);
        ["9x9", "6x6", "4x4", "9x9_diagonal"].forEach(v => {
            const id = v === "9x9_diagonal" ? "var-btn-diag" : `var-btn-${v}`;
            const btn = document.getElementById(id);
            if (btn) btn.classList.toggle("btn-primary", v === variant);
        });
        const vBadge = document.getElementById("play-variant-badge");
        if (vBadge) vBadge.textContent = variant === "9x9_diagonal" ? "9×9 ✕" : variant.replace("x", "×");
    }

    buildPlayGridDOM();

    const N = playGraph.numVertices;
    playColors = new Array(N).fill(0);
    playPrecolored = new Array(N).fill(false);
    playInitialClues = new Array(N).fill(0);
    cornerNotes = Array.from({ length: N }, () => new Set());
    centerNotes = Array.from({ length: N }, () => new Set());
    heatmapCounts = new Array(N).fill(0);
    playUndoStack.length = 0;
    playRedoStack.length = 0;

    let idx = 0;
    for (let i = 0; i < puzzleStr.length && idx < N; i++) {
        const ch = puzzleStr[i];
        if (ch >= "1" && ch <= String(playGraph.size)) {
            const val = parseInt(ch, 10);
            playColors[idx] = val;
            playPrecolored[idx] = true;
            playInitialClues[idx] = val;
            idx++;
        } else if (ch === "0" || ch === ".") {
            idx++;
        }
    }

    playPuzzleLabel = labelText;
    playPuzzleBadgeClass = badgeClass;
    playMistakes = 0;
    playTimerSeconds = 0;
    playSelectedVertex = null;
    hintTargetVertex = null;
    hintSecondaryVertices = [];
    simTrace = [];
    simIndex = -1;

    const diffBadge = document.getElementById("play-diff-badge");
    if (diffBadge) {
        diffBadge.textContent = labelText;
        diffBadge.className = `badge ${badgeClass}`;
    }
    document.getElementById("play-mistakes").textContent = "0";
    document.getElementById("play-timer").textContent = "⏱ 00:00";

    if (playSubMode === "race") {
        initRacePreviewBoard();
    }

    updatePlayEvaluationAndSolvability();
    renderPlayBoard();
    updatePlayInspector();
    savePlayGameState();
    logPlay(`Đã nạp màn chơi: ${labelText} (${playInitialClues.filter(c => c > 0).length} số cho sẵn).`, "success");
}

function loadCuratedIntoPlay(level, index, switchView = false) {
    if (playGraph.variant !== "9x9") {
        playGraph = new SudokuGraph("9x9");
        ["9x9", "6x6", "4x4", "9x9_diagonal"].forEach(v => {
            const id = v === "9x9_diagonal" ? "var-btn-diag" : `var-btn-${v}`;
            const btn = document.getElementById(id);
            if (btn) btn.classList.toggle("btn-primary", v === "9x9");
        });
        document.getElementById("play-variant-badge").textContent = "9×9";
    }
    const list = CURATED_PUZZLES[level] || CURATED_PUZZLES.easy;
    const item = list[index % list.length];
    curatedIndexPointers[level] = index % list.length;

    const names = { easy: "Dễ", medium: "Trung bình", hard: "Khó", expert: "Chuyên gia" };
    loadPuzzleIntoPlay(item.string, "9x9", `${names[level]} #${(index % list.length) + 1}`, `badge-${level}`);
    if (switchView) switchAppView("play");
}

function loadNextCurated(level) {
    if (playGraph.variant !== "9x9") {
        generateRandomPlayPuzzle(level);
        return;
    }
    const nextIdx = ((curatedIndexPointers[level] || 0) + 1) % CURATED_PUZZLES[level].length;
    loadCuratedIntoPlay(level, nextIdx, false);
}

function generateRandomPlayPuzzle(level = "medium") {
    const gen = PuzzleGenerator.generate(playGraph, level);
    const str = gen.puzzle.map(c => (c === 0 ? "0" : String(c))).join("");
    const names = { easy: "Sinh ngẫu nhiên (Dễ)", medium: "Sinh ngẫu nhiên (Vừa)", hard: "Sinh ngẫu nhiên (Khó)", expert: "Sinh ngẫu nhiên (Chuyên gia)" };
    loadPuzzleIntoPlay(str, playGraph.variant, names[level] || "Sinh ngẫu nhiên", `badge-${level}`);
}

function loadDailyPuzzle() {
    const today = new Date().toISOString().slice(0, 10);
    const gen = PuzzleGenerator.generate(playGraph, "medium", `DAILY_${today}_${playGraph.variant}`);
    const str = gen.puzzle.map(c => (c === 0 ? "0" : String(c))).join("");
    loadPuzzleIntoPlay(str, playGraph.variant, `📅 Đề Hôm Nay (${today})`, "badge-info");
}

function resetCurrentPlayBoard() {
    if (isRaceRunning) stopHumanVsAiRace();
    pauseSimulation();
    exitTimeTravel();
    playColors = [...playInitialClues];
    cornerNotes.forEach(s => s.clear());
    centerNotes.forEach(s => s.clear());
    playUndoStack.length = 0;
    playRedoStack.length = 0;
    playMistakes = 0;
    playTimerSeconds = 0;
    document.getElementById("play-mistakes").textContent = "0";
    updatePlayEvaluationAndSolvability();
    renderPlayBoard();
    updatePlayInspector();
    savePlayGameState();
    logPlay("Đã đặt lại màn chơi về trạng thái đề bài gốc.", "info");
}

function setPlayInputMode(mode) {
    playInputMode = mode;
    ["normal", "corner", "center"].forEach(m => {
        const btn = document.getElementById(`imode-${m}`);
        if (btn) btn.classList.toggle("active", m === mode);
    });
}

function pushPlayUndo() {
    playUndoStack.push({
        colors: [...playColors],
        corner: cornerNotes.map(s => new Set(s)),
        center: centerNotes.map(s => new Set(s))
    });
    if (playUndoStack.length > 80) playUndoStack.shift();
    playRedoStack.length = 0;
}

function undoPlayMove() {
    if (playUndoStack.length === 0) return;
    playRedoStack.push({
        colors: [...playColors],
        corner: cornerNotes.map(s => new Set(s)),
        center: centerNotes.map(s => new Set(s))
    });
    const prev = playUndoStack.pop();
    playColors = prev.colors;
    cornerNotes = prev.corner;
    centerNotes = prev.center;
    updatePlayEvaluationAndSolvability();
    renderPlayBoard();
    updatePlayInspector();
    savePlayGameState();
}

function redoPlayMove() {
    if (playRedoStack.length === 0) return;
    playUndoStack.push({
        colors: [...playColors],
        corner: cornerNotes.map(s => new Set(s)),
        center: centerNotes.map(s => new Set(s))
    });
    const next = playRedoStack.pop();
    playColors = next.colors;
    cornerNotes = next.corner;
    centerNotes = next.center;
    updatePlayEvaluationAndSolvability();
    renderPlayBoard();
    updatePlayInspector();
    savePlayGameState();
}

function handlePlayDigitInput(val) {
    if (playSelectedVertex === null || isTimeTravel) return;
    const v = playSelectedVertex;
    if (playPrecolored[v]) {
        logPlay("Ô này là đề bài cho sẵn, không thể thay đổi.", "warn");
        return;
    }

    if (playInputMode === "corner" && playColors[v] === 0) {
        pushPlayUndo();
        if (cornerNotes[v].has(val)) cornerNotes[v].delete(val);
        else cornerNotes[v].add(val);
        renderPlayBoard();
        savePlayGameState();
        return;
    }

    if (playInputMode === "center" && playColors[v] === 0) {
        pushPlayUndo();
        if (centerNotes[v].has(val)) centerNotes[v].delete(val);
        else centerNotes[v].add(val);
        renderPlayBoard();
        savePlayGameState();
        return;
    }

    pushPlayUndo();
    const [r, c] = playGraph.indexToCoords(v);

    if (playColors[v] === val) {
        playColors[v] = 0;
    } else {
        playColors[v] = val;
        cornerNotes[v].clear();
        centerNotes[v].clear();
        // Tự động xóa nháp trùng ở các đỉnh kề
        for (const nbr of playGraph.adjacencyList[v]) {
            cornerNotes[nbr].delete(val);
            centerNotes[nbr].delete(val);
        }

        // Kiểm tra xung đột
        const hasConflict = playGraph.adjacencyList[v].some(nbr => playColors[nbr] === val);
        if (hasConflict) {
            playMistakes++;
            document.getElementById("play-mistakes").textContent = String(playMistakes);
            logPlay(`⚠️ Trùng số ${val} tại ô (Hàng ${r + 1}, Cột ${c + 1})!`, "error");
        } else {
            logPlay(`Điền số ${val} vào (Hàng ${r + 1}, Cột ${c + 1}).`, "info");
        }
    }

    updatePlayEvaluationAndSolvability();
    renderPlayBoard();
    updatePlayInspector();
    updateRaceProgressUI();
    checkPlayVictory();
    savePlayGameState();
}

function erasePlayCell() {
    if (playSelectedVertex === null || isTimeTravel) return;
    const v = playSelectedVertex;
    if (playPrecolored[v]) return;
    pushPlayUndo();
    playColors[v] = 0;
    cornerNotes[v].clear();
    centerNotes[v].clear();
    updatePlayEvaluationAndSolvability();
    renderPlayBoard();
    updatePlayInspector();
    updateRaceProgressUI();
    savePlayGameState();
}

function autoFillPencilNotes() {
    pushPlayUndo();
    for (let v = 0; v < playGraph.numVertices; v++) {
        if (playColors[v] === 0) {
            cornerNotes[v].clear();
            centerNotes[v].clear();
            playGraph.getAvailableColors(v, playColors).forEach(c => cornerNotes[v].add(c));
        }
    }
    renderPlayBoard();
    savePlayGameState();
    logPlay("Đã tự động tính và điền miền ứng viên vào nháp góc cho toàn bộ ô trống.", "success");
}

function checkPlayVictory() {
    if (!playColors.every(c => c > 0)) return;
    if (playGraph.validatePrecoloring(playColors).length > 0) return;

    if (isRaceRunning) {
        finishRace("human");
        return;
    }

    const mins = String(Math.floor(playTimerSeconds / 60)).padStart(2, "0");
    const secs = String(playTimerSeconds % 60).padStart(2, "0");
    showGenericModal(
        "🎉 Chúc Mừng Hoàn Thành Màn Chơi!",
        `<div style="text-align:center; padding: 0.4rem 0;">
            <div style="font-size: 2.6rem; margin-bottom: 0.4rem;">🏆</div>
            <h3 style="margin-bottom: 0.4rem;">Bạn đã tô màu hợp lệ toàn bộ ${playGraph.numVertices} đỉnh!</h3>
            <p style="color: var(--text-muted);">Màn chơi: <b>${escapeHtml(playPuzzleLabel)}</b> &bull; Thời gian: <b>${mins}:${secs}</b> &bull; Số lỗi: <b>${playMistakes}</b></p>
        </div>`
    );
}

/* =========================================================================
 * 4. RENDER BÀN CỜ CHƠI, SVG XUNG ĐỘT, INSPECTOR DSATUR & X-RAY
 * ========================================================================= */
function renderPlayBoard() {
    const grid = document.getElementById("play-sudoku-grid");
    if (!grid) return;
    const cells = grid.querySelectorAll(".cell");
    if (cells.length !== playGraph.numVertices) return;

    const showGraphDetails = (playSubMode === "dsatur" || playSubMode === "lab");
    const conflicts = playGraph.validatePrecoloring(playColors);
    const conflictSet = new Set();
    conflicts.forEach(e => { conflictSet.add(e.u); conflictSet.add(e.v); });

    const deadlockEmptySet = new Set();
    for (let v = 0; v < playGraph.numVertices; v++) {
        if (playColors[v] === 0 && playGraph.getMRV(v, playColors) === 0) {
            deadlockEmptySet.add(v);
        }
    }

    // X-Ray calculation
    const xrayValid = new Set();
    const xraySingle = new Set();
    if (isXRayOn && showGraphDetails) {
        for (let v = 0; v < playGraph.numVertices; v++) {
            if (playColors[v] === 0 && playGraph.getAvailableColors(v, playColors).includes(xrayDigit)) {
                xrayValid.add(v);
            }
        }
        for (const cl of playGraph.cliques) {
            const validInClique = cl.vertices.filter(u => xrayValid.has(u));
            if (validInClique.length === 1) xraySingle.add(validInClique[0]);
        }
    }

    // Neighbors of selected vertex
    const rowNbrs = new Set(), colNbrs = new Set(), boxNbrs = new Set(), diagNbrs = new Set();
    if (playSelectedVertex !== null) {
        for (const nbr of playGraph.adjacencyList[playSelectedVertex]) {
            const t = playGraph.edgeTypes[playSelectedVertex][nbr];
            if (t === "row") rowNbrs.add(nbr);
            else if (t === "col") colNbrs.add(nbr);
            else if (t === "box") boxNbrs.add(nbr);
            else if (t === "diag") diagNbrs.add(nbr);
        }
    }

    const selVal = playSelectedVertex !== null ? playColors[playSelectedVertex] : 0;
    const counts = new Array(playGraph.size + 1).fill(0);
    let totalFilled = 0;
    const maxHeat = Math.max(...heatmapCounts, 1);

    for (let v = 0; v < playGraph.numVertices; v++) {
        const cell = cells[v];
        const val = playColors[v];
        cell.innerHTML = "";
        cell.className = "cell";
        cell.style.backgroundColor = "";

        if (playGraph.isDiagonal) {
            const [r, c] = playGraph.indexToCoords(v);
            if (r === c || r + c === playGraph.size - 1) cell.classList.add("is-diagonal");
        }

        if (val > 0) {
            counts[val]++;
            totalFilled++;
            cell.textContent = val;
            cell.classList.add(playPrecolored[v] ? "precolored" : "user-colored");

            if (isHeatmapOn && showGraphDetails) {
                cell.style.backgroundColor = heatmapColor(heatmapCounts[v], maxHeat);
            } else if (showGraphDetails) {
                cell.style.backgroundColor = `var(--c${val}-bg)`;
            }

            if (isXRayOn && showGraphDetails && val !== xrayDigit) {
                cell.classList.add("xray-dimmed");
            }
        } else {
            if (isHeatmapOn && showGraphDetails) {
                cell.style.backgroundColor = heatmapColor(heatmapCounts[v], maxHeat);
            }

            if (isXRayOn && showGraphDetails) {
                if (xrayValid.has(v)) {
                    cell.classList.add("xray-candidate");
                    if (xraySingle.has(v)) cell.classList.add("xray-single-valid");
                } else {
                    cell.classList.add("xray-dimmed");
                }
            }

            // Hiển thị huy hiệu sat(v) và miền MRV ở chế độ DSATUR & Lab
            if (showGraphDetails && !isXRayOn && !isHeatmapOn) {
                const sat = playGraph.getSaturationDegree(v, playColors);
                const badge = document.createElement("span");
                badge.className = "sat-badge";
                badge.textContent = sat;
                cell.appendChild(badge);

                const avail = playGraph.getAvailableColors(v, playColors);
                if (avail.length > 0 && avail.length <= 4 && cornerNotes[v].size === 0 && centerNotes[v].size === 0 && playGraph.size === 9) {
                    const dg = document.createElement("div");
                    dg.className = "domain-grid";
                    for (let d = 1; d <= 9; d++) {
                        const sp = document.createElement("div");
                        sp.className = "domain-item";
                        if (avail.includes(d)) sp.textContent = d;
                        dg.appendChild(sp);
                    }
                    cell.appendChild(dg);
                }
            }

            // Hiển thị Ghi chú góc / giữa của người chơi
            if (cornerNotes[v].size > 0 && !isHeatmapOn) {
                const cg = document.createElement("div");
                cg.className = "corner-notes-grid";
                for (let d = 1; d <= Math.min(9, playGraph.size); d++) {
                    const sp = document.createElement("div");
                    sp.className = "corner-note-digit";
                    if (cornerNotes[v].has(d)) sp.textContent = d;
                    cg.appendChild(sp);
                }
                cell.appendChild(cg);
            }
            if (centerNotes[v].size > 0 && !isHeatmapOn) {
                const ct = document.createElement("div");
                ct.className = "center-notes-text";
                ct.textContent = Array.from(centerNotes[v]).sort((a, b) => a - b).join("");
                cell.appendChild(ct);
            }
        }

        if (isHeatmapOn && showGraphDetails && heatmapCounts[v] > 0) {
            const hb = document.createElement("span");
            hb.className = "heatmap-badge";
            hb.textContent = `✕${heatmapCounts[v]}`;
            cell.appendChild(hb);
        }

        if (v === activeSimVertex) {
            cell.classList.add(activeSimState === "backtracked" ? "active-backtracked" : "active-assigned");
        } else if (v === playSelectedVertex) {
            cell.classList.add("selected");
        } else if (conflictSet.has(v)) {
            cell.classList.add("conflict");
        } else if (deadlockEmptySet.has(v)) {
            cell.classList.add("deadlock-empty");
        } else if (v === hintTargetVertex) {
            cell.classList.add("hint-target");
        } else if (hintSecondaryVertices.includes(v)) {
            cell.classList.add("hint-secondary");
        } else if (selVal > 0 && val === selVal && !isXRayOn) {
            cell.classList.add("same-value");
        } else if (playSelectedVertex !== null && !isXRayOn) {
            if (rowNbrs.has(v)) cell.classList.add("neighbor-row");
            else if (colNbrs.has(v)) cell.classList.add("neighbor-col");
            else if (boxNbrs.has(v)) cell.classList.add("neighbor-box");
            else if (diagNbrs.has(v)) cell.classList.add("neighbor-diag");
        }
    }

    drawConflictEdgesSVG("play-edge-svg", "play-board-container", playGraph, conflicts);

    for (let c = 1; c <= playGraph.size; c++) {
        const cntEl = document.getElementById(`play-np-cnt-${c}`);
        if (cntEl) {
            cntEl.textContent = `${counts[c]}/${playGraph.size}`;
            cntEl.parentElement.style.opacity = counts[c] >= playGraph.size ? "0.42" : "1";
        }
    }

    // Chromatic progress bar
    const bar = document.getElementById("chromatic-bar");
    if (bar) {
        bar.innerHTML = "";
        for (let c = 1; c <= playGraph.size; c++) {
            if (counts[c] > 0) {
                const seg = document.createElement("div");
                seg.className = "chromatic-segment";
                seg.style.width = `${(counts[c] / playGraph.numVertices) * 100}%`;
                seg.style.backgroundColor = `var(--c${c})`;
                bar.appendChild(seg);
            }
        }
    }
    const pTxt = document.getElementById("chromatic-progress-txt");
    if (pTxt) {
        pTxt.textContent = `${totalFilled} / ${playGraph.numVertices} ô (${Math.round((totalFilled / playGraph.numVertices) * 100)}%)`;
    }
}

function drawConflictEdgesSVG(svgId, containerId, graph, conflicts) {
    const svg = document.getElementById(svgId);
    const container = document.getElementById(containerId);
    if (!svg || !container) return;
    svg.innerHTML = "";
    if (!conflicts || conflicts.length === 0) return;

    const rect = container.getBoundingClientRect();
    if (rect.width === 0) return;
    const cw = rect.width / graph.size;
    const ch = rect.height / graph.size;

    for (const edge of conflicts) {
        const [r1, c1] = graph.indexToCoords(edge.u);
        const [r2, c2] = graph.indexToCoords(edge.v);
        const x1 = c1 * cw + cw / 2, y1 = r1 * ch + ch / 2;
        const x2 = c2 * cw + cw / 2, y2 = r2 * ch + ch / 2;

        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", x1);
        line.setAttribute("y1", y1);
        line.setAttribute("x2", x2);
        line.setAttribute("y2", y2);
        line.setAttribute("stroke", "#dc2626");
        line.setAttribute("stroke-width", "3.5");
        line.setAttribute("stroke-dasharray", "6,4");
        svg.appendChild(line);
    }
}

function updatePlayEvaluationAndSolvability() {
    const conflicts = playGraph.validatePrecoloring(playColors);
    const cBanner = document.getElementById("play-conflict-banner");
    const dBanner = document.getElementById("play-deadlock-banner");
    const sBadge = document.getElementById("play-solvability-badge");

    if (conflicts.length > 0) {
        const f = conflicts[0];
        const [r1, c1] = playGraph.indexToCoords(f.u);
        const [r2, c2] = playGraph.indexToCoords(f.v);
        document.getElementById("play-conflict-text").textContent =
            `⚠️ Xung đột cạnh e=(v${f.u}, v${f.v}): Ô (H${r1 + 1}, C${c1 + 1}) và (H${r2 + 1}, C${c2 + 1}) cùng mang màu ${f.color}!`;
        cBanner.classList.add("active");
        dBanner.classList.remove("active");
        sBadge.textContent = "⚠️ Đang trùng số";
        sBadge.style.color = "var(--danger)";
    } else {
        cBanner.classList.remove("active");
        const sols = countSolutionsFast(playGraph, playColors, 2);
        if (sols === 0) {
            dBanner.classList.add("active");
            sBadge.textContent = "🛑 0 nghiệm (Cần hoàn tác)";
            sBadge.style.color = "var(--danger)";
        } else if (sols === 1) {
            dBanner.classList.remove("active");
            sBadge.textContent = "✔ 1 lời giải duy nhất";
            sBadge.style.color = "var(--emerald)";
        } else {
            dBanner.classList.remove("active");
            sBadge.textContent = "ℹ Khả giải (>1 nghiệm)";
            sBadge.style.color = "var(--accent)";
        }
    }

    const ev = SmartDifficultyEvaluator.evaluate(playGraph, playInitialClues);
    document.getElementById("eval-score-txt").textContent = `${ev.score} / 100`;
    document.getElementById("eval-level-txt").textContent = ev.levelName;
    document.getElementById("eval-naked-txt").textContent = `${ev.satMaxCount} ô`;
    document.getElementById("eval-straight-txt").textContent = `${ev.straightPct}%`;
    document.getElementById("eval-bt-txt").textContent = `${ev.backtracks} lần`;
}

function updatePlayInspector() {
    const badge = document.getElementById("insp-vertex-badge");
    if (!badge) return;

    if (playSelectedVertex === null) {
        badge.textContent = "Chưa chọn ô";
        document.getElementById("insp-coords").textContent = "(--, --)";
        document.getElementById("insp-deg").textContent = `${playGraph.getDegree(0)} kề`;
        document.getElementById("insp-sat").textContent = "--";
        document.getElementById("insp-mrv").textContent = "--";
        document.getElementById("insp-occupied-colors").innerHTML = `<span style="font-size:0.75rem; color:var(--text-muted);">Chạm chọn 1 ô trên bàn cờ</span>`;
        document.getElementById("insp-available-colors").innerHTML = `<span style="font-size:0.75rem; color:var(--text-muted);">Chạm chọn 1 ô trên bàn cờ</span>`;
        return;
    }

    const v = playSelectedVertex;
    const [r, c] = playGraph.indexToCoords(v);
    const sat = playGraph.getSaturationDegree(v, playColors);
    const avail = playGraph.getAvailableColors(v, playColors);
    const usedMask = playGraph.getUsedColorMask(v, playColors);

    badge.textContent = `Đỉnh v${v}`;
    document.getElementById("insp-coords").textContent = `Hàng ${r + 1}, Cột ${c + 1}`;
    document.getElementById("insp-deg").textContent = `${playGraph.getDegree(v)} đỉnh kề`;
    document.getElementById("insp-sat").textContent = `${sat} / ${playGraph.size}`;
    document.getElementById("insp-mrv").textContent = playColors[v] > 0 ? `Đã tô (${playColors[v]})` : `${avail.length} màu`;

    const occEl = document.getElementById("insp-occupied-colors");
    occEl.innerHTML = "";
    for (let col = 1; col <= playGraph.size; col++) {
        if ((usedMask & (1 << col)) !== 0) {
            const sp = document.createElement("span");
            sp.className = "color-chip occupied";
            sp.style.backgroundColor = `var(--c${col}-bg)`;
            sp.textContent = `${col}`;
            occEl.appendChild(sp);
        }
    }
    if (!occEl.children.length) occEl.innerHTML = `<span style="font-size:0.75rem; color:var(--text-muted);">Chưa bị chặn số nào</span>`;

    const avEl = document.getElementById("insp-available-colors");
    avEl.innerHTML = "";
    if (playColors[v] > 0) {
        avEl.innerHTML = `<span style="font-size:0.75rem; font-weight:700; color:var(--accent);">Đỉnh đang mang màu ${playColors[v]}</span>`;
    } else if (avail.length === 0) {
        avEl.innerHTML = `<b style="color:var(--danger); font-size:0.76rem;">🛑 Hết màu hợp lệ (Deadlock!)</b>`;
    } else {
        avail.forEach(col => {
            const sp = document.createElement("span");
            sp.className = "color-chip";
            sp.style.backgroundColor = `var(--c${col}-bg)`;
            sp.style.color = `var(--c${col})`;
            sp.textContent = `Số ${col}`;
            sp.title = `Bấm để điền số ${col}`;
            sp.addEventListener("click", () => handlePlayDigitInput(col));
            avEl.appendChild(sp);
        });
    }
}

function highlightBestDsaturCell() {
    let bestV = -1;
    let maxSat = -1;
    let minMRV = playGraph.size + 1;
    for (let v = 0; v < playGraph.numVertices; v++) {
        if (playColors[v] === 0) {
            const sat = playGraph.getSaturationDegree(v, playColors);
            const mrv = playGraph.getMRV(v, playColors);
            if (sat > maxSat || (sat === maxSat && mrv < minMRV)) {
                maxSat = sat;
                minMRV = mrv;
                bestV = v;
            }
        }
    }
    if (bestV === -1) {
        logPlay("Tất cả các đỉnh trên bàn cờ đều đã được tô màu!", "success");
        return;
    }
    playSelectedVertex = bestV;
    hintTargetVertex = bestV;
    hintSecondaryVertices = playGraph.adjacencyList[bestV].filter(u => playColors[u] > 0);
    renderPlayBoard();
    updatePlayInspector();
    const [r, c] = playGraph.indexToCoords(bestV);
    logPlay(`[DSATUR] Đỉnh ưu tiên số 1 tiếp theo là ô (Hàng ${r + 1}, Cột ${c + 1}) với sat(v) = ${maxSat}, còn ${minMRV} lựa chọn.`, "success");
}

function renderXRayButtons() {
    const box = document.getElementById("xray-buttons-grid");
    if (!box) return;
    box.innerHTML = "";
    for (let c = 1; c <= playGraph.size; c++) {
        const b = document.createElement("button");
        b.className = `xray-btn ${isXRayOn && xrayDigit === c ? "active" : ""}`;
        b.textContent = c;
        b.style.backgroundColor = `var(--c${c}-bg)`;
        b.style.color = `var(--c${c})`;
        b.addEventListener("click", () => {
            xrayDigit = c;
            isXRayOn = true;
            document.getElementById("btn-toggle-xray").textContent = `Đang soi ${c}`;
            renderXRayButtons();
            renderPlayBoard();
        });
        box.appendChild(b);
    }
}

function toggleXRay() {
    isXRayOn = !isXRayOn;
    document.getElementById("btn-toggle-xray").textContent = isXRayOn ? `Đang soi ${xrayDigit}` : "Tắt (X)";
    renderXRayButtons();
    renderPlayBoard();
}

function heatmapColor(val, maxVal) {
    if (val === 0) return "";
    const ratio = val / Math.max(maxVal, 1);
    if (ratio < 0.3) return "#fef08a";
    if (ratio < 0.65) return "#fdba74";
    return "#fca5a5";
}

function toggleHeatmap() {
    isHeatmapOn = !isHeatmapOn;
    const btn = document.getElementById("btn-heatmap");
    if (isHeatmapOn) {
        const bt = solveBacktrackDSATUR(playGraph, playInitialClues);
        heatmapCounts = bt.conflictCount;
        if (btn) btn.textContent = "🔥 Tắt Nhiệt";
        logPlay("Đã bật Bản đồ nhiệt Điểm nghẽn quay lui trên bàn cờ.", "warn");
    } else {
        if (btn) btn.textContent = "🔥 Điểm Nghẽn";
    }
    renderPlayBoard();
}

/* =========================================================================
 * 5. GIA SƯ GỢI Ý, GIẢI TỨC THỜI, MÔ PHỎNG TỪNG BƯỚC & CÂY TIME-TRAVEL
 * ========================================================================= */
function requestSmartHint() {
    const hint = PedagogicalHintEngine.findHint(playGraph, playColors);
    if (!hint) {
        showGenericModal("Bàn Cờ Đã Hoàn Tất", "Mọi ô trên bàn cờ hiện đã có số!");
        return;
    }
    pendingHint = hint;
    playSelectedVertex = hint.targetVertex;
    hintTargetVertex = hint.targetVertex;
    hintSecondaryVertices = hint.secondaryVertices || [];
    renderPlayBoard();
    updatePlayInspector();

    const body = document.getElementById("hint-modal-body");
    body.innerHTML = `
        <h4 style="font-size: 1rem; margin-bottom: 0.55rem; color: var(--accent);">${hint.title}</h4>
        <div class="advisor-box success" style="margin-bottom: 0.65rem;">
            <b>💡 Giải thích nước đi:</b><br>${hint.explanation}
        </div>
        <div class="advisor-box purple">
            <b>📐 Cơ sở Lý thuyết Đồ thị:</b><br>${hint.graphTheoryProof}
        </div>
    `;
    const btnApply = document.getElementById("btn-apply-hint");
    btnApply.textContent = hint.actionType === "undo" ? "↩ Hoàn Tác Ngay" : `Điền Số ${hint.targetColor} Vào Ô Này`;
    openModal("hint-modal");
}

function applyPendingHint() {
    if (!pendingHint) return;
    const h = pendingHint;
    closeModal("hint-modal");
    if (h.actionType === "undo") {
        undoPlayMove();
    } else if (h.actionType === "fill") {
        playSelectedVertex = h.targetVertex;
        setPlayInputMode("normal");
        handlePlayDigitInput(h.targetColor);
    }
}

function executeSolverInstant(algoKey) {
    pauseSimulation();
    exitTimeTravel();
    const baseBoard = [...playInitialClues];

    if (algoKey === "wp") {
        const res = solveWelshPowell(playGraph, baseBoard, false);
        playColors = [...res.finalBoard];
        renderPlayBoard();
        updatePlayEvaluationAndSolvability();
        if (res.success) {
            logPlay(`Welsh-Powell giải thành công trong ${res.timeMs.toFixed(2)}ms (${res.steps} bước)!`, "success");
        } else {
            const [r, c] = playGraph.indexToCoords(res.deadlockVertex);
            playSelectedVertex = res.deadlockVertex;
            renderPlayBoard();
            logPlay(`Welsh-Powell bị BẾ TẮC (Deadlock) tại ô (H${r + 1}, C${c + 1}) sau ${res.steps} bước tham lam!`, "error");
            showGenericModal(
                "Welsh-Powell Gặp Bế Tắc (Deadlock)",
                `<p>Thuật toán tham lam bậc tĩnh <b>Welsh-Powell</b> đã điền được <b>${res.steps}</b> ô rồi bị kẹt cứng tại ô <b>(Hàng ${r + 1}, Cột ${c + 1})</b> vì cả ${playGraph.size} màu đều đã bị các đỉnh kề chiếm giữ!</p>
                 <p style="margin-top:0.5rem; color:var(--text-muted);">Điều này minh họa trực quan vì sao sắp xếp bậc tĩnh trên đồ thị chính quy 20-regular không đủ để giải Sudoku mà cần đến <b>DSATUR + Quay lui</b>.</p>`
            );
        }
    } else if (algoKey === "dsatur") {
        const res = solveDSATURPure(playGraph, baseBoard, false);
        playColors = [...res.finalBoard];
        renderPlayBoard();
        updatePlayEvaluationAndSolvability();
        if (res.success) {
            logPlay(`DSATUR thuần túy giải thành công 100% không cần quay lui trong ${res.timeMs.toFixed(2)}ms!`, "success");
        } else {
            const [r, c] = playGraph.indexToCoords(res.deadlockVertex);
            playSelectedVertex = res.deadlockVertex;
            renderPlayBoard();
            logPlay(`DSATUR thuần túy dừng tại ô (H${r + 1}, C${c + 1}) sau ${res.steps} bước — đề này đòi hỏi Quay lui!`, "warn");
            showGenericModal(
                "DSATUR Thuần Túy Cần Bổ Sung Quay Lui",
                `<p><b>DSATUR thuần túy</b> đã suy luận rất tốt qua <b>${res.steps}</b> bước nhưng gặp ngõ cụt tại ô <b>(Hàng ${r + 1}, Cột ${c + 1})</b>.</p>
                 <p style="margin-top:0.5rem; color:var(--text-muted);">Với các màn chơi Khó/Chuyên gia có điểm rẽ nhánh, hãy bấm <b>3️⃣ DSATUR + Quay Lui</b> để giải chính xác 100%!</p>`
            );
        }
    } else {
        const res = solveBacktrackDSATUR(playGraph, baseBoard, { collectTree: true });
        if (res.success) {
            playColors = [...res.solution];
            heatmapCounts = res.conflictCount;
            renderPlayBoard();
            updatePlayEvaluationAndSolvability();
            logPlay(`DSATUR + Quay lui giải hoàn tất 100% trong ${res.timeMs.toFixed(2)}ms (${res.steps} gán màu, ${res.backtracks} lần quay lui).`, "success");
        } else {
            showGenericModal("Vô Nghiệm", "Đề bài gốc hiện không có lời giải hợp lệ.");
        }
    }
}

/* Mô phỏng từng bước */
function buildSimulationTrace() {
    const algo = document.getElementById("sim-algo-select")?.value || "backtrack";
    const startBoard = [...playInitialClues];
    if (algo === "wp") return solveWelshPowell(playGraph, startBoard, true).trace;
    if (algo === "dsatur") return solveDSATURPure(playGraph, startBoard, true).trace;
    return solveBacktrackDSATUR(playGraph, startBoard, { recordTrace: true, traceLimit: 1500 }).trace;
}

function resetSimulationStream() {
    pauseSimulation();
    simTrace = [];
    simIndex = -1;
    playColors = [...playInitialClues];
    activeSimVertex = null;
    activeSimState = null;
    renderPlayBoard();
}

function stepSimulationForward() {
    if (simTrace.length === 0) {
        playColors = [...playInitialClues];
        simTrace = buildSimulationTrace();
        simIndex = -1;
    }
    if (simIndex + 1 >= simTrace.length) {
        pauseSimulation();
        activeSimVertex = null;
        renderPlayBoard();
        updatePlayEvaluationAndSolvability();
        logPlay("Đã kết thúc chuỗi mô phỏng từng bước!", "success");
        return false;
    }
    simIndex++;
    const item = simTrace[simIndex];
    playColors = [...item.snapshot];
    activeSimVertex = item.vertex;
    activeSimState = item.state;
    renderPlayBoard();
    logPlay(item.msg, item.state === "backtracked" ? "warn" : "info");
    return true;
}

function stepSimulationBackward() {
    if (simTrace.length === 0 || simIndex <= 0) {
        simIndex = -1;
        playColors = [...playInitialClues];
        activeSimVertex = null;
        renderPlayBoard();
        return;
    }
    simIndex--;
    const item = simTrace[simIndex];
    playColors = [...item.snapshot];
    activeSimVertex = item.vertex;
    activeSimState = item.state;
    renderPlayBoard();
}

function togglePlaySimulation() {
    if (isSimPlaying) {
        pauseSimulation();
    } else {
        isSimPlaying = true;
        const btn = document.getElementById("btn-sim-play");
        if (btn) {
            btn.textContent = "⏸ Đang Chạy...";
            btn.className = "btn btn-sm btn-warning";
        }
        runSimTick();
    }
}

function runSimTick() {
    if (!isSimPlaying) return;
    if (stepSimulationForward()) {
        simTimer = setTimeout(runSimTick, simSpeedMs);
    }
}

function pauseSimulation() {
    isSimPlaying = false;
    if (simTimer) clearTimeout(simTimer);
    activeSimVertex = null;
    const btn = document.getElementById("btn-sim-play");
    if (btn) {
        btn.textContent = "▶ Chạy Tự Động";
        btn.className = "btn btn-sm btn-success";
    }
    renderPlayBoard();
}

function updateSimSpeed(val) {
    simSpeedMs = parseInt(val, 10) || 160;
    const lbl = document.getElementById("sim-speed-label");
    if (lbl) lbl.textContent = `${simSpeedMs}ms`;
}

/* Cây Quay Lui Time-Travel */
function openSearchTreeModal() {
    const res = solveBacktrackDSATUR(playGraph, playInitialClues, { collectTree: true });
    const nodes = res.treeNodes;
    const container = document.getElementById("tree-nodes-container");
    const summary = document.getElementById("tree-summary-line");
    container.innerHTML = "";

    const deadlocks = nodes.filter(n => n.status === "deadlock").length;
    summary.textContent = `Tổng nút ghi nhận: ${nodes.length} | 🟢 Nhánh thành công: ${nodes.length - deadlocks} | 🔴 Nhánh cụt quay lui: ${deadlocks}`;

    if (nodes.length === 0) {
        container.innerHTML = `<div style="padding:1.2rem; text-align:center; color:var(--text-muted);">Đề bài không có nhánh thử - sai nào.</div>`;
    } else {
        const maxD = Math.max(...nodes.map(n => n.depth), 0);
        for (let d = 0; d <= maxD; d++) {
            const rowNodes = nodes.filter(n => n.depth === d);
            if (!rowNodes.length) continue;
            const row = document.createElement("div");
            row.className = "tree-node-row";
            row.innerHTML = `<b style="width:68px; color:var(--text-muted);">Tầng ${d + 1}:</b>`;
            rowNodes.forEach(node => {
                const pill = document.createElement("span");
                pill.className = `tree-node-pill ${node.status === "success" ? "tree-node-success" : "tree-node-deadlock"}`;
                pill.textContent = `${node.status === "success" ? "✔" : "✖"} (H${node.coords[0] + 1},C${node.coords[1] + 1})=${node.color}`;
                pill.addEventListener("click", () => {
                    if (!isTimeTravel) savedBeforeTimeTravel = [...playColors];
                    isTimeTravel = true;
                    playColors = [...node.snapshot];
                    playSelectedVertex = node.vertex;
                    document.getElementById("play-timetravel-text").textContent =
                        `⏳ Tua lại Nút #${node.id}: Thử màu ${node.color} tại (H${node.coords[0] + 1}, C${node.coords[1] + 1})`;
                    document.getElementById("play-timetravel-banner").classList.add("active");
                    closeModal("tree-modal");
                    renderPlayBoard();
                    updatePlayInspector();
                });
                row.appendChild(pill);
            });
            container.appendChild(row);
        }
    }
    openModal("tree-modal");
}

function exitTimeTravel() {
    if (!isTimeTravel) return;
    isTimeTravel = false;
    document.getElementById("play-timetravel-banner")?.classList.remove("active");
    if (savedBeforeTimeTravel) {
        playColors = [...savedBeforeTimeTravel];
        savedBeforeTimeTravel = null;
    }
    renderPlayBoard();
}

/* =========================================================================
 * 6. CHẾ ĐỘ 4: THỬ THÁCH ĐUA TỐC ĐỘ VỚI MÁY (HUMAN VS. AI RACE)
 * ========================================================================= */
function initRacePreviewBoard() {
    raceBotBoard = [...playInitialClues];
    renderRaceMiniBoard();
    updateRaceProgressUI();
}

function renderRaceMiniBoard() {
    const mini = document.getElementById("race-mini-board");
    if (!mini) return;
    mini.innerHTML = "";
    mini.style.gridTemplateColumns = `repeat(${playGraph.size}, 1fr)`;
    for (let v = 0; v < playGraph.numVertices; v++) {
        const d = document.createElement("div");
        d.className = "race-mini-cell";
        const val = raceBotBoard[v] || 0;
        if (val > 0) {
            d.textContent = val;
            if (!playPrecolored[v]) d.classList.add("bot-filled");
        }
        mini.appendChild(d);
    }
}

function startHumanVsAiRace() {
    stopHumanVsAiRace();
    // Đặt cả Người chơi và Máy về cùng vạch xuất phát của đề bài hiện tại
    playColors = [...playInitialClues];
    cornerNotes.forEach(s => s.clear());
    centerNotes.forEach(s => s.clear());
    playUndoStack.length = 0;
    playRedoStack.length = 0;
    playMistakes = 0;
    playTimerSeconds = 0;
    document.getElementById("play-mistakes").textContent = "0";
    renderPlayBoard();

    const botAlgo = document.getElementById("race-bot-algo")?.value || "backtrack";
    const paceMs = parseInt(document.getElementById("race-bot-pace")?.value || "1200", 10);

    let botRes;
    if (botAlgo === "wp") botRes = solveWelshPowell(playGraph, playInitialClues, true);
    else if (botAlgo === "dsatur") botRes = solveDSATURPure(playGraph, playInitialClues, true);
    else botRes = solveBacktrackDSATUR(playGraph, playInitialClues, { recordTrace: true, traceLimit: 2500 });

    raceBotTrace = botRes.trace || [];
    raceBotStepIdx = 0;
    raceBotBoard = [...playInitialClues];
    raceBotFinished = false;
    raceBotDeadlocked = !botRes.success;
    isRaceRunning = true;
    raceStartTime = performance.now();

    document.getElementById("race-status-label").textContent = "🔥 ĐANG ĐUA TRỰC TIẾP! Hãy giải nhanh hơn Máy!";
    document.getElementById("race-bot-live-note").textContent = `Máy đang giải bằng ${botRes.algorithm}...`;
    renderRaceMiniBoard();
    updateRaceProgressUI();

    raceClockInterval = setInterval(() => {
        if (!isRaceRunning) return;
        const sec = ((performance.now() - raceStartTime) / 1000).toFixed(1);
        const clk = document.getElementById("race-clock-label");
        if (clk) clk.textContent = `${sec}s`;
    }, 100);

    function stepBot() {
        if (!isRaceRunning) return;
        if (raceBotStepIdx >= raceBotTrace.length) {
            if (raceBotDeadlocked) {
                document.getElementById("race-bot-live-note").innerHTML =
                    `<b style="color:var(--danger);">🛑 Bot bị kẹt Deadlock! Cơ hội vàng để bạn về đích!</b>`;
                logPlay("Đối thủ Bot đã rơi vào Deadlock do không có quay lui! Bạn hãy hoàn thành bàn cờ để thắng tuyệt đối!", "warn");
            } else {
                raceBotFinished = true;
                finishRace("bot");
            }
            return;
        }

        const item = raceBotTrace[raceBotStepIdx++];
        raceBotBoard = [...item.snapshot];
        document.getElementById("race-bot-step-badge").textContent = `${raceBotStepIdx} bước`;
        renderRaceMiniBoard();
        updateRaceProgressUI();

        if (!raceBotDeadlocked && raceBotStepIdx >= raceBotTrace.length && raceBotBoard.every(c => c > 0)) {
            raceBotFinished = true;
            finishRace("bot");
            return;
        }
        raceBotTimer = setTimeout(stepBot, paceMs);
    }

    raceBotTimer = setTimeout(stepBot, paceMs);
    logPlay("🏁 CUỘC ĐUA BẮT ĐẦU! Hãy điền kín bàn cờ chính xác trước khi Bot hoàn tất!", "success");
}

function updateRaceProgressUI() {
    if (playSubMode !== "race") return;
    const baseClues = playInitialClues.filter(c => c > 0).length;
    const needFill = Math.max(1, playGraph.numVertices - baseClues);

    const humanFilled = Math.max(0, playColors.filter(c => c > 0).length - baseClues);
    const botFilled = Math.max(0, (raceBotBoard.filter(c => c > 0).length) - baseClues);

    const hPct = Math.min(100, Math.round((humanFilled / needFill) * 100));
    const bPct = Math.min(100, Math.round((botFilled / needFill) * 100));

    const hpEl = document.getElementById("race-human-pct");
    const hbEl = document.getElementById("race-human-bar");
    const bpEl = document.getElementById("race-bot-pct");
    const bbEl = document.getElementById("race-bot-bar");

    if (hpEl) hpEl.textContent = `${hPct}%`;
    if (hbEl) hbEl.style.width = `${hPct}%`;
    if (bpEl) bpEl.textContent = `${bPct}%`;
    if (bbEl) bbEl.style.width = `${bPct}%`;
}

function stopHumanVsAiRace() {
    isRaceRunning = false;
    if (raceClockInterval) clearInterval(raceClockInterval);
    if (raceBotTimer) clearTimeout(raceBotTimer);
    const lbl = document.getElementById("race-status-label");
    if (lbl) lbl.textContent = "⏹ Đã dừng cuộc đua.";
}

function finishRace(winner) {
    const elapsedSec = ((performance.now() - raceStartTime) / 1000).toFixed(2);
    stopHumanVsAiRace();

    if (winner === "human") {
        document.getElementById("race-status-label").textContent = `🏆 BẠN CHIẾN THẮNG trong ${elapsedSec}s!`;
        openBenchmarkModal(`🏆 BẠN ĐÃ CHIẾN THẮNG BOT TRONG ${elapsedSec} GIÂY!`);
    } else {
        document.getElementById("race-status-label").textContent = `🤖 Máy về đích trước (${elapsedSec}s) — Bạn có thể giải tiếp hoặc đua lại!`;
        openBenchmarkModal(`🤖 Bot Thuật Toán Đã Về Đích Trước (${elapsedSec} giây)`);
    }
}

function openBenchmarkModal(customHeadline = null) {
    const resWP = solveWelshPowell(playGraph, playInitialClues, false);
    const resDS = solveDSATURPure(playGraph, playInitialClues, false);
    const resBT = solveBacktrackDSATUR(playGraph, playInitialClues);

    const playerDone = playColors.every(c => c > 0) && playGraph.validatePrecoloring(playColors).length === 0;
    const titleEl = document.getElementById("benchmark-modal-title");
    if (titleEl) titleEl.textContent = customHeadline || "📊 Đối Sánh Hiệu Suất: Người Chơi vs. 3 Thuật Toán Đồ Thị";

    const body = document.getElementById("benchmark-modal-body");
    body.innerHTML = `
        <div style="overflow-x: auto;">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Chủ thể / Giải thuật</th>
                        <th>Thời gian xử lý thực</th>
                        <th>Số bước gán màu</th>
                        <th>Số lần Quay lui / Lỗi</th>
                        <th>Kết quả</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><b>👤 Người chơi (Bạn)</b></td>
                        <td>${playTimerSeconds} giây</td>
                        <td>${Math.max(0, playColors.filter(c => c > 0).length - playInitialClues.filter(c => c > 0).length)}</td>
                        <td>${playMistakes} lỗi</td>
                        <td><b style="color:${playerDone ? "var(--emerald)" : "var(--accent)"};">${playerDone ? "✔ Hoàn thành" : "Đang giải"}</b></td>
                    </tr>
                    <tr>
                        <td><b>1️⃣ Welsh-Powell</b></td>
                        <td>${resWP.timeMs.toFixed(3)} ms</td>
                        <td>${resWP.steps}</td>
                        <td>0</td>
                        <td><b style="color:${resWP.success ? "var(--emerald)" : "var(--danger)"};">${resWP.success ? "✔ Thành công" : "❌ Deadlock"}</b></td>
                    </tr>
                    <tr>
                        <td><b>2️⃣ DSATUR Thuần túy</b></td>
                        <td>${resDS.timeMs.toFixed(3)} ms</td>
                        <td>${resDS.steps}</td>
                        <td>0</td>
                        <td><b style="color:${resDS.success ? "var(--emerald)" : "var(--amber)"};">${resDS.success ? "✔ Thành công" : "⚠️ Deadlock"}</b></td>
                    </tr>
                    <tr>
                        <td><b>3️⃣ DSATUR + Quay lui (FC)</b></td>
                        <td><b>${resBT.timeMs.toFixed(3)} ms</b></td>
                        <td>${resBT.steps}</td>
                        <td>${resBT.backtracks}</td>
                        <td><b style="color:var(--emerald);">✔ Chính xác 100%</b></td>
                    </tr>
                </tbody>
            </table>
        </div>
        <div class="advisor-box" style="margin-top: 0.85rem;">
            <b>📌 Nhận xét trên màn chơi hiện tại:</b><br>
            &bull; <b>DSATUR + Quay lui</b> chỉ mất <b>${resBT.timeMs.toFixed(3)} ms</b> với <b>${resBT.backtracks}</b> lần quay lui để tìm ra nghiệm chính xác.<br>
            &bull; <b>DSATUR thuần túy</b> ${resDS.success ? "đã giải thẳng hoàn toàn không cần thử-sai!" : `đi được ${resDS.steps} bước suy luận trước khi cần hỗ trợ quay lui.`}
        </div>
    `;
    openModal("benchmark-modal");
}

/* =========================================================================
 * 7. MỤC 3: XƯỞNG TỰ TẠO MÀN CHƠI, POPUP KIỂM TRA KHẢ THI & LƯU TRỮ
 * ========================================================================= */
function buildCreatorGridDOM() {
    const grid = document.getElementById("creator-sudoku-grid");
    if (!grid) return;
    grid.innerHTML = "";
    grid.className = `sudoku-grid grid-${creatorGraph.size}x${creatorGraph.size}`;

    for (let v = 0; v < creatorGraph.numVertices; v++) {
        const cell = document.createElement("div");
        cell.className = "cell";
        cell.addEventListener("click", () => {
            creatorSelectedVertex = v;
            renderCreatorBoard();
        });
        grid.appendChild(cell);
    }

    const np = document.getElementById("creator-numpad");
    if (np) {
        np.innerHTML = "";
        np.className = `numpad numpad-${creatorGraph.size}`;
        for (let c = 1; c <= creatorGraph.size; c++) {
            const btn = document.createElement("button");
            btn.className = "numpad-btn";
            btn.innerHTML = `${c}<span class="numpad-count" id="creator-np-cnt-${c}">0</span>`;
            btn.addEventListener("click", () => handleCreatorDigitInput(c));
            np.appendChild(btn);
        }
    }
}

function setCreatorVariant(variant) {
    creatorGraph = new SudokuGraph(variant);
    creatorColors = new Array(creatorGraph.numVertices).fill(0);
    creatorSelectedVertex = 0;
    creatorUndoStack.length = 0;
    creatorEditingId = null;
    lastFeasibilityCheck = null;
    document.getElementById("creator-editing-indicator").style.display = "none";

    ["9x9", "6x6", "4x4", "9x9_diagonal"].forEach(v => {
        const btn = document.getElementById(`cvar-${v}`);
        if (btn) btn.classList.toggle("btn-primary", v === variant);
    });

    buildCreatorGridDOM();
    renderCreatorBoard();
}

function handleCreatorDigitInput(val) {
    if (creatorSelectedVertex === null) creatorSelectedVertex = 0;
    creatorUndoStack.push([...creatorColors]);
    if (creatorUndoStack.length > 60) creatorUndoStack.shift();

    const v = creatorSelectedVertex;
    creatorColors[v] = (creatorColors[v] === val) ? 0 : val;
    lastFeasibilityCheck = null; // Bắt buộc kiểm tra lại sau mỗi thay đổi
    renderCreatorBoard();
}

function eraseCreatorCell() {
    if (creatorSelectedVertex === null) return;
    creatorUndoStack.push([...creatorColors]);
    creatorColors[creatorSelectedVertex] = 0;
    lastFeasibilityCheck = null;
    renderCreatorBoard();
}

function creatorUndo() {
    if (creatorUndoStack.length === 0) return;
    creatorColors = creatorUndoStack.pop();
    lastFeasibilityCheck = null;
    renderCreatorBoard();
}

function clearCreatorBoard() {
    if (creatorColors.some(c => c > 0)) {
        if (!confirm("Xóa trắng toàn bộ các số đang thiết kế trên bàn cờ?")) return;
    }
    creatorUndoStack.push([...creatorColors]);
    creatorColors.fill(0);
    creatorEditingId = null;
    lastFeasibilityCheck = null;
    document.getElementById("creator-editing-indicator").style.display = "none";
    renderCreatorBoard();
}

function loadTemplateIntoCreator(level) {
    if (creatorGraph.variant !== "9x9") setCreatorVariant("9x9");
    const str = STARTER_SAMPLE_PUZZLES[level] || STARTER_SAMPLE_PUZZLES.easy;
    creatorUndoStack.push([...creatorColors]);
    for (let i = 0; i < 81; i++) {
        const ch = str[i];
        creatorColors[i] = (ch >= "1" && ch <= "9") ? parseInt(ch, 10) : 0;
    }
    creatorEditingId = null;
    lastFeasibilityCheck = null;
    document.getElementById("creator-editing-indicator").style.display = "none";
    renderCreatorBoard();
}

function generateBaseIntoCreator() {
    const gen = PuzzleGenerator.generate(creatorGraph, "medium");
    creatorUndoStack.push([...creatorColors]);
    creatorColors = [...gen.puzzle];
    creatorEditingId = null;
    lastFeasibilityCheck = null;
    document.getElementById("creator-editing-indicator").style.display = "none";
    renderCreatorBoard();
}

function renderCreatorBoard() {
    const grid = document.getElementById("creator-sudoku-grid");
    if (!grid) return;
    const cells = grid.querySelectorAll(".cell");
    if (cells.length !== creatorGraph.numVertices) return;

    const conflicts = creatorGraph.validatePrecoloring(creatorColors);
    const conflictSet = new Set();
    conflicts.forEach(e => { conflictSet.add(e.u); conflictSet.add(e.v); });

    const symToggle = document.getElementById("creator-symmetry-toggle")?.checked;
    let symPartner = -1;
    if (symToggle && creatorSelectedVertex !== null) {
        const [r, c] = creatorGraph.indexToCoords(creatorSelectedVertex);
        symPartner = creatorGraph.coordsToIndex(creatorGraph.size - 1 - r, creatorGraph.size - 1 - c);
    }

    const rowNbrs = new Set(), colNbrs = new Set(), boxNbrs = new Set();
    if (creatorSelectedVertex !== null) {
        for (const nbr of creatorGraph.adjacencyList[creatorSelectedVertex]) {
            const t = creatorGraph.edgeTypes[creatorSelectedVertex][nbr];
            if (t === "row") rowNbrs.add(nbr);
            else if (t === "col") colNbrs.add(nbr);
            else if (t === "box") boxNbrs.add(nbr);
        }
    }

    const digitCounts = new Array(creatorGraph.size + 1).fill(0);
    let clues = 0;

    for (let v = 0; v < creatorGraph.numVertices; v++) {
        const cell = cells[v];
        const val = creatorColors[v];
        cell.className = "cell";
        cell.style.outline = "";
        cell.textContent = val > 0 ? val : "";

        if (creatorGraph.isDiagonal) {
            const [r, c] = creatorGraph.indexToCoords(v);
            if (r === c || r + c === creatorGraph.size - 1) cell.classList.add("is-diagonal");
        }

        if (val > 0) {
            clues++;
            digitCounts[val]++;
            cell.classList.add("creator-clue");
        }

        if (v === creatorSelectedVertex) cell.classList.add("selected");
        else if (conflictSet.has(v)) cell.classList.add("conflict");
        else if (rowNbrs.has(v)) cell.classList.add("neighbor-row");
        else if (colNbrs.has(v)) cell.classList.add("neighbor-col");
        else if (boxNbrs.has(v)) cell.classList.add("neighbor-box");

        if (v === symPartner && v !== creatorSelectedVertex) {
            cell.style.outline = "2.5px dashed #f59e0b";
            cell.style.outlineOffset = "-3px";
        }
    }

    drawConflictEdgesSVG("creator-edge-svg", "creator-board-container", creatorGraph, conflicts);

    for (let c = 1; c <= creatorGraph.size; c++) {
        const el = document.getElementById(`creator-np-cnt-${c}`);
        if (el) el.textContent = `${digitCounts[c]}`;
    }

    const badge = document.getElementById("creator-clues-badge");
    if (badge) badge.textContent = `${clues} / ${creatorGraph.numVertices} ô cho sẵn`;

    const cBanner = document.getElementById("creator-conflict-banner");
    const statusBox = document.getElementById("creator-live-status");

    if (conflicts.length > 0) {
        const f = conflicts[0];
        const [r1, c1] = creatorGraph.indexToCoords(f.u);
        const [r2, c2] = creatorGraph.indexToCoords(f.v);
        document.getElementById("creator-conflict-text").textContent =
            `⚠️ Xung đột trực tiếp: Ô (H${r1 + 1}, C${c1 + 1}) và (H${r2 + 1}, C${c2 + 1}) đang trùng số ${f.color}!`;
        cBanner.classList.add("active");
        statusBox.innerHTML = `<b style="color:var(--danger);">🛑 Chưa hợp lệ:</b> Đang có <b>${conflicts.length}</b> cặp ô trùng số. Hãy xóa hoặc đổi số bị trùng trước khi kiểm tra khả thi.`;
    } else {
        cBanner.classList.remove("active");
        if (clues === 0) {
            statusBox.innerHTML = `<b>Trạng thái:</b> Bàn cờ trống (0 số). Hãy đặt các con số đề bài lên lưới rồi nhấn <b>"🔍 Kiểm Tra Tính Khả Thi &amp; Lưu Màn Chơi"</b>.`;
        } else {
            statusBox.innerHTML = `<b>Trạng thái sơ bộ:</b> Đã đặt <b>${clues} số</b>, chưa có xung đột trực tiếp. Nhấn <b>"🔍 Kiểm Tra Tính Khả Thi &amp; Lưu Màn Chơi"</b> để chạy bộ giải thẩm định nghiệm, nhận đề xuất tối ưu và mở tùy chọn lưu!`;
        }
    }
}

/**
 * BƯỚC QUAN TRỌNG NHẤT CỦA MỤC 3:
 * Kiểm tra màn chơi có khả thi không -> Mở Popup kết quả:
 * - Nếu KHÔNG khả thi: Giải thích rõ lý do & KHÓA lưu.
 * - Nếu KHẢ THI (>= 1 lời giải):
 *   + Đề xuất cách giảm bớt số nghiệm (kèm nút áp dụng nhanh)
 *   + Đề xuất cách làm màn chơi trở nên khó hơn (kèm nút thử lược bớt số)
 *   + Hỏi người dùng có muốn lưu lại để chơi ở những lần sau không!
 */
function runCreatorFeasibilityCheck() {
    const report = PuzzleFeasibilityAdvisor.analyze(creatorGraph, creatorColors);
    const titleEl = document.getElementById("feasibility-modal-title");
    const bodyEl = document.getElementById("feasibility-modal-body");
    const footerEl = document.getElementById("feasibility-modal-footer");

    if (!report.feasible) {
        lastFeasibilityCheck = null;
        if (report.deadlockVertex !== undefined) {
            creatorSelectedVertex = report.deadlockVertex;
            renderCreatorBoard();
        }
        titleEl.innerHTML = `🛑 Màn Chơi Chưa Khả Thi (Không Thể Lưu)`;
        bodyEl.innerHTML = `
            <div class="alert-banner alert-danger active" style="max-width:100%; margin-bottom: 0.85rem;">
                <span><b>${escapeHtml(report.title)}</b></span>
            </div>
            <p style="margin-bottom: 0.75rem;">${escapeHtml(report.message)}</p>
            <div class="advisor-box warn">
                <b>🔒 Quy tắc bảo vệ Kho màn chơi:</b><br>
                Hệ thống chỉ cho phép lưu màn chơi khi đã vượt qua kiểm định <b>không xung đột và có ít nhất 1 lời giải hợp lệ</b>. Hãy điều chỉnh lại các con số trên bàn cờ rồi bấm kiểm tra lại nhé!
            </div>
        `;
        footerEl.innerHTML = `
            <button class="btn btn-primary" onclick="closeModal('feasibility-modal')">✏️ Quay Lại Chỉnh Sửa Màn Chơi</button>
        `;
        openModal("feasibility-modal");
        return;
    }

    // MÀN CHƠI KHẢ THI (>= 1 NGHIỆM HỢP LỆ)
    const boardSignature = creatorColors.map(c => (c === 0 ? "0" : String(c))).join("");
    lastFeasibilityCheck = {
        signature: boardSignature,
        variant: creatorGraph.variant,
        size: creatorGraph.size,
        report
    };

    const savedList = UserVaultManager.getSavedPuzzles();
    let defaultName = `Màn tự tạo #${savedList.length + 1}`;
    if (creatorEditingId) {
        const ex = savedList.find(b => b.id === creatorEditingId);
        if (ex) defaultName = ex.name;
    }

    const solLabel = report.solutionsCount === 1
        ? `<span class="badge badge-easy">✔ Đúng 1 nghiệm duy nhất (Chuẩn!)</span>`
        : `<span class="badge badge-medium">ℹ Đa nghiệm (${report.solutionsCapped ? "≥ " + report.solutionsCount : report.solutionsCount} lời giải hợp lệ)</span>`;

    // Khối 1: Đề xuất giảm bớt số nghiệm (khi > 1 nghiệm)
    let reduceHtml = "";
    if (report.solutionsCount > 1) {
        const fixBtns = (report.suggestedFixes || []).map((fix, idx) =>
            `<button class="btn btn-sm btn-primary" onclick="applyAdvisorFixCell(${fix.vertex}, ${fix.colorA})">
                ✨ Đặt số ${fix.colorA} vào (H${fix.coords[0] + 1}, C${fix.coords[1] + 1}) &amp; Kiểm tra lại
            </button>`
        ).join(" ");

        reduceHtml = `
            <div class="advisor-box warn">
                <div style="font-weight: 800; color: #b45309; margin-bottom: 0.35rem;">
                    🎯 Đề Xuất Cách Giảm Bớt Số Nghiệm (Hướng Tới Nghiệm Duy Nhất):
                </div>
                <ul style="padding-left: 1.1rem; display: flex; flex-direction: column; gap: 0.3rem;">
                    ${report.reduceSolutionsTips.map(t => `<li>${t}</li>`).join("")}
                </ul>
                ${fixBtns ? `<div style="margin-top: 0.55rem; display: flex; gap: 0.4rem; flex-wrap: wrap;">${fixBtns}</div>` : ""}
            </div>
        `;
    } else {
        reduceHtml = `
            <div class="advisor-box success">
                <b>🎯 Về số lượng nghiệm:</b> Tuyệt vời! Màn chơi của bạn đã hội tụ về <b>đúng 1 lời giải duy nhất</b>, không cần thêm số để thu hẹp nghiệm nữa.
            </div>
        `;
    }

    // Khối 2: Đề xuất làm màn chơi trở nên khó hơn
    const removeBtns = (report.suggestedRemovals || []).map(rem =>
        `<button class="btn btn-sm btn-warning" style="color:#0f172a; font-weight:700;" onclick="applyAdvisorRemoveCell(${rem.vertex})">
            🔥 Thử lược bỏ số ${rem.removedColor} ở (H${rem.coords[0] + 1}, C${rem.coords[1] + 1})
        </button>`
    ).join(" ");

    const harderHtml = `
        <div class="advisor-box purple">
            <div style="font-weight: 800; color: var(--purple); margin-bottom: 0.35rem;">
                🔥 Đề Xuất Cách Làm Màn Chơi Trở Nên Khó &amp; Thử Thách Hơn:
            </div>
            <ul style="padding-left: 1.1rem; display: flex; flex-direction: column; gap: 0.3rem;">
                ${report.harderTips.map(t => `<li>${t}</li>`).join("")}
            </ul>
            ${removeBtns ? `<div style="margin-top: 0.55rem; display: flex; gap: 0.4rem; flex-wrap: wrap;">${removeBtns}</div>` : ""}
        </div>
    `;

    titleEl.innerHTML = `✅ Màn Chơi Khả Thi! Tùy Chọn Tối Ưu &amp; Lưu Trữ`;
    bodyEl.innerHTML = `
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.75rem;">
            <b style="font-size: 0.95rem; color: var(--emerald);">${escapeHtml(report.title)}</b>
            ${solLabel}
        </div>

        <div class="stat-grid" style="margin-bottom: 0.65rem;">
            <div class="stat-box">
                <div class="stat-label">Số Ô Đề Bài (Clues)</div>
                <div class="stat-value">${report.cluesCount} / ${creatorGraph.numVertices} ô</div>
            </div>
            <div class="stat-box">
                <div class="stat-label">Đánh Giá Độ Khó</div>
                <div class="stat-value">${report.difficulty.score}/100 (${report.difficulty.levelName})</div>
            </div>
        </div>

        ${reduceHtml}
        ${harderHtml}

        <!-- HỘP LỰA CHỌN LƯU LẠI CỦA USER -->
        <div style="margin-top: 0.9rem; padding: 0.85rem 1rem; border-radius: var(--radius-md); background: var(--accent-light); border: 1.5px solid var(--accent);">
            <div style="font-weight: 800; font-size: 0.9rem; margin-bottom: 0.35rem; color: var(--accent);">
                💾 Bạn có muốn lưu lại màn chơi khả thi này để chơi ở những lần sau không?
            </div>
            <p style="font-size: 0.78rem; color: var(--text-secondary); margin-bottom: 0.55rem;">
                Nếu bạn muốn lưu, hãy đặt tên bên dưới rồi nhấn <b>"💾 Lưu Màn Chơi Này"</b>. Nếu chưa muốn lưu, bạn có thể bấm <i>Chỉnh sửa tiếp</i> theo đề xuất ở trên hoặc <i>Chơi thử không lưu</i>.
            </p>
            <input type="text" id="save-verified-name-input" value="${escapeHtml(defaultName)}" placeholder="Nhập tên màn chơi để lưu..." style="width: 100%; padding: 0.52rem 0.75rem; border-radius: var(--radius-sm); border: 1px solid var(--border-thin); background: var(--bg-card); color: var(--text-main); font-size: 0.88rem; font-weight: 600;" onkeydown="if(event.key==='Enter') confirmSaveVerifiedCreatorBoard()">
        </div>
    `;

    footerEl.innerHTML = `
        <button class="btn" onclick="closeModal('feasibility-modal')">✏️ Tiếp Tục Chỉnh Sửa (Không Lưu)</button>
        <button class="btn btn-primary" onclick="playCreatorBoardWithoutSaving()">▶ Chơi Thử Ngay (Không Lưu)</button>
        <button class="btn btn-success" style="font-weight: 800;" onclick="confirmSaveVerifiedCreatorBoard()">💾 Có, Lưu Màn Chơi Này</button>
    `;

    openModal("feasibility-modal");
}

function applyAdvisorFixCell(vertex, color) {
    creatorUndoStack.push([...creatorColors]);
    creatorColors[vertex] = color;
    creatorSelectedVertex = vertex;
    renderCreatorBoard();
    runCreatorFeasibilityCheck();
}

function applyAdvisorRemoveCell(vertex) {
    creatorUndoStack.push([...creatorColors]);
    creatorColors[vertex] = 0;
    creatorSelectedVertex = vertex;
    renderCreatorBoard();
    runCreatorFeasibilityCheck();
}

function confirmSaveVerifiedCreatorBoard() {
    const currentSig = creatorColors.map(c => (c === 0 ? "0" : String(c))).join("");
    if (!lastFeasibilityCheck || lastFeasibilityCheck.signature !== currentSig || !lastFeasibilityCheck.report.feasible) {
        alert("Màn chơi đã thay đổi hoặc chưa qua kiểm định khả thi. Hệ thống sẽ kiểm tra lại ngay!");
        runCreatorFeasibilityCheck();
        return;
    }

    const nameInput = document.getElementById("save-verified-name-input");
    const name = (nameInput ? nameInput.value.trim() : "") || `Màn chơi tự tạo (${new Date().toLocaleDateString("vi-VN")})`;
    const rep = lastFeasibilityCheck.report;

    const savedRecord = UserVaultManager.saveVerifiedPuzzle({
        feasible: true,
        name,
        variant: creatorGraph.variant,
        size: creatorGraph.size,
        string: currentSig,
        cluesCount: rep.cluesCount,
        conflictsCount: 0,
        solutionsCount: rep.solutionsCount,
        solutionsCapped: rep.solutionsCapped,
        difficultyName: rep.difficulty.levelName,
        difficultyScore: rep.difficulty.score
    }, creatorEditingId);

    creatorEditingId = savedRecord.id;
    document.getElementById("creator-editing-indicator").style.display = "inline-flex";

    closeModal("feasibility-modal");
    refreshUserProfileUI();

    showGenericModal(
        "💾 Đã Lưu Màn Chơi Thành Công!",
        `<p>Màn chơi <b>"${escapeHtml(savedRecord.name)}"</b> đã được lưu vào Kho màn chơi của bạn!</p>
         <p style="margin-top:0.45rem; color:var(--text-muted); font-size:0.82rem;">Bạn có thể mở và chơi lại màn này bất cứ lúc nào ở cả 4 chế độ chơi, hoặc bấm nút <b>🔗 Chia sẻ</b> để mở trên điện thoại / máy tính khác.</p>
         <div style="margin-top: 0.85rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
            <button class="btn btn-primary btn-sm" onclick="closeModal('generic-modal'); playSavedCustomPuzzle('${savedRecord.id}', 'classic');">▶ Vào Chơi Màn Này Ngay</button>
            <button class="btn btn-purple btn-sm" onclick="closeModal('generic-modal'); playSavedCustomPuzzle('${savedRecord.id}', 'dsatur');">🔬 Giải Cùng DSATUR</button>
         </div>`
    );
}

function playCreatorBoardWithoutSaving() {
    const currentSig = creatorColors.map(c => (c === 0 ? "0" : String(c))).join("");
    closeModal("feasibility-modal");
    loadPuzzleIntoPlay(currentSig, creatorGraph.variant, "Màn Tự Tạo (Chơi Thử)", "badge-info");
    switchAppView("play");
}

/* =========================================================================
 * 8. HIỂN THỊ & QUẢN LÝ KHO MÀN CHƠI ĐÃ LƯU + KHO 40 ĐỀ CHUẨN
 * ========================================================================= */
function createMiniGridPreviewElement(puzzleStr, variant = "9x9") {
    const size = variant === "4x4" ? 4 : (variant === "6x6" ? 6 : 9);
    const total = size * size;
    const dotPx = size === 4 ? 6 : (size === 6 ? 5 : 4);
    const wrap = document.createElement("div");
    wrap.className = "mini-board-preview";
    wrap.style.gridTemplateColumns = `repeat(${size}, ${dotPx}px)`;
    wrap.style.gridTemplateRows = `repeat(${size}, ${dotPx}px)`;

    for (let i = 0; i < total; i++) {
        const d = document.createElement("div");
        d.className = "mini-board-dot";
        d.style.width = `${dotPx}px`;
        d.style.height = `${dotPx}px`;
        const ch = puzzleStr[i] || "0";
        if (ch >= "1" && ch <= "9") d.classList.add("filled");
        wrap.appendChild(d);
    }
    return wrap;
}

function buildVaultListDOM(containerId, queryText = "", insideModal = false) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = "";

    const list = UserVaultManager.getSavedPuzzles();
    const q = String(queryText || "").toLowerCase().trim();
    const filtered = q ? list.filter(b => (b.name || "").toLowerCase().includes(q)) : list;

    if (filtered.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 2rem 1rem; color: var(--text-muted); background: var(--bg-tertiary); border-radius: var(--radius-md); border: 1px dashed var(--border-thin);">
                <div style="font-size: 2rem; margin-bottom: 0.4rem;">📂</div>
                <div style="font-weight: 700;">${q ? "Không tìm thấy màn chơi phù hợp" : "Kho màn chơi của bạn đang trống"}</div>
                <div style="font-size: 0.78rem; margin-top: 0.25rem;">Hãy thiết kế một màn chơi ở mục <b>3. Tự tạo màn chơi</b>, bấm <b>Kiểm tra tính khả thi</b> và chọn Lưu để lưu lại tại đây!</div>
            </div>
        `;
        return;
    }

    filtered.forEach(item => {
        const card = document.createElement("div");
        card.className = "saved-board-card";

        const preview = createMiniGridPreviewElement(item.string || "", item.variant || "9x9");

        const solTag = item.solutionsCount === 1
            ? `<span class="badge badge-easy">✔ 1 nghiệm</span>`
            : `<span class="badge badge-medium">ℹ ${item.solutionsCapped ? "≥" + item.solutionsCount : item.solutionsCount} nghiệm</span>`;

        const dateFormatted = item.createdAt
            ? new Date(item.createdAt).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" })
            : "";

        const info = document.createElement("div");
        info.className = "saved-board-info";
        info.innerHTML = `
            <div class="saved-board-title">
                <span>${escapeHtml(item.name)}</span>
                <span class="badge badge-info">${(item.variant || "9x9").replace("x", "×")}</span>
                ${solTag}
            </div>
            <div class="saved-board-meta">
                <span>🎯 ${item.cluesCount} số cho sẵn</span>
                <span>📊 ${escapeHtml(item.difficultyName || "Tự tạo")}</span>
                ${dateFormatted ? `<span>📅 ${dateFormatted}</span>` : ""}
            </div>
        `;

        const actions = document.createElement("div");
        actions.className = "saved-board-actions";
        actions.innerHTML = `
            <button class="btn btn-sm btn-primary" onclick="playSavedCustomPuzzle('${item.id}', null)">▶ Chơi</button>
            <button class="btn btn-sm" onclick="playSavedCustomPuzzle('${item.id}', 'dsatur')" title="Giải với Trợ lý DSATUR">🔬 DSATUR</button>
            <button class="btn btn-sm" onclick="editSavedCustomPuzzle('${item.id}')" title="Chỉnh sửa màn này">✏️ Sửa</button>
            <button class="btn btn-sm" onclick="shareSavedCustomPuzzle('${item.id}')" title="Sao chép Link mở trên Điện thoại / Máy tính khác">🔗 Link</button>
            <button class="btn btn-sm btn-danger" onclick="removeSavedCustomPuzzle('${item.id}')" title="Xóa màn chơi">🗑</button>
        `;

        card.appendChild(preview);
        card.appendChild(info);
        card.appendChild(actions);
        container.appendChild(card);
    });
}

function renderCreatorVaultList() {
    const q = document.getElementById("creator-vault-search")?.value || "";
    buildVaultListDOM("creator-vault-list", q, false);
}

function renderModalVaultList() {
    const q = document.getElementById("modal-vault-search")?.value || "";
    buildVaultListDOM("modal-vault-list", q, true);
}

function openSavedBoardsModal() {
    const s = document.getElementById("modal-vault-search");
    if (s) s.value = "";
    renderModalVaultList();
    openModal("saved-boards-modal");
}

function playSavedCustomPuzzle(id, forceMode = null) {
    const list = UserVaultManager.getSavedPuzzles();
    const item = list.find(b => b.id === id);
    if (!item) return;
    closeModal("saved-boards-modal");
    if (forceMode) setPlaySubMode(forceMode);
    loadPuzzleIntoPlay(item.string, item.variant || "9x9", `Đã lưu: ${item.name}`, "badge-info");
    switchAppView("play");
}

function editSavedCustomPuzzle(id) {
    const list = UserVaultManager.getSavedPuzzles();
    const item = list.find(b => b.id === id);
    if (!item) return;
    closeModal("saved-boards-modal");

    setCreatorVariant(item.variant || "9x9");
    for (let i = 0; i < creatorGraph.numVertices; i++) {
        const ch = item.string[i] || "0";
        creatorColors[i] = (ch >= "1" && ch <= String(creatorGraph.size)) ? parseInt(ch, 10) : 0;
    }
    creatorEditingId = item.id;
    document.getElementById("creator-editing-indicator").style.display = "inline-flex";
    renderCreatorBoard();
    switchAppView("creator");
}

function shareSavedCustomPuzzle(id) {
    const list = UserVaultManager.getSavedPuzzles();
    const item = list.find(b => b.id === id);
    if (!item) return;
    const url = UserVaultManager.buildShareUrl(item);
    navigator.clipboard.writeText(url).then(() => {
        showGenericModal(
            "🔗 Đã Sao Chép Link Chia Sẻ Màn Chơi!",
            `<p>Đường dẫn của màn chơi <b>"${escapeHtml(item.name)}"</b> đã được chép vào bộ nhớ tạm.</p>
             <p style="margin-top:0.4rem; font-size:0.8rem; color:var(--text-muted);">Bạn có thể gửi link này qua điện thoại hoặc máy tính khác — khi mở link trên website, màn chơi sẽ được kiểm định và nạp tự động!</p>
             <input type="text" readonly value="${escapeHtml(url)}" onclick="this.select()" style="width:100%; margin-top:0.6rem; padding:0.45rem; font-size:0.76rem; border:1px solid var(--border-thin); border-radius:4px; background:var(--bg-tertiary); color:var(--text-main);">`
        );
    }).catch(() => {
        showGenericModal("🔗 Link Chia Sẻ Màn Chơi", `<input type="text" readonly value="${escapeHtml(url)}" style="width:100%; padding:0.5rem;">`);
    });
}

function removeSavedCustomPuzzle(id) {
    const list = UserVaultManager.getSavedPuzzles();
    const item = list.find(b => b.id === id);
    if (!item) return;
    if (!confirm(`Bạn có chắc muốn xóa màn chơi "${item.name}" khỏi Kho đã lưu không?`)) return;
    UserVaultManager.deleteSavedPuzzle(id);
    if (creatorEditingId === id) {
        creatorEditingId = null;
        document.getElementById("creator-editing-indicator").style.display = "none";
    }
    refreshUserProfileUI();
    renderModalVaultList();
}

function exportUserVaultJSON() {
    const list = UserVaultManager.getSavedPuzzles();
    if (list.length === 0) {
        alert("Kho màn chơi của bạn hiện đang trống, chưa có màn chơi nào để xuất!");
        return;
    }
    const blob = new Blob([JSON.stringify(list, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sudoku_custom_puzzles_${UserVaultManager.getActiveProfile().name}_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function importUserVaultJSON(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
        try {
            const arr = JSON.parse(e.target.result);
            if (!Array.isArray(arr)) throw new Error("Định dạng JSON phải là danh sách mảng.");
            let added = 0;
            let skippedInfeasible = 0;
            for (const raw of arr) {
                if (!raw || typeof raw.string !== "string") continue;
                const variant = raw.variant || (raw.string.length === 16 ? "4x4" : (raw.string.length === 36 ? "6x6" : "9x9"));
                const g = new SudokuGraph(variant);
                const cols = new Array(g.numVertices).fill(0);
                for (let i = 0; i < g.numVertices; i++) {
                    const ch = raw.string[i] || "0";
                    cols[i] = (ch >= "1" && ch <= String(g.size)) ? parseInt(ch, 10) : 0;
                }
                const rep = PuzzleFeasibilityAdvisor.analyze(g, cols);
                if (rep.feasible) {
                    UserVaultManager.saveVerifiedPuzzle({
                        feasible: true,
                        name: raw.name || `Màn chơi nhập #${added + 1}`,
                        variant,
                        size: g.size,
                        string: cols.map(c => (c === 0 ? "0" : String(c))).join(""),
                        cluesCount: rep.cluesCount,
                        conflictsCount: 0,
                        solutionsCount: rep.solutionsCount,
                        solutionsCapped: rep.solutionsCapped,
                        difficultyName: rep.difficulty.levelName,
                        difficultyScore: rep.difficulty.score
                    });
                    added++;
                } else {
                    skippedInfeasible++;
                }
            }
            refreshUserProfileUI();
            showGenericModal(
                "📥 Kết Quả Nhập Kho Màn Chơi JSON",
                `<p>Đã kiểm định và lưu thành công <b>${added}</b> màn chơi khả thi vào kho của bạn${skippedInfeasible > 0 ? ` (đã tự động từ chối ${skippedInfeasible} màn không khả thi)` : ""}!</p>`
            );
        } catch (err) {
            alert("Tệp JSON không hợp lệ: " + err.message);
        }
        event.target.value = "";
    };
    reader.readAsText(file);
}

function handleIncomingSharedPuzzle(shared) {
    const g = new SudokuGraph(shared.variant || "9x9");
    const cols = new Array(g.numVertices).fill(0);
    for (let i = 0; i < g.numVertices; i++) {
        const ch = shared.string[i] || "0";
        cols[i] = (ch >= "1" && ch <= String(g.size)) ? parseInt(ch, 10) : 0;
    }
    const rep = PuzzleFeasibilityAdvisor.analyze(g, cols);
    if (!rep.feasible) return;

    loadPuzzleIntoPlay(shared.string, g.variant, `Chia sẻ: ${shared.name}`, "badge-info");
    switchAppView("play");

    // Hỏi user trên thiết bị mới có muốn lưu lại vào Kho cá nhân không
    window._incomingSharedVerified = { g, cols, rep, name: shared.name };
    showGenericModal(
        "🔗 Đã Nạp Màn Chơi Được Chia Sẻ!",
        `<p>Bạn vừa mở màn chơi khả thi <b>"${escapeHtml(shared.name)}"</b> (${rep.cluesCount} số cho sẵn, ${rep.solutionsCount === 1 ? "1 nghiệm duy nhất" : "đa nghiệm"}).</p>
         <p style="margin-top:0.45rem; font-size:0.82rem; color:var(--text-muted);">Bạn có muốn lưu màn chơi này vào Kho cá nhân trên thiết bị hiện tại để dành chơi những lần sau không?</p>
         <div style="margin-top:0.75rem;">
            <button class="btn btn-success btn-sm" onclick="saveIncomingSharedPuzzle()">💾 Lưu Vào Thiết Bị Của Tôi</button>
         </div>`
    );
}

function saveIncomingSharedPuzzle() {
    const data = window._incomingSharedVerified;
    if (!data) return;
    UserVaultManager.saveVerifiedPuzzle({
        feasible: true,
        name: data.name,
        variant: data.g.variant,
        size: data.g.size,
        string: data.cols.map(c => (c === 0 ? "0" : String(c))).join(""),
        cluesCount: data.rep.cluesCount,
        conflictsCount: 0,
        solutionsCount: data.rep.solutionsCount,
        solutionsCapped: data.rep.solutionsCapped,
        difficultyName: data.rep.difficulty.levelName,
        difficultyScore: data.rep.difficulty.score
    });
    window._incomingSharedVerified = null;
    refreshUserProfileUI();
    closeModal("generic-modal");
}

/* Kho 40 bản đồ chuẩn */
function openLibraryModal() {
    switchLibraryLevel(activeLibraryTab);
    openModal("library-modal");
}

function switchLibraryLevel(level) {
    activeLibraryTab = level;
    ["easy", "medium", "hard", "expert"].forEach(l => {
        const btn = document.getElementById(`lib-btn-${l}`);
        if (btn) btn.classList.toggle("btn-primary", l === level);
    });

    const box = document.getElementById("library-list-container");
    if (!box) return;
    box.innerHTML = "";
    const names = { easy: "Dễ", medium: "Trung bình", hard: "Khó", expert: "Chuyên gia" };

    (CURATED_PUZZLES[level] || []).forEach((p, idx) => {
        const card = document.createElement("div");
        card.className = "saved-board-card";
        card.appendChild(createMiniGridPreviewElement(p.string, "9x9"));

        const info = document.createElement("div");
        info.className = "saved-board-info";
        info.innerHTML = `
            <div class="saved-board-title">
                <span>Bản đồ ${names[level]} #${idx + 1} (${p.id})</span>
                <span class="badge badge-easy">✔ 1 nghiệm duy nhất</span>
            </div>
            <div class="saved-board-meta">
                <span>🎯 ${p.clues} số cho sẵn</span>
                <span>Đối xứng tâm 180°</span>
            </div>
        `;

        const acts = document.createElement("div");
        acts.className = "saved-board-actions";
        acts.innerHTML = `
            <button class="btn btn-sm btn-primary" onclick="closeModal('library-modal'); loadCuratedIntoPlay('${level}', ${idx}, true);">▶ Chơi Ngay</button>
        `;
        card.appendChild(info);
        card.appendChild(acts);
        box.appendChild(card);
    });
}

/* =========================================================================
 * 9. QUẢN LÝ HỒ SƠ NGƯỜI DÙNG, MODAL NHẬP CHUỖI, ĐỒNG HỒ & PHÍM TẮT
 * ========================================================================= */
function openProfileModal() {
    renderProfilesListInModal();
    openModal("profile-modal");
}

function renderProfilesListInModal() {
    const box = document.getElementById("profiles-list-box");
    if (!box) return;
    box.innerHTML = "";
    const profiles = UserVaultManager.getProfiles();
    const active = UserVaultManager.getActiveProfile();

    profiles.forEach(p => {
        const count = UserVaultManager.getSavedPuzzles(p.id).length;
        const isCurrent = p.id === active.id;
        const row = document.createElement("div");
        row.className = "saved-board-card";
        row.style.padding = "0.6rem 0.8rem";
        row.innerHTML = `
            <div>
                <div style="font-weight:700; font-size:0.88rem;">👤 ${escapeHtml(p.name)} ${isCurrent ? '<span class="badge badge-easy">Đang dùng</span>' : ''}</div>
                <div style="font-size:0.74rem; color:var(--text-muted);">Đã lưu riêng: ${count} màn chơi</div>
            </div>
            <div style="display:flex; gap:0.35rem;">
                ${!isCurrent ? `<button class="btn btn-sm btn-primary" onclick="switchActiveProfile('${p.id}')">Chuyển sang</button>` : ""}
                ${profiles.length > 1 ? `<button class="btn btn-sm btn-danger" onclick="removeUserProfile('${p.id}')">🗑</button>` : ""}
            </div>
        `;
        box.appendChild(row);
    });
}

function createNewUserProfile() {
    const inp = document.getElementById("new-profile-input");
    if (!inp || !inp.value.trim()) return;
    savePlayGameState();
    UserVaultManager.addProfile(inp.value.trim());
    inp.value = "";
    onProfileSwitched();
    renderProfilesListInModal();
}

function switchActiveProfile(id) {
    savePlayGameState();
    UserVaultManager.setActiveProfile(id);
    onProfileSwitched();
    renderProfilesListInModal();
}

function removeUserProfile(id) {
    if (!confirm("Xóa hồ sơ này cùng các màn chơi lưu riêng trong hồ sơ?")) return;
    UserVaultManager.deleteProfile(id);
    onProfileSwitched();
    renderProfilesListInModal();
}

function onProfileSwitched() {
    if (!restorePlayGameState()) {
        loadCuratedIntoPlay("easy", 0, false);
    }
    refreshUserProfileUI();
}

/* Modal nhập chuỗi ký tự */
function openImportStringModal(target = "creator") {
    importModalTarget = target;
    const ta = document.getElementById("import-string-textarea");
    if (ta) ta.value = "";
    updateImportCounter();
    openModal("import-string-modal");
}

function updateImportCounter() {
    const ta = document.getElementById("import-string-textarea");
    const cnt = document.getElementById("import-string-counter");
    if (!ta || !cnt) return;
    const clean = ta.value.replace(/[^0-9.]/g, "");
    cnt.textContent = `Độ dài hợp lệ: ${clean.length} ký tự (Chuẩn: 81 cho 9×9, 36 cho 6×6, 16 cho 4×4)`;
}

function confirmImportStringModal() {
    const ta = document.getElementById("import-string-textarea");
    const clean = (ta ? ta.value : "").replace(/[^0-9.]/g, "");
    if (![16, 36, 81].includes(clean.length)) {
        alert(`Chuỗi cần có đúng 81, 36 hoặc 16 ký tự (hiện có ${clean.length} ký tự).`);
        return;
    }
    const variant = clean.length === 16 ? "4x4" : (clean.length === 36 ? "6x6" : "9x9");
    closeModal("import-string-modal");

    if (importModalTarget === "creator") {
        setCreatorVariant(variant);
        for (let i = 0; i < clean.length; i++) {
            const ch = clean[i];
            creatorColors[i] = (ch >= "1" && ch <= "9") ? parseInt(ch, 10) : 0;
        }
        renderCreatorBoard();
        switchAppView("creator");
    } else {
        loadPuzzleIntoPlay(clean, variant, "Đề Chuỗi Nhập", "badge-info");
        switchAppView("play");
    }
}

/* Lưu / Khôi phục trạng thái ván chơi theo từng User */
function savePlayGameState() {
    if (isTimeTravel || isSimPlaying) return;
    UserVaultManager.saveActiveGameState({
        subMode: playSubMode,
        variant: playGraph.variant,
        colors: playColors,
        precolored: playPrecolored,
        initialClues: playInitialClues,
        label: playPuzzleLabel,
        badgeClass: playPuzzleBadgeClass,
        cornerNotes: cornerNotes.map(s => Array.from(s)),
        centerNotes: centerNotes.map(s => Array.from(s)),
        mistakes: playMistakes,
        timerSeconds: playTimerSeconds
    });
}

function restorePlayGameState() {
    const data = UserVaultManager.loadActiveGameState();
    if (!data || !Array.isArray(data.colors) || !data.variant) return false;

    playGraph = new SudokuGraph(data.variant);
    if (data.colors.length !== playGraph.numVertices) return false;

    ["9x9", "6x6", "4x4", "9x9_diagonal"].forEach(v => {
        const id = v === "9x9_diagonal" ? "var-btn-diag" : `var-btn-${v}`;
        const btn = document.getElementById(id);
        if (btn) btn.classList.toggle("btn-primary", v === data.variant);
    });
    const vBadge = document.getElementById("play-variant-badge");
    if (vBadge) vBadge.textContent = data.variant === "9x9_diagonal" ? "9×9 ✕" : data.variant.replace("x", "×");

    buildPlayGridDOM();
    playColors = [...data.colors];
    playPrecolored = [...(data.precolored || new Array(playGraph.numVertices).fill(false))];
    playInitialClues = [...(data.initialClues || data.colors)];
    playPuzzleLabel = data.label || "Ván đang chơi";
    playPuzzleBadgeClass = data.badgeClass || "badge-medium";

    cornerNotes = (data.cornerNotes || []).map(a => new Set(a));
    while (cornerNotes.length < playGraph.numVertices) cornerNotes.push(new Set());
    centerNotes = (data.centerNotes || []).map(a => new Set(a));
    while (centerNotes.length < playGraph.numVertices) centerNotes.push(new Set());

    playMistakes = data.mistakes || 0;
    playTimerSeconds = data.timerSeconds || 0;
    document.getElementById("play-mistakes").textContent = String(playMistakes);
    const diffBadge = document.getElementById("play-diff-badge");
    if (diffBadge) {
        diffBadge.textContent = playPuzzleLabel;
        diffBadge.className = `badge ${playPuzzleBadgeClass}`;
    }

    setPlaySubMode(data.subMode || "classic");
    updatePlayEvaluationAndSolvability();
    renderPlayBoard();
    updatePlayInspector();
    updateMainMenuSummary();
    return true;
}

/* Bộ đếm giờ & Nhật ký */
function startPlayTimer() {
    if (playTimerInterval) clearInterval(playTimerInterval);
    playTimerInterval = setInterval(() => {
        if (currentAppView !== "play") return;
        playTimerSeconds++;
        const mins = String(Math.floor(playTimerSeconds / 60)).padStart(2, "0");
        const secs = String(playTimerSeconds % 60).padStart(2, "0");
        const el = document.getElementById("play-timer");
        if (el) el.textContent = `⏱ ${mins}:${secs}`;
        if (playTimerSeconds % 6 === 0) savePlayGameState();
    }, 1000);
}

function logPlay(msg, type = "info") {
    const box = document.getElementById("play-log-console");
    if (!box) return;
    const line = document.createElement("div");
    line.className = `log-line ${type}`;
    const t = new Date().toTimeString().split(" ")[0];
    line.textContent = `[${t}] ${msg}`;
    box.appendChild(line);
    box.scrollTop = box.scrollHeight;
}

function clearPlayLog() {
    const box = document.getElementById("play-log-console");
    if (box) box.innerHTML = "";
}

/* Tiện ích Modal */
function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add("open");
}

function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove("open");
}

function showGenericModal(title, htmlContent) {
    document.getElementById("generic-modal-title").textContent = title;
    document.getElementById("generic-modal-body").innerHTML = htmlContent;
    openModal("generic-modal");
}

function escapeHtml(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

/* Phím tắt vật lý cho PC */
function setupKeyboardShortcuts() {
    window.addEventListener("keydown", e => {
        // Bỏ qua nếu đang gõ trong ô input / textarea
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
        if (tag === "input" || tag === "textarea" || tag === "select") {
            if (e.key === "Escape") e.target.blur();
            return;
        }

        if (document.querySelector(".modal-overlay.open")) {
            if (e.key === "Escape") {
                document.querySelectorAll(".modal-overlay.open").forEach(m => m.classList.remove("open"));
            }
            return;
        }

        if (currentAppView === "play") {
            const N = playGraph.size;
            if (playSelectedVertex === null && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d"].includes(e.key)) {
                playSelectedVertex = 0;
                renderPlayBoard();
                updatePlayInspector();
                return;
            }

            if (playSelectedVertex !== null) {
                const [r, c] = playGraph.indexToCoords(playSelectedVertex);
                if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
                    e.preventDefault();
                    playSelectedVertex = playGraph.coordsToIndex((r - 1 + N) % N, c);
                    renderPlayBoard(); updatePlayInspector(); return;
                }
                if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
                    e.preventDefault();
                    playSelectedVertex = playGraph.coordsToIndex((r + 1) % N, c);
                    renderPlayBoard(); updatePlayInspector(); return;
                }
                if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
                    e.preventDefault();
                    playSelectedVertex = playGraph.coordsToIndex(r, (c - 1 + N) % N);
                    renderPlayBoard(); updatePlayInspector(); return;
                }
                if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
                    e.preventDefault();
                    playSelectedVertex = playGraph.coordsToIndex(r, (c + 1) % N);
                    renderPlayBoard(); updatePlayInspector(); return;
                }
            }

            if (e.key >= "1" && e.key <= String(N)) {
                handlePlayDigitInput(parseInt(e.key, 10));
            } else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
                erasePlayCell();
            } else if (e.code === "Space") {
                e.preventDefault();
                const nextMode = playInputMode === "normal" ? "corner" : (playInputMode === "corner" ? "center" : "normal");
                setPlayInputMode(nextMode);
            } else if (e.key === "h" || e.key === "H") {
                requestSmartHint();
            } else if (e.key === "x" || e.key === "X") {
                if (playSubMode === "dsatur" || playSubMode === "lab") toggleXRay();
            } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
                e.preventDefault();
                undoPlayMove();
            } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
                e.preventDefault();
                redoPlayMove();
            }
        } else if (currentAppView === "creator") {
            const N = creatorGraph.size;
            if (creatorSelectedVertex !== null) {
                const [r, c] = creatorGraph.indexToCoords(creatorSelectedVertex);
                if (e.key === "ArrowUp") { e.preventDefault(); creatorSelectedVertex = creatorGraph.coordsToIndex((r - 1 + N) % N, c); renderCreatorBoard(); return; }
                if (e.key === "ArrowDown") { e.preventDefault(); creatorSelectedVertex = creatorGraph.coordsToIndex((r + 1) % N, c); renderCreatorBoard(); return; }
                if (e.key === "ArrowLeft") { e.preventDefault(); creatorSelectedVertex = creatorGraph.coordsToIndex(r, (c - 1 + N) % N); renderCreatorBoard(); return; }
                if (e.key === "ArrowRight") { e.preventDefault(); creatorSelectedVertex = creatorGraph.coordsToIndex(r, (c + 1) % N); renderCreatorBoard(); return; }
            }
            if (e.key >= "1" && e.key <= String(N)) {
                handleCreatorDigitInput(parseInt(e.key, 10));
            } else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
                eraseCreatorCell();
            } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
                e.preventDefault();
                creatorUndo();
            }
        }
    });
}
