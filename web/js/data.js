/**
 * =========================================================================
 * DỮ LIỆU ĐỀ BÀI CHUẨN & HỆ THỐNG LƯU TRỮ ĐA NGƯỜI DÙNG (CLIENT-SIDE VAULT)
 * Tương thích hoàn toàn với GitHub Pages (*.github.io) trên cả PC & Mobile
 * =========================================================================
 */

const CURATED_PUZZLES = {
    easy: [
        { id: "EASY_01", clues: 36, string: "000078910600190300008002560850701020400050700700024000061007204280000600345000170" },
        { id: "EASY_02", clues: 36, string: "000070012670100308000002500809061023026850000003000000900007080087009605045086179" },
        { id: "EASY_03", clues: 36, string: "004600002072105040090040560059700403406800091010900000960500080207009030040080109" },
        { id: "EASY_04", clues: 36, string: "504600902070090000000342007009061403400000790013000850960000280007409030300286100" },
        { id: "EASY_05", clues: 36, string: "530600000672100008090002000850061020026850091700000006060507280080400030340086009" },
        { id: "EASY_06", clues: 36, string: "504070900072190340000300060850060000420053001013024800061530004087409000000080070" },
        { id: "EASY_07", clues: 36, string: "530000000602000308008042500009760000000803701700904850900000204207019000345086079" },
        { id: "EASY_08", clues: 36, string: "004008010072100348198002000859060003426050001000024050060500004200010000305080079" },
        { id: "EASY_09", clues: 36, string: "034078910670100048100340567009701400006050000000900806060000000207000005045280079" },
        { id: "EASY_10", clues: 36, string: "004678910002195000000340500800761403420800000010020006000000080080419630005280100" }
    ],
    medium: [
        { id: "MEDIUM_01", clues: 32, string: "004678900002190340090002000859760400006000001003900000060000004007009635045080000" },
        { id: "MEDIUM_02", clues: 32, string: "004000002070000340100340500850761000406050090703004006900500004087000030300000179" },
        { id: "MEDIUM_03", clues: 32, string: "004078010000090048098302060000061003400000790010000850061030200007410600000200109" },
        { id: "MEDIUM_04", clues: 32, string: "004670000670100300090002000059700003020000701003000856900530204000019630000280009" },
        { id: "MEDIUM_05", clues: 32, string: "004078912602000308008340000050761003020050001710900800060007200007009005040000000" },
        { id: "MEDIUM_06", clues: 32, string: "500670900072095308100300060800001400400853700013004006900500000000010000300086070" },
        { id: "MEDIUM_07", clues: 32, string: "500008000602095300008040060050760403006800001000900850001030004087009000040286070" },
        { id: "MEDIUM_08", clues: 32, string: "000008900072100008090040060000760003020050090010000850960030004200400635045280009" },
        { id: "MEDIUM_09", clues: 32, string: "534670010000090040008300060009060420000053790010920850001007280000400630300000000" },
        { id: "MEDIUM_10", clues: 32, string: "000008000000105340008040067059700400020050701703020800061030280000400005045006070" }
    ],
    hard: [
        { id: "HARD_01", clues: 26, string: "004678000002000308090302500800000000006803000700900056900007000000409000005080100" },
        { id: "HARD_02", clues: 26, string: "004600002072100308100040000800060003006800000703000050001030080007409000000000109" },
        { id: "HARD_03", clues: 26, string: "004670012002000040190300500850700000020803700000020000901000000080009005000006070" },
        { id: "HARD_04", clues: 26, string: "534070000602000008008300000000700000420053090003924000060000200000010005005086000" },
        { id: "HARD_05", clues: 26, string: "004600000000090300108002007859001000000050000003024806000007084200000000300200109" },
        { id: "HARD_06", clues: 26, string: "034000900672005048000002000000060003420800000000904000001007000007410600300080100" },
        { id: "HARD_07", clues: 26, string: "534600000000000000090042007050760000000050001003000850061000084007019030000200070" },
        { id: "HARD_08", clues: 26, string: "530070002600000008100340000000060400000000791710000056060507000007009000040086000" },
        { id: "HARD_09", clues: 26, string: "000600900070000308108040000809000000400053000010024800900007200000400630045000070" },
        { id: "HARD_10", clues: 26, string: "030608000000105008000040000000001000420850700013024050900500004200000030000006170" }
    ],
    expert: [
        { id: "EXPERT_01", clues: 17, string: "000000010400000000020000000000050407008000300001090000300400200050100000000806000" },
        { id: "EXPERT_02", clues: 17, string: "400000805030000000000700000020000060000080400000010000000603070500200000104000000" },
        { id: "EXPERT_03", clues: 21, string: "800000000003600000070090200050007000000045700000100030001000068008500010090000400" },
        { id: "EXPERT_04", clues: 21, string: "100000002090400050006000700050903000000070000000850040700000600030009080002000001" },
        { id: "EXPERT_05", clues: 21, string: "000000012000000003002300400001800005060070800000009000008500000900040500470006000" },
        { id: "EXPERT_06", clues: 23, string: "100007090030020008009600500005300900010080002600004000300000010040000007007000300" },
        { id: "EXPERT_07", clues: 24, string: "004600002002000300008300000050001000000000790710004800060537004200010005000000009" },
        { id: "EXPERT_08", clues: 24, string: "004070910000005000090002000059000003020800001010000850000500084007019630000000000" },
        { id: "EXPERT_09", clues: 24, string: "030000910002005000100040007000760403020800090000900050060500280000000030305000000" },
        { id: "EXPERT_10", clues: 25, string: "030670902070005008000300000009061400000050000700004050901000000200410000005200009" }
    ]
};

