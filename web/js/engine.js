/**
 * =========================================================================
 * LÕI LÝ THUYẾT ĐỒ THỊ SUDOKU, 3 GIẢI THUẬT TÔ MÀU & CỐ VẤN KHẢ THI MÀN CHƠI
 * - SudokuGraph: 81 đỉnh, 810 cạnh, 20-regular (cùng biến thể 4x4, 6x6, 9x9 X)
 * - Solvers: Welsh-Powell, DSATUR Pure (Brélaz 1979), Backtrack + FC + DSATUR
 * - Advisor: Kiểm tra tính khả thi, gợi ý giảm số nghiệm & tăng độ khó
 * =========================================================================
 */

class SudokuGraph {
    constructor(variant = "9x9") {
        this.variant = variant;
        this.initTopology();
    }

    initTopology() {
        switch (this.variant) {
            case "4x4":
                this.size = 4;
                this.boxRows = 2;
                this.boxCols = 2;
                this.numVertices = 16;
                this.isDiagonal = false;
                break;
            case "6x6":
                this.size = 6;
                this.boxRows = 2;
                this.boxCols = 3;
                this.numVertices = 36;
                this.isDiagonal = false;
                break;
            case "9x9_diagonal":
                this.size = 9;
                this.boxRows = 3;
                this.boxCols = 3;
                this.numVertices = 81;
                this.isDiagonal = true;
                break;
            case "9x9":
            default:
                this.variant = "9x9";
                this.size = 9;
                this.boxRows = 3;
                this.boxCols = 3;
                this.numVertices = 81;
                this.isDiagonal = false;
                break;
        }

        this.fullMask = 0;
        for (let c = 1; c <= this.size; c++) {
            this.fullMask |= (1 << c);
        }

        this.adjacencyList = Array.from({ length: this.numVertices }, () => []);
        this.edgeTypes = Array.from({ length: this.numVertices }, () => new Array(this.numVertices).fill(null));
        this.numEdges = 0;
        this.buildEdges();
        this.buildCliques();
    }

    coordsToIndex(r, c) {
        return r * this.size + c;
    }

    indexToCoords(v) {
        return [Math.floor(v / this.size), v % this.size];
    }

    getBoxIndex(r, c) {
        const br = Math.floor(r / this.boxRows);
        const bc = Math.floor(c / this.boxCols);
        return br * (this.size / this.boxCols) + bc;
    }

    buildEdges() {
        const N = this.size;
        for (let u = 0; u < this.numVertices; u++) {
            const [r1, c1] = this.indexToCoords(u);
            const b1 = this.getBoxIndex(r1, c1);
            const d1u = this.isDiagonal && (r1 === c1);
            const d2u = this.isDiagonal && (r1 + c1 === N - 1);

            for (let v = u + 1; v < this.numVertices; v++) {
                const [r2, c2] = this.indexToCoords(v);
                const b2 = this.getBoxIndex(r2, c2);
                const d1v = this.isDiagonal && (r2 === c2);
                const d2v = this.isDiagonal && (r2 + c2 === N - 1);

                let type = null;
                if (r1 === r2) type = "row";
                else if (c1 === c2) type = "col";
                else if (b1 === b2) type = "box";
                else if (this.isDiagonal && ((d1u && d1v) || (d2u && d2v))) type = "diag";

                if (type) {
                    this.adjacencyList[u].push(v);
                    this.adjacencyList[v].push(u);
                    this.edgeTypes[u][v] = type;
                    this.edgeTypes[v][u] = type;
                    this.numEdges++;
                }
            }
        }
    }

    buildCliques() {
        this.cliques = [];
        const N = this.size;

        for (let r = 0; r < N; r++) {
            const vertices = [];
            for (let c = 0; c < N; c++) vertices.push(this.coordsToIndex(r, c));
            this.cliques.push({ name: `Hàng ${r + 1}`, type: "row", id: r, vertices });
        }

        for (let c = 0; c < N; c++) {
            const vertices = [];
            for (let r = 0; r < N; r++) vertices.push(this.coordsToIndex(r, c));
            this.cliques.push({ name: `Cột ${c + 1}`, type: "col", id: c, vertices });
        }

        const boxesPerRow = N / this.boxCols;
        const totalBoxes = (N / this.boxRows) * boxesPerRow;
        for (let b = 0; b < totalBoxes; b++) {
            const vertices = [];
            const br = Math.floor(b / boxesPerRow) * this.boxRows;
            const bc = (b % boxesPerRow) * this.boxCols;
            for (let r = br; r < br + this.boxRows; r++) {
                for (let c = bc; c < bc + this.boxCols; c++) {
                    vertices.push(this.coordsToIndex(r, c));
                }
            }
            this.cliques.push({ name: `Khối ${b + 1}`, type: "box", id: b, vertices });
        }

        if (this.isDiagonal) {
            const d1 = [], d2 = [];
            for (let i = 0; i < N; i++) {
                d1.push(this.coordsToIndex(i, i));
                d2.push(this.coordsToIndex(i, N - 1 - i));
            }
            this.cliques.push({ name: "Đường chéo chính (\\)", type: "diag", id: 0, vertices: d1 });
            this.cliques.push({ name: "Đường chéo phụ (/)", type: "diag", id: 1, vertices: d2 });
        }
    }