const STARTER_SAMPLE_PUZZLES = {
    easy: "530070000600195000098000060800060003400803001700020006060000280000419005000080079",
    hard: "005300000800000020070010500400005300010070006003200080060500009004000030000009700"
};

/**
 * Hệ thống Quản lý Hồ sơ Người dùng & Kho Lưu Trữ Màn Chơi Cá Nhân
 * Lưu trữ độc lập trên từng trình duyệt/thiết bị (hoạt động trên GitHub Pages & Local)
 */
class UserVaultManager {
    static PROFILES_KEY = "sudoku_graph_profiles_v2";
    static ACTIVE_PROFILE_KEY = "sudoku_graph_active_profile_v2";
    static LEGACY_BOARDS_KEY = "sudoku_saved_custom_boards_v1";

    static getProfiles() {
        try {
            const raw = localStorage.getItem(this.PROFILES_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length > 0) return parsed;
            }
        } catch (e) {}

        const defaultProfiles = [
            { id: "user_default", name: "Người chơi 1", createdAt: new Date().toISOString() }
        ];
        this.saveProfiles(defaultProfiles);
        return defaultProfiles;
    }

    static saveProfiles(profiles) {
        try {
            localStorage.setItem(this.PROFILES_KEY, JSON.stringify(profiles));
        } catch (e) {}
    }

    static getActiveProfile() {
        const profiles = this.getProfiles();
        let activeId = null;
        try {
            activeId = localStorage.getItem(this.ACTIVE_PROFILE_KEY);
        } catch (e) {}
        const found = profiles.find(p => p.id === activeId) || profiles[0];
        try {
            localStorage.setItem(this.ACTIVE_PROFILE_KEY, found.id);
        } catch (e) {}
        return found;
    }

    static setActiveProfile(profileId) {
        const profiles = this.getProfiles();
        const found = profiles.find(p => p.id === profileId);
        if (!found) return null;
        try {
            localStorage.setItem(this.ACTIVE_PROFILE_KEY, found.id);
        } catch (e) {}
        return found;
    }

    static addProfile(name) {
        const cleanName = String(name || "").trim();
        if (!cleanName) return null;
        const profiles = this.getProfiles();
        const newProfile = {
            id: "user_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
            name: cleanName,
            createdAt: new Date().toISOString()
        };
        profiles.push(newProfile);
        this.saveProfiles(profiles);
        this.setActiveProfile(newProfile.id);
        return newProfile;
    }

    static deleteProfile(profileId) {
        const profiles = this.getProfiles();
        if (profiles.length <= 1) return false;
        const next = profiles.filter(p => p.id !== profileId);
        this.saveProfiles(next);
        try {
            localStorage.removeItem(this._vaultKey(profileId));
            localStorage.removeItem(this._gameStateKey(profileId));
        } catch (e) {}
        if (this.getActiveProfile().id === profileId) {
            this.setActiveProfile(next[0].id);
        }
        return true;
    }

    static _vaultKey(profileId) {
        return `sudoku_user_vault_v2_${profileId}`;
    }

    static _gameStateKey(profileId) {
        return `sudoku_user_gamestate_v2_${profileId}`;
    }

    static getSavedPuzzles(profileId = null) {
        const pid = profileId || this.getActiveProfile().id;
        const key = this._vaultKey(pid);
        try {
            const raw = localStorage.getItem(key);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed;
            }
            // Nếu là user_default, kiểm tra dữ liệu phiên bản cũ để không mất bài đã lưu trước đó
            if (pid === "user_default") {
                const legacyRaw = localStorage.getItem(this.LEGACY_BOARDS_KEY);
                if (legacyRaw) {
                    const legacyList = JSON.parse(legacyRaw);
                    if (Array.isArray(legacyList)) {
                        const validLegacy = legacyList.filter(item => item && item.string && item.solutionsCount >= 1);
                        localStorage.setItem(key, JSON.stringify(validLegacy));
                        return validLegacy;
                    }
                }
            }
        } catch (e) {}
        return [];
    }

    static _writeSavedPuzzles(list, profileId = null) {
        const pid = profileId || this.getActiveProfile().id;
        try {
            localStorage.setItem(this._vaultKey(pid), JSON.stringify(list));
            return true;
        } catch (e) {
            console.error("Không thể lưu vào LocalStorage:", e);
            return false;
        }
    }

    /**
     * CHỈ LƯU KHI MÀN CHƠI KHẢ THI (feasible === true, conflictsCount === 0, solutionsCount >= 1)
     * VÀ USER ĐÃ CHỦ ĐỘNG XÁC NHẬN LƯU!
     */
    static saveVerifiedPuzzle(record, editId = null) {
        if (!record || !record.feasible || record.conflictsCount > 0 || record.solutionsCount < 1) {
            throw new Error("Chỉ cho phép lưu màn chơi khi đã kiểm tra đạt điều kiện khả thi (>= 1 lời giải hợp lệ, không xung đột).");
        }

        const profile = this.getActiveProfile();
        const list = this.getSavedPuzzles(profile.id);
        const now = new Date().toISOString();

        if (editId) {
            const idx = list.findIndex(b => b.id === editId);
            if (idx !== -1) {
                list[idx] = {
                    ...list[idx],
                    name: record.name,
                    variant: record.variant,
                    size: record.size,
                    string: record.string,
                    cluesCount: record.cluesCount,
                    solutionsCount: record.solutionsCount,
                    solutionsCapped: !!record.solutionsCapped,
                    difficultyName: record.difficultyName,
                    difficultyScore: record.difficultyScore,
                    updatedAt: now
                };
                this._writeSavedPuzzles(list, profile.id);
                return list[idx];
            }
        }

        const newItem = {
            id: "custom_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
            ownerId: profile.id,
            ownerName: profile.name,
            name: record.name,
            variant: record.variant || "9x9",
            size: record.size || 9,
            string: record.string,
            cluesCount: record.cluesCount,
            solutionsCount: record.solutionsCount,
            solutionsCapped: !!record.solutionsCapped,
            difficultyName: record.difficultyName || "Tự tạo",
            difficultyScore: record.difficultyScore || 50,
            createdAt: now,
            updatedAt: now
        };

        list.unshift(newItem);
        this._writeSavedPuzzles(list, profile.id);
        return newItem;
    }

    static deleteSavedPuzzle(puzzleId) {
        const profile = this.getActiveProfile();
        const list = this.getSavedPuzzles(profile.id);
        const filtered = list.filter(b => b.id !== puzzleId);
        this._writeSavedPuzzles(filtered, profile.id);
        return filtered;
    }

    static saveActiveGameState(stateObj) {
        const profile = this.getActiveProfile();
        try {
            localStorage.setItem(this._gameStateKey(profile.id), JSON.stringify(stateObj));
        } catch (e) {}
    }

    static loadActiveGameState() {
        const profile = this.getActiveProfile();
        try {
            const raw = localStorage.getItem(this._gameStateKey(profile.id));
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    static buildShareUrl(puzzleItem) {
        const payload = {
            n: puzzleItem.name,
            v: puzzleItem.variant || "9x9",
            s: puzzleItem.string
        };
        const encoded = encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(payload)))));
        const base = window.location.href.split("?")[0].split("#")[0];
        return `${base}?shared=${encoded}`;
    }

    static parseSharedUrl() {
        try {
            const params = new URLSearchParams(window.location.search);
            const shared = params.get("shared");
            if (!shared) return null;
            const jsonStr = decodeURIComponent(escape(atob(decodeURIComponent(shared))));
            const parsed = JSON.parse(jsonStr);
            if (parsed && typeof parsed.s === "string") {
                return {
                    name: parsed.n || "Màn chơi được chia sẻ",
                    variant: parsed.v || "9x9",
                    string: parsed.s
                };
            }
        } catch (e) {
            console.warn("Không đọc được tham số chia sẻ URL:", e);
        }
        return null;
    }
}