    getDegree(v) {
        return this.adjacencyList[v].length;
    }

    popcount(mask) {
        let count = 0;
        let m = mask;
        while (m > 0) {
            m &= (m - 1);
            count++;
        }
        return count;
    }

    getUsedColorMask(v, boardColors) {
        let mask = 0;
        const nbrs = this.adjacencyList[v];
        for (let i = 0; i < nbrs.length; i++) {
            const c = boardColors[nbrs[i]];
            if (c > 0) mask |= (1 << c);
        }
        return mask;
    }

    getSaturationDegree(v, boardColors) {
        return this.popcount(this.getUsedColorMask(v, boardColors));
    }

    getAvailableMask(v, boardColors) {
        return this.fullMask & (~this.getUsedColorMask(v, boardColors));
    }

    getAvailableColors(v, boardColors) {
        const mask = this.getAvailableMask(v, boardColors);
        const res = [];
        for (let c = 1; c <= this.size; c++) {
            if ((mask & (1 << c)) !== 0) res.push(c);
        }
        return res;
    }

    getMRV(v, boardColors) {
        return this.popcount(this.getAvailableMask(v, boardColors));
    }

    validatePrecoloring(boardColors) {
        const conflicts = [];
        for (let u = 0; u < this.numVertices; u++) {
            const cu = boardColors[u];
            if (cu === 0) continue;
            const nbrs = this.adjacencyList[u];
            for (let i = 0; i < nbrs.length; i++) {
                const v = nbrs[i];
                if (u < v && boardColors[v] === cu) {
                    conflicts.push({ u, v, color: cu, type: this.edgeTypes[u][v] });
                }
            }
        }
        return conflicts;
    }
}

/* =========================================================================
 * 3 THUẬT TOÁN TÔ MÀU ĐỒ THỊ (HỖ TRỢ CẢ CHẠY TỨC THỜI & TRACE TỪNG BƯỚC)
 * ========================================================================= */

function solveWelshPowell(graph, boardColors, recordTrace = false) {
    const t0 = performance.now();
    const colors = [...boardColors];
    const trace = [];
    let steps = 0;
    let deadlocked = false;
    let deadlockVertex = -1;

    const uncolored = [];
    for (let v = 0; v < graph.numVertices; v++) {
        if (colors[v] === 0) uncolored.push(v);
    }

    // Sắp xếp theo bậc giảm dần, phá hòa theo số lân cận tiền tô màu giảm dần rồi chỉ số
    uncolored.sort((a, b) => {
        const degDiff = graph.getDegree(b) - graph.getDegree(a);
        if (degDiff !== 0) return degDiff;
        const preA = graph.adjacencyList[a].filter(u => boardColors[u] > 0).length;
        const preB = graph.adjacencyList[b].filter(u => boardColors[u] > 0).length;
        if (preB !== preA) return preB - preA;
        return a - b;
    });

    for (const v of uncolored) {
        steps++;
        const avail = graph.getAvailableColors(v, colors);
        const [r, c] = graph.indexToCoords(v);
        if (avail.length === 0) {
            deadlocked = true;
            deadlockVertex = v;
            if (recordTrace) {
                trace.push({
                    state: "backtracked",
                    vertex: v,
                    color: 0,
                    snapshot: [...colors],
                    msg: `[Welsh-Powell] BẾ TẮC tại ô (H${r + 1}, C${c + 1}): hết màu hợp lệ và không thể quay lui!`
                });
            }
            break;
        }
        colors[v] = avail[0];
        if (recordTrace) {
            trace.push({
                state: "assigned",
                vertex: v,
                color: avail[0],
                snapshot: [...colors],
                msg: `[Welsh-Powell] Gán tham lam màu ${avail[0]} vào ô (H${r + 1}, C${c + 1}).`
            });
        }
    }

    const timeMs = performance.now() - t0;
    const success = !deadlocked && colors.every(c => c > 0);
    return {
        algorithm: "Welsh-Powell (Tham lam tĩnh)",
        success,
        deadlocked,
        deadlockVertex,
        steps,
        backtracks: 0,
        timeMs,
        solution: success ? colors : colors,
        finalBoard: colors,
        trace
    };
}

function solveDSATURPure(graph, boardColors, recordTrace = false) {
    const t0 = performance.now();
    const colors = [...boardColors];
    const trace = [];
    let steps = 0;
    let deadlocked = false;
    let deadlockVertex = -1;

    while (true) {
        let bestV = -1;
        let maxSat = -1;
        let maxUncoloredNbrs = -1;
        let minMRV = graph.size + 1;
        let bestAvail = [];

        for (let v = 0; v < graph.numVertices; v++) {
            if (colors[v] === 0) {
                const sat = graph.getSaturationDegree(v, colors);
                const avail = graph.getAvailableColors(v, colors);
                const mrv = avail.length;
                let uncoloredNbrs = 0;
                for (const nbr of graph.adjacencyList[v]) {
                    if (colors[nbr] === 0) uncoloredNbrs++;
                }

                let better = false;
                if (sat > maxSat) better = true;
                else if (sat === maxSat) {
                    if (uncoloredNbrs > maxUncoloredNbrs) better = true;
                    else if (uncoloredNbrs === maxUncoloredNbrs) {
                        if (mrv < minMRV) better = true;
                        else if (mrv === minMRV && (bestV === -1 || v < bestV)) better = true;
                    }
                }

                if (better) {
                    maxSat = sat;
                    maxUncoloredNbrs = uncoloredNbrs;
                    minMRV = mrv;
                    bestV = v;
                    bestAvail = avail;
                }
            }
        }

        if (bestV === -1) break;
        steps++;
        const [r, c] = graph.indexToCoords(bestV);

        if (bestAvail.length === 0) {
            deadlocked = true;
            deadlockVertex = bestV;
            if (recordTrace) {
                trace.push({
                    state: "backtracked",
                    vertex: bestV,
                    color: 0,
                    snapshot: [...colors],
                    msg: `[DSATUR] BẾ TẮC tại ô (H${r + 1}, C${c + 1}) (sat=${maxSat}): không còn màu khả dĩ!`
                });
            }
            break;
        }

        colors[bestV] = bestAvail[0];
        if (recordTrace) {
            trace.push({
                state: "assigned",
                vertex: bestV,
                color: bestAvail[0],
                snapshot: [...colors],
                msg: `[DSATUR] Chọn đỉnh max sat=${maxSat} tại (H${r + 1}, C${c + 1}) ➔ Tô màu ${bestAvail[0]}.`
            });
        }
    }

    const timeMs = performance.now() - t0;
    const success = !deadlocked && colors.every(c => c > 0);
    return {
        algorithm: "DSATUR Thuần Túy (Brélaz, 1979)",
        success,
        deadlocked,
        deadlockVertex,
        steps,
        backtracks: 0,
        timeMs,
        solution: success ? colors : null,
        finalBoard: colors,
        trace
    };
}

function solveBacktrackDSATUR(graph, boardColors, options = {}) {
    const { collectTree = false, recordTrace = false, traceLimit = 1200 } = options;
    const t0 = performance.now();
    const colors = [...boardColors];
    const conflictCount = new Array(graph.numVertices).fill(0);
    const treeNodes = [];
    const trace = [];
    let steps = 0;
    let backtracks = 0;
    let nextNodeId = 1;

    if (graph.validatePrecoloring(colors).length > 0) {
        return {
            algorithm: "DSATUR + Quay Lui & Forward Checking",
            success: false,
            steps: 0,
            backtracks: 0,
            timeMs: performance.now() - t0,
            solution: null,
            conflictCount,
            treeNodes,
            trace
        };
    }

    function backtrack(depth, parentId) {
        let bestV = -1;
        let maxSat = -1;
        let minMRV = graph.size + 1;
        let bestAvail = [];

        for (let v = 0; v < graph.numVertices; v++) {
            if (colors[v] === 0) {
                const sat = graph.getSaturationDegree(v, colors);
                const avail = graph.getAvailableColors(v, colors);
                const mrv = avail.length;
                if (mrv === 0) return false;
                if (sat > maxSat || (sat === maxSat && mrv < minMRV)) {
                    maxSat = sat;
                    minMRV = mrv;
                    bestV = v;
                    bestAvail = avail;
                    if (minMRV === 1) break;
                }
            }
        }

        if (bestV === -1) return true;
        const [r, c] = graph.indexToCoords(bestV);

        for (let i = 0; i < bestAvail.length; i++) {
            const col = bestAvail[i];
            steps++;
            colors[bestV] = col;

            if (recordTrace && trace.length < traceLimit) {
                trace.push({
                    state: "assigned",
                    vertex: bestV,
                    color: col,
                    snapshot: [...colors],
                    msg: `[DSATUR+BT] Thử màu ${col} vào (H${r + 1}, C${c + 1}) [sat=${maxSat}, MRV=${minMRV}].`
                });
            }

            const nodeId = nextNodeId++;
            let nodeInfo = null;
            if (collectTree && treeNodes.length < 240) {
                nodeInfo = {
                    id: nodeId,
                    parentId,
                    depth,
                    vertex: bestV,
                    coords: [r, c],
                    color: col,
                    status: "active",
                    emptyVertex: null,
                    snapshot: [...colors]
                };
                treeNodes.push(nodeInfo);
            }

            // Forward Checking
            let forwardSafe = true;
            let emptyNbr = null;
            const nbrs = graph.adjacencyList[bestV];
            for (let j = 0; j < nbrs.length; j++) {
                const nbr = nbrs[j];
                if (colors[nbr] === 0 && graph.getMRV(nbr, colors) === 0) {
                    forwardSafe = false;
                    emptyNbr = nbr;
                    break;
                }
            }

            if (forwardSafe && backtrack(depth + 1, nodeId)) {
                if (nodeInfo) nodeInfo.status = "success";
                return true;
            }

            // Quay lui
            colors[bestV] = 0;
            backtracks++;
            conflictCount[bestV]++;
            if (nodeInfo) {
                nodeInfo.status = "deadlock";
                nodeInfo.emptyVertex = emptyNbr;
            }
            if (recordTrace && trace.length < traceLimit) {
                trace.push({
                    state: "backtracked",
                    vertex: bestV,
                    color: 0,
                    snapshot: [...colors],
                    msg: `[Quay lui] Hủy màu ${col} tại (H${r + 1}, C${c + 1}) do nhánh con bế tắc.`
                });
            }
        }
        return false;
    }

    const success = backtrack(0, 0);
    const timeMs = performance.now() - t0;
    return {
        algorithm: "DSATUR + Quay Lui & Forward Checking",
        success,
        steps,
        backtracks,
        timeMs,
        solution: success ? colors : null,
        conflictCount,
        treeNodes,
        trace
    };
}

/**
 * Đếm số lời giải hợp lệ và thu thập tối đa 2 lời giải khác nhau để phân tích nhánh rẽ
 */
function countSolutionsDetailed(graph, boardColors, limit = 12) {
    if (graph.validatePrecoloring(boardColors).length > 0) {
        return { count: 0, capped: false, solutions: [] };
    }

    let count = 0;
    const solutions = [];
    const colors = [...boardColors];

    function search() {
        if (count >= limit) return;

        let bestV = -1;
        let minMRV = graph.size + 1;
        let bestAvail = [];

        for (let v = 0; v < graph.numVertices; v++) {
            if (colors[v] === 0) {
                const avail = graph.getAvailableColors(v, colors);
                const mrv = avail.length;
                if (mrv === 0) return;
                if (mrv < minMRV) {
                    minMRV = mrv;
                    bestV = v;
                    bestAvail = avail;
                    if (minMRV === 1) break;
                }
            }
        }

        if (bestV === -1) {
            count++;
            if (solutions.length < 2) {
                solutions.push([...colors]);
            }
            return;
        }

        for (let i = 0; i < bestAvail.length; i++) {
            colors[bestV] = bestAvail[i];
            search();
            colors[bestV] = 0;
            if (count >= limit) return;
        }
    }

    search();
    return {
        count,
        capped: count >= limit,
        solutions
    };
}

function countSolutionsFast(graph, boardColors, limit = 2) {
    return countSolutionsDetailed(graph, boardColors, limit).count;
}

/* =========================================================================
 * BỘ ĐÁNH GIÁ ĐỘ KHÓ & GIA SƯ GỢI Ý SƯ PHẠM ĐỒ THỊ
 * ========================================================================= */
class SmartDifficultyEvaluator {
    static evaluate(graph, boardColors) {
        let satMaxCount = 0;
        let clueCount = 0;
        for (let v = 0; v < graph.numVertices; v++) {
            if (boardColors[v] > 0) {
                clueCount++;
            } else if (graph.getSaturationDegree(v, boardColors) === graph.size - 1) {
                satMaxCount++;
            }
        }

        const dsRes = solveDSATURPure(graph, boardColors, false);
        const uncolored = graph.numVertices - clueCount;
        const straightPct = uncolored > 0 ? Math.min(100, Math.round((dsRes.steps / uncolored) * 100)) : 100;

        const btRes = solveBacktrackDSATUR(graph, boardColors);
        const backtracks = btRes.backtracks;

        let score = 15;
        if (backtracks === 0 && dsRes.success) {
            const densityRatio = clueCount / graph.numVertices;
            score = Math.max(10, Math.min(34, Math.round(52 - densityRatio * 65 - satMaxCount * 1.5)));
        } else if (backtracks <= 18) {
            score = Math.min(55, 35 + Math.round(backtracks * 1.1));
        } else if (backtracks <= 280) {
            score = Math.min(80, 56 + Math.round(backtracks / 12));
        } else {
            score = Math.min(100, 81 + Math.round(backtracks / 90));
        }

        let levelName = "Dễ (Easy)";
        let badgeClass = "badge-easy";
        if (score > 80) {
            levelName = "Chuyên gia (Expert)";
            badgeClass = "badge-expert";
        } else if (score > 55) {
            levelName = "Khó (Hard)";
            badgeClass = "badge-hard";
        } else if (score > 30) {
            levelName = "Trung bình (Medium)";
            badgeClass = "badge-medium";
        }

        return {
            score,
            levelName,
            badgeClass,
            clueCount,
            satMaxCount,
            straightPct,
            backtracks,
            dsaturSolvedAlone: dsRes.success
        };
    }
}

class PedagogicalHintEngine {
    static findHint(graph, colors) {
        // 0. Phát hiện ô rỗng miền giá trị
        for (let v = 0; v < graph.numVertices; v++) {
            if (colors[v] === 0 && graph.getMRV(v, colors) === 0) {
                const [r, c] = graph.indexToCoords(v);
                return {
                    level: 0,
                    actionType: "undo",
                    targetVertex: v,
                    secondaryVertices: graph.adjacencyList[v],
                    targetColor: 0,
                    title: "🛑 Cảnh Báo Bế Tắc: Đỉnh Bị Triệt Tiêu Miền Màu",
                    explanation: `Ô tại Hàng ${r + 1}, Cột ${c + 1} không còn bất kỳ số nào hợp lệ từ 1 đến ${graph.size} vì các ô kề đã dùng hết toàn bộ các số.`,
                    graphTheoryProof: `Miền màu khả dụng C(v) = Ø (MRV = 0). Bạn đã điền nhầm một nước trước đó, hãy nhấn Hoàn tác (Undo).`
                };
            }
        }

        // 1. Naked Single (sat_deg = N - 1)
        for (let v = 0; v < graph.numVertices; v++) {
            if (colors[v] === 0) {
                const avail = graph.getAvailableColors(v, colors);
                if (avail.length === 1) {
                    const [r, c] = graph.indexToCoords(v);
                    return {
                        level: 1,
                        actionType: "fill",
                        targetVertex: v,
                        secondaryVertices: graph.adjacencyList[v].filter(u => colors[u] > 0),
                        targetColor: avail[0],
                        title: `🎯 Naked Single: Ô (Hàng ${r + 1}, Cột ${c + 1}) chỉ còn 1 màu duy nhất`,
                        explanation: `Toàn bộ ${graph.size - 1} số khác đã xuất hiện trên cùng hàng, cột hoặc khối của ô (Hàng ${r + 1}, Cột ${c + 1}). Số duy nhất còn lại là 【 ${avail[0]} 】.`,
                        graphTheoryProof: `Đỉnh v đạt Bậc bão hòa cực đại sat(v) = ${graph.size - 1}, suy ra |C(v)| = 1 (không cần thử - sai).`
                    };
                }
            }
        }

        // 2. Hidden Single trên từng Clique
        for (const clique of graph.cliques) {
            for (let col = 1; col <= graph.size; col++) {
                if (clique.vertices.some(v => colors[v] === col)) continue;
                const cands = clique.vertices.filter(v => colors[v] === 0 && graph.getAvailableColors(v, colors).includes(col));
                if (cands.length === 1) {
                    const targetV = cands[0];
                    const [r, c] = graph.indexToCoords(targetV);
                    return {
                        level: 2,
                        actionType: "fill",
                        targetVertex: targetV,
                        secondaryVertices: clique.vertices.filter(u => u !== targetV),
                        targetColor: col,
                        title: `💡 Hidden Single: Vị trí duy nhất cho số ${col} trong ${clique.name}`,
                        explanation: `Trong ${clique.name}, mọi ô trống khác đều bị chặn mất số ${col}. Chỉ duy nhất ô (Hàng ${r + 1}, Cột ${c + 1}) có thể nhận số 【 ${col} 】.`,
                        graphTheoryProof: `Tính chất Đồ thị con đầy đủ K_${graph.size}: Mỗi Clique bắt buộc chứa đủ ${graph.size} màu phân biệt.`
                    };
                }
            }
        }

        // 3. Đỉnh có Bậc bão hòa cao nhất theo DSATUR kết hợp lời giải đúng để không dẫn người chơi đi sai
        const solved = solveBacktrackDSATUR(graph, colors);
        let bestV = -1;
        let maxSat = -1;
        for (let v = 0; v < graph.numVertices; v++) {
            if (colors[v] === 0) {
                const sat = graph.getSaturationDegree(v, colors);
                if (sat > maxSat) {
                    maxSat = sat;
                    bestV = v;
                }
            }
        }

        if (bestV !== -1) {
            const [r, c] = graph.indexToCoords(bestV);
            const avail = graph.getAvailableColors(bestV, colors);
            const safeColor = (solved.success && solved.solution) ? solved.solution[bestV] : avail[0];
            return {
                level: 3,
                actionType: "fill",
                targetVertex: bestV,
                secondaryVertices: graph.adjacencyList[bestV].filter(u => colors[u] > 0),
                targetColor: safeColor,
                title: `🔬 Chiến lược DSATUR: Ưu tiên đỉnh bão hòa cao nhất (H${r + 1}, C${c + 1})`,
                explanation: `Ô (Hàng ${r + 1}, Cột ${c + 1}) đang chịu nhiều ràng buộc nhất với ${maxSat} màu kề nhau. Tập ứng viên còn lại là {${avail.join(", ")}} — nước đi chính xác là 【 ${safeColor} 】.`,
                graphTheoryProof: `Heuristic DSATUR (Brélaz, 1979): Chọn đỉnh max sat(v) giúp co hẹp tối đa hệ số phân nhánh của cây tìm kiếm.`
            };
        }

        return null;
    }
}

/* =========================================================================
 * BỘ SINH ĐỀ ĐỐI XỨNG TÂM 180° (PUZZLE GENERATOR)
 * ========================================================================= */
function mulberry32(a) {
    return function () {
        let t = (a += 0x6D2B79F5);
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function hashSeedString(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
        h = ((h << 5) - h) + str.charCodeAt(i);
        h |= 0;
    }
    return h;
}

class PuzzleGenerator {
    static generate(graph, level = "medium", seed = null) {
        const targetMap = {
            "9x9": { easy: 38, medium: 32, hard: 27, expert: 23 },
            "9x9_diagonal": { easy: 36, medium: 30, hard: 26, expert: 22 },
            "6x6": { easy: 20, medium: 16, hard: 13, expert: 11 },
            "4x4": { easy: 9, medium: 7, hard: 6, expert: 5 }
        };
        const rng = seed !== null ? mulberry32(hashSeedString(String(seed))) : Math.random;
        const targetClues = targetMap[graph.variant]?.[level] || 32;
        const fullBoard = new Array(graph.numVertices).fill(0);

        function fillRandom(board) {
            let bestV = -1;
            let minMRV = graph.size + 1;
            let bestAvail = [];
            for (let v = 0; v < graph.numVertices; v++) {
                if (board[v] === 0) {
                    const avail = graph.getAvailableColors(v, board);
                    if (avail.length === 0) return false;
                    if (avail.length < minMRV) {
                        minMRV = avail.length;
                        bestV = v;
                        bestAvail = avail;
                        if (minMRV === 1) break;
                    }
                }
            }
            if (bestV === -1) return true;
            bestAvail.sort(() => rng() - 0.5);
            for (const c of bestAvail) {
                board[bestV] = c;
                if (fillRandom(board)) return true;
                board[bestV] = 0;
            }
            return false;
        }

        fillRandom(fullBoard);

        const N = graph.size;
        const pairs = [];
        const seen = new Set();
        for (let r = 0; r < N; r++) {
            for (let c = 0; c < N; c++) {
                const u = graph.coordsToIndex(r, c);
                const v = graph.coordsToIndex(N - 1 - r, N - 1 - c);
                if (!seen.has(u) && !seen.has(v)) {
                    pairs.push([u, v]);
                    seen.add(u);
                    seen.add(v);
                }
            }
        }
        pairs.sort(() => rng() - 0.5);

        const puzzle = [...fullBoard];
        let cluesCount = graph.numVertices;

        for (const [u, v] of pairs) {
            if (cluesCount <= targetClues) break;
            const bu = puzzle[u];
            const bv = puzzle[v];
            puzzle[u] = 0;
            if (u !== v) puzzle[v] = 0;

            if (countSolutionsFast(graph, puzzle, 2) === 1) {
                cluesCount -= (u === v ? 1 : 2);
            } else {
                puzzle[u] = bu;
                if (u !== v) puzzle[v] = bv;
            }
        }

        return { puzzle, cluesCount, fullBoard };
    }
}

/* =========================================================================
 * CỐ VẤN KIỂM TRA TÍNH KHẢ THI & TỐI ƯU HÓA MÀN CHƠI (PUZZLE FEASIBILITY ADVISOR)
 * Phục vụ Mục 3: Tự tạo màn chơi
 * - Kiểm tra hợp lệ & đếm nghiệm
 * - Nếu khả thi (>= 1 nghiệm):
 *   + Đề xuất cụ thể cách GIẢM BỚT SỐ NGHIỆM (khi > 1 nghiệm)
 *   + Đề xuất cụ thể cách LÀM MÀN CHƠI KHÓ HƠN (lược bớt ô dư thừa vẫn giữ khả thi)
 * ========================================================================= */
class PuzzleFeasibilityAdvisor {
    static analyze(graph, boardColors) {
        const cluesCount = boardColors.filter(c => c > 0).length;
        if (cluesCount === 0) {
            return {
                feasible: false,
                reasonCode: "EMPTY",
                title: "Bàn cờ đang trống hoàn toàn",
                message: "Bạn chưa đặt bất kỳ con số cho sẵn nào lên bàn cờ. Hãy điền các chữ số đề bài trước khi kiểm tra!",
                cluesCount: 0,
                conflictsCount: 0,
                solutionsCount: 0
            };
        }

        // Bước 1: Kiểm tra xung đột trực tiếp trên các cạnh đồ thị
        const conflicts = graph.validatePrecoloring(boardColors);
        if (conflicts.length > 0) {
            const first = conflicts[0];
            const [r1, c1] = graph.indexToCoords(first.u);
            const [r2, c2] = graph.indexToCoords(first.v);
            const relText = first.type === "row"
                ? `cùng Hàng ${r1 + 1}`
                : (first.type === "col" ? `cùng Cột ${c1 + 1}` : (first.type === "diag" ? "cùng Đường chéo" : "cùng Khối"));
            return {
                feasible: false,
                reasonCode: "CONFLICT",
                title: "Không khả thi: Vi phạm ràng buộc trùng số!",
                message: `Phát hiện ${conflicts.length} cặp ô xung đột màu trực tiếp. Cụ thể: Ô (Hàng ${r1 + 1}, Cột ${c1 + 1}) và ô (Hàng ${r2 + 1}, Cột ${c2 + 1}) ${relText} đều đang mang số ${first.color}.`,
                cluesCount,
                conflictsCount: conflicts.length,
                conflicts,
                solutionsCount: 0
            };
        }

        // Bước 2: Kiểm tra xem có ô trống nào bị khóa sạch miền màu ngay lập tức không
        for (let v = 0; v < graph.numVertices; v++) {
            if (boardColors[v] === 0 && graph.getMRV(v, boardColors) === 0) {
                const [r, c] = graph.indexToCoords(v);
                return {
                    feasible: false,
                    reasonCode: "DEADLOCK_CELL",
                    title: "Không khả thi: Có ô trống bị khóa hết mọi số hợp lệ (0 nghiệm)",
                    message: `Ô trống tại (Hàng ${r + 1}, Cột ${c + 1}) không thể điền bất kỳ số nào từ 1 đến ${graph.size} do các ô xung quanh đã chiếm đủ ${graph.size} màu khác nhau.`,
                    cluesCount,
                    conflictsCount: 0,
                    deadlockVertex: v,
                    solutionsCount: 0
                };
            }
        }

        // Bước 3: Đếm số lời giải hợp lệ (tối đa đến 12 nghiệm để phân loại nhanh & mượt)
        const solCheck = countSolutionsDetailed(graph, boardColors, 12);
        if (solCheck.count === 0) {
            return {
                feasible: false,
                reasonCode: "UNSOLVABLE",
                title: "Không khả thi: Màn chơi vô nghiệm (0 lời giải)",
                message: "Mặc dù hiện tại chưa có cặp số nào trùng trực tiếp, nhưng khi suy luận sâu bằng thuật toán Backtrack + DSATUR, mọi nhánh đều dẫn tới ngõ cụt (0 lời giải hợp lệ). Hãy xóa bớt hoặc điều chỉnh một vài số đang gây ép buộc mâu thuẫn.",
                cluesCount,
                conflictsCount: 0,
                solutionsCount: 0
            };
        }

        // Bước 4: MÀN CHƠI KHẢ THI (>= 1 lời giải hợp lệ)!
        const diffEval = SmartDifficultyEvaluator.evaluate(graph, boardColors);
        const reduceSolutionsTips = [];
        const SuggestedFixCells = [];
        const harderTips = [];
        const SuggestedRemoveCells = [];

        // 4A. Nếu có NHIỀU HƠN 1 NGHIỆM -> Phân tích 2 lời giải khác nhau để gợi ý khóa nhánh
        if (solCheck.count > 1 && solCheck.solutions.length >= 2) {
            const solA = solCheck.solutions[0];
            const solB = solCheck.solutions[1];
            const diffVertices = [];
            for (let v = 0; v < graph.numVertices; v++) {
                if (boardColors[v] === 0 && solA[v] !== solB[v]) {
                    diffVertices.push(v);
                }
            }

            // Chọn thử tối đa 18 đỉnh khác biệt để đo mức độ thu hẹp nghiệm tốt nhất
            const probeList = diffVertices.slice(0, 18);
            const scoredFixes = [];
            for (const v of probeList) {
                const testBoard = [...boardColors];
                testBoard[v] = solA[v];
                const afterCount = countSolutionsFast(graph, testBoard, 8);
                scoredFixes.push({
                    vertex: v,
                    coords: graph.indexToCoords(v),
                    colorA: solA[v],
                    colorB: solB[v],
                    afterCount,
                    afterCapped: afterCount >= 8
                });
                if (afterCount === 1 && scoredFixes.length >= 2) break;
            }

            scoredFixes.sort((a, b) => a.afterCount - b.afterCount);
            const topFixes = scoredFixes.slice(0, 2);
            topFixes.forEach(fix => {
                SuggestedFixCells.push(fix);
                const [r, c] = fix.coords;
                const remainLabel = fix.afterCount === 1
                    ? "đưa màn chơi về đúng 1 nghiệm duy nhất!"
                    : `giúp thu hẹp đáng kể số nhánh nghiệm (còn ${fix.afterCapped ? "≥8" : fix.afterCount} nghiệm).`;
                reduceSolutionsTips.push(
                    `Tại ô <b>(Hàng ${r + 1}, Cột ${c + 1})</b> đang tồn tại nhánh rẽ nhận được cả số <b>${fix.colorA}</b> lẫn số <b>${fix.colorB}</b>. Gợi ý: Đặt cố định số <b>${fix.colorA}</b> vào ô (H${r + 1}, C${c + 1}) sẽ ${remainLabel}`
                );
            });

            if (graph.variant === "9x9" && cluesCount < 17) {
                reduceSolutionsTips.push(
                    `<b>Định lý toán học 17 số (Gordon Royle):</b> Bàn cờ 9×9 hiện mới có <b>${cluesCount} số</b> cho sẵn. Mọi bàn cờ 9×9 chuẩn có ít hơn 17 số đều chắc chắn có nhiều nghiệm — bạn nên bổ sung thêm ít nhất <b>${17 - cluesCount} số</b> ở các khối/hàng đang trống trải.`
                );
            }
        }

        // 4B. Đề xuất cách LÀM MÀN CHƠI TRỞ NÊN KHÓ HƠN
        const filledVertices = [];
        for (let v = 0; v < graph.numVertices; v++) {
            if (boardColors[v] > 0) filledVertices.push(v);
        }

        // Quét các ô đang có số để xem bỏ đi có giữ nguyên tính khả thi (ưu tiên giữ đúng 1 nghiệm duy nhất) mà làm tăng độ khó không
        const candidateRemovals = [];
        const checkLimit = Math.min(filledVertices.length, 32);
        for (let i = 0; i < checkLimit; i++) {
            const v = filledVertices[i];
            const backup = boardColors[v];
            const testBoard = [...boardColors];
            testBoard[v] = 0;

            const targetMaxCheck = solCheck.count === 1 ? 2 : 4;
            const newSolCount = countSolutionsFast(graph, testBoard, targetMaxCheck);

            // Nếu màn gốc đã 1 nghiệm thì chỉ gợi ý xóa những ô mà sau khi xóa VẪN giữ đúng 1 nghiệm duy nhất!
            // Nếu màn gốc đang đa nghiệm thì gợi ý cách xóa sau khi đã khóa nghiệm, hoặc các ô tạo quá nhiều Naked Single.
            if (solCheck.count === 1 && newSolCount === 1) {
                const newEval = SmartDifficultyEvaluator.evaluate(graph, testBoard);
                const gain = (newEval.score - diffEval.score) * 3 + (diffEval.satMaxCount - newEval.satMaxCount) * 2 + (newEval.backtracks - diffEval.backtracks);
                candidateRemovals.push({
                    vertex: v,
                    coords: graph.indexToCoords(v),
                    removedColor: backup,
                    newScore: newEval.score,
                    newLevel: newEval.levelName,
                    newSatMax: newEval.satMaxCount,
                    gain
                });
            }
        }

        candidateRemovals.sort((a, b) => b.gain - a.gain);
        const topRemovals = candidateRemovals.slice(0, 2);
        topRemovals.forEach(rem => {
            SuggestedRemoveCells.push(rem);
            const [r, c] = rem.coords;
            harderTips.push(
                `Thử <b>lược bỏ số ${rem.removedColor} tại ô (Hàng ${r + 1}, Cột ${c + 1})</b>: Màn chơi vẫn bảo toàn <b>1 nghiệm duy nhất</b> nhưng giảm bớt gợi ý lộ liễu (điểm độ khó mới: <b>${rem.newScore}/100 - ${rem.newLevel}</b>).`
            );
        });

        if (diffEval.satMaxCount > 2) {
            harderTips.push(
                `Hiện có tới <b>${diffEval.satMaxCount} ô trống đạt bậc bão hòa cực đại (sat = ${graph.size - 1})</b> cho phép người chơi điền ngay lập tức (Naked Single). Giảm bớt 1–2 số ở các hàng/cột giao nhau dày đặc sẽ buộc người chơi phải dùng kỹ thuật loại trừ sâu (Hidden Single / Naked Pair).`
            );
        }

        if (diffEval.dsaturSolvedAlone && diffEval.score < 55) {
            harderTips.push(
                `Thuật toán tham lam DSATUR hiện giải thẳng 100% bàn cờ này mà không cần quay lui (${diffEval.backtracks} lần quay lui). Để tạo đề cấp <b>Khó / Chuyên gia</b>, hãy giữ tổng số gợi ý trong khoảng <b>${graph.variant === "9x9" ? "21 – 27 số" : "ít số hơn"}</b> và phân bố đối xứng tâm 180° để tạo các mắt xích ràng buộc chéo.`
            );
        } else if (harderTips.length === 0) {
            harderTips.push(
                `Màn chơi này đã đạt độ thử thách rất cao (cần ${diffEval.backtracks} nhánh quay lui trên cây tìm kiếm DSATUR, điểm độ khó ${diffEval.score}/100)!`
            );
        }

        return {
            feasible: true,
            reasonCode: solCheck.count === 1 ? "UNIQUE_SOLUTION" : "MULTIPLE_SOLUTIONS",
            title: solCheck.count === 1
                ? "Màn chơi Khả thi Chuẩn mực (Đúng 1 lời giải duy nhất!)"
                : `Màn chơi Khả thi (${solCheck.capped ? "≥ " + solCheck.count : solCheck.count} lời giải hợp lệ)`,
            cluesCount,
            conflictsCount: 0,
            solutionsCount: solCheck.count,
            solutionsCapped: solCheck.capped,
            difficulty: diffEval,
            reduceSolutionsTips,
            suggestedFixes: SuggestedFixCells,
            harderTips,
            suggestedRemovals: SuggestedRemoveCells,
            sampleSolution: solCheck.solutions[0] || null
        };
    }
}
