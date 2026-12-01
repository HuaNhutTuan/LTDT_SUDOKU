# ĐỒ ÁN MÔN HỌC: LÝ THUYẾT ĐỒ THỊ VÀ ỨNG DỤNG – HCMUE

## ĐỀ TÀI: GIẢI TRÒ CHƠI SUDOKU BẰNG THUẬT TOÁN TÔ MÀU ĐỒ THỊ

- **Trường:** Đại học Sư phạm TP. Hồ Chí Minh (HCMUE) – Khoa Công nghệ Thông tin
- **Học phần:** `2511COMP170105` – Lý thuyết đồ thị và Ứng dụng
- **Giảng viên hướng dẫn:** TS. Nguyễn Viết Hưng
- **Kho mã nguồn (GitHub):** https://github.com/HuaNhutTuan/LTDT_SUDOKU
- **Video thuyết trình & Demo:** https://www.youtube.com/watch?v=9jLGq7sA0bo
- **Tài liệu hướng dẫn sử dụng:** [Document/Huong_Dan_Su_Dung_GUI.md](Document/Huong_Dan_Su_Dung_GUI.md)

---

## 1. THÀNH VIÊN NHÓM VÀ PHÂN CÔNG NHIỆM VỤ

| STT | Họ và tên | MSSV | Vai trò & Nhiệm vụ mã nguồn (`Source/` & `Release/`) | Nội dung Báo cáo & Tài liệu (`Document/`) |
|:---:|:---|:---:|:---|:---|
| **1** | **Hứa Nhựt Tuấn** *(Nhóm trưởng)* | `51.01.104.114` | Xây dựng lõi đồ thị `SudokuGraph`, `IOHandler`, Game Validator, Solvability Checker, Hint Engine, quản lý Git/GitHub | Phần Mở đầu, toàn bộ Chương 2, tổng hợp và chuẩn hóa báo cáo Word HCMUE |
| **2** | **Lê Văn Gia Bảo** | `51.01.104.007` | Cài đặt thuật toán `WelshPowellSolver` & `DSATURSolver`, tính và cập nhật bậc bão hòa động | Chương 1 (Mục 1.1, 1.2, 1.3.1, 1.3.2): Cơ sở lý thuyết & giải thuật tô màu |
| **3** | **Kiều Gia Bảo** | `51.01.104.128` | Cài đặt `BacktrackDSATURSolver` (kết hợp Forward Checking), bộ sinh đề đối xứng tâm `PuzzleGenerator` 4 cấp độ | Chương 1 (Mục 1.3.3) và Chương 3 (Mục 3.2, 3.3) |
| **4** | **Huỳnh Phú Vinh** | `51.01.104.120` | Xây dựng giao diện đồ họa Desktop (`SudokuGUI`): bàn cờ 9×9, highlight 20 đỉnh kề, Step-by-step DSATUR, kho đề & lưu bàn cờ | Chương 3 (Mục 3.1, 3.4), biên soạn Hướng dẫn sử dụng GUI |
| **5** | **Nguyễn Đăng Khoa** | `51.01.104.045` | Xây dựng bộ 40 đề Benchmark, module đo hiệu năng (`BenchmarkEngine`), đóng gói `Release/` | Toàn bộ Chương 4 (Thực nghiệm & Đánh giá), Chương 5, thiết kế Slide & dựng Video demo |

---

## 2. GIỚI THIỆU ĐỀ TÀI & MÔ HÌNH TOÁN HỌC

Đồ án mô hình hóa trò chơi Sudoku $9 \times 9$ thành bài toán **Tô màu đồ thị (Graph Coloring Problem)** và **Mở rộng tiền tô màu (Pre-coloring Extension)**:

- **Tập đỉnh $V$ ($|V| = 81$):** Ánh xạ 1-1 mỗi ô $(r, c)$ trên bàn cờ qua chỉ số đỉnh:
  $$v = 9r + c \quad (r, c \in \{0, 1, \dots, 8\})$$
- **Tập cạnh $E$ ($|E| = 810$):** Hai đỉnh phân biệt có cạnh vô hướng nối với nhau nếu cùng hàng, cùng cột hoặc cùng khối con $3 \times 3$.
- **Tính chất chính quy bậc 20 (20-regular graph):** Mọi đỉnh $v \in V$ có đúng $\deg(v) = 20$ đỉnh kề:
  $$\deg(v) = 8 \text{ (cùng hàng)} + 8 \text{ (cùng cột)} + 4 \text{ (cùng khối } 3 \times 3 \text{)} = 20, \quad |E| = \frac{81 \times 20}{2} = 810$$
- **Sắc số $\chi(G) = 9$:** Mỗi hàng, cột và khối $3 \times 3$ là một đồ thị con đầy đủ $K_9$ (27 cliques $K_9$), tương ứng với 9 màu $\{1, 2, \dots, 9\}$.

### Các thuật toán và tính năng chính đã cài đặt
1. **3 Giải thuật tô màu đồ thị:**
   - **Welsh-Powell:** Tham lam tĩnh theo bậc, minh họa hiện tượng bế tắc cục bộ (Deadlock) trên đồ thị chính quy tiền tô màu.
   - **DSATUR Pure (Brélaz, 1979):** Tham lam động theo bậc bão hòa (Saturation Degree), giải thành công 100% đề Dễ không cần quay lui.
   - **Backtrack + Forward Checking + DSATUR/MRV:** Tìm kiếm quay lui thông minh kết hợp cắt tỉa miền giá trị, đạt **100% tỷ lệ giải thành công** trên cả 4 cấp độ (Dễ, Trung bình, Khó, Chuyên gia 17 clues).
2. **Sản phẩm phần mềm hoàn chỉnh (Desktop GUI & Web Demo):**
   - **Trực quan hóa đồ thị:** Chọn một ô bất kỳ để làm nổi bật đúng **20 đỉnh kề**, xem $\deg(v)$, bậc bão hòa DSATUR và miền màu khả dụng (MRV).
   - **Game Generator:** Sinh đề tự động 4 cấp độ đối xứng tâm, đảm bảo duy nhất 1 nghiệm.
   - **Game Validator:** Kiểm tra xung đột màu theo thời gian thực trên 20 đỉnh kề.
   - **Solvability Checker:** Kiểm tra và đếm số nghiệm khả dĩ (`0`, `1`, hoặc `> 1` nghiệm).
   - **Hint Engine:** Gợi ý nước đi tối ưu kèm giải thích logic đồ thị (Naked Single / DSATUR).
   - **Kho 40 bản đồ chuẩn & Tự tạo đề:** Nạp nhanh 40 bản đồ mẫu hoặc tự nhập, khóa đề và lưu lại bản đồ cá nhân.

---

## 3. CẤU TRÚC THƯ MỤC NỘP ĐỒ ÁN

Dự án được tổ chức theo đúng quy chuẩn 3 thư mục nộp đồ án của Khoa CNTT – HCMUE:

```text
LTDT_SUDOKU/
├── Document/                                   # THƯ MỤC 1: TÀI LIỆU BÁO CÁO, SLIDE, HƯỚNG DẪN & VIDEO
│   ├── Bao_Cao_Tieu_Luan_Sudoku_To_Mau_Do_Thi_Theo_Mau_Chuan.docx  # Báo cáo tiểu luận Word chính thức
│   ├── Bao_Cao_Tieu_Luan_Chinh_Thuc.md         # Bản tóm tắt nội dung báo cáo dạng Markdown
│   ├── DoAn_Sudoku_ToMauDoThi_TongHop_5ThanhVien.pptx              # Slide thuyết trình (29 slides)
│   ├── KichBan_ThuyetTrinh_TongHop_5ThanhVien.docx                 # Kịch bản thuyết trình chi tiết 5 thành viên
│   ├── Huong_Dan_Su_Dung_GUI.md                # Tài liệu hướng dẫn cài đặt & sử dụng phần mềm
│   └── Video_Thuyet_Trinh.md                   # Liên kết & mô tả Video thuyết trình nhóm
│
├── Source/                                     # THƯ MỤC 2: TOÀN BỘ MÃ NGUỒN CHƯƠNG TRÌNH
│   ├── main.py                                 # Chương trình Console minh họa lõi đồ thị & 3 giải thuật
│   ├── benchmark_runner.py                     # Chương trình chạy đối sánh Benchmark 40 đề
│   ├── core/                                   # Lõi đồ thị và dịch vụ
│   │   ├── graph.py                            # Lớp Graph vô hướng tổng quát
│   │   ├── sudoku_graph.py                     # Lớp SudokuGraph (81 đỉnh, 810 cạnh, DSATUR, Validator, Hint, Solvability)
│   │   ├── puzzle_generator.py                 # Bộ sinh đề đối xứng tâm 4 cấp độ có nghiệm duy nhất
│   │   ├── io_handler.py                       # Đọc/ghi đề Sudoku từ ma trận 9x9, chuỗi 81 ký tự, file dataset
│   │   └── benchmark.py                        # Bộ đo hiệu năng thời gian (ms), số gán màu, số quay lui
│   ├── algorithms/                             # Cài đặt 3 thuật toán tô màu đồ thị
│   │   ├── welsh_powell.py                     # Thuật toán Welsh-Powell
│   │   ├── dsatur.py                           # Thuật toán DSATUR thuần túy (hỗ trợ generator từng bước)
│   │   └── backtrack_dsatur.py                 # Thuật toán Backtrack + Forward Checking + DSATUR/MRV
│   ├── gui/                                    # Giao diện đồ họa Desktop (Tkinter)
│   │   └── sudoku_gui.py                       # Lớp SudokuGUI trực quan hóa đồ thị & Step-by-step
│   └── tests/                                  # Bộ kiểm thử tự động (unittest - 31 test cases)
│       ├── test_sudoku_graph.py
│       ├── test_tv2_algorithms.py
│       ├── test_backtrack_dsatur.py
│       ├── test_puzzle_generator.py
│       └── test_benchmark.py
│
├── Release/                                    # THƯ MỤC 3: BẢN ĐÓNG GÓI THỰC THI & DỮ LIỆU MẪU
│   ├── web_demo/
│   │   └── index.html                          # Ứng dụng Web Demo tương tác độc lập (HTML5/CSS3/JS)
│   ├── puzzles/                                # Bộ đề chuẩn 4 cấp độ & dữ liệu JSON
│   │   ├── benchmark_40.txt                    # 40 đề chuẩn (10 Dễ, 10 Trung bình, 10 Khó, 10 Chuyên gia)
│   │   ├── curated_40_puzzles.json             # Kho 40 bản đồ mẫu chuẩn hóa
│   │   ├── saved_custom_puzzles.json           # Lưu trữ bản đồ tự tạo
│   │   ├── easy_10.txt / medium_10.txt / hard_10.txt / expert_10.txt
│   │   └── sample_easy.txt / sample_medium.txt / sample_hard.txt / sample_expert.txt
│   ├── benchmark_results.csv                   # Kết quả chi tiết 120 lượt chạy thực nghiệm
│   ├── benchmark_summary.json                  # Số liệu thống kê tổng hợp
│   ├── run_gui.bat                             # Khởi chạy nhanh Desktop GUI trên Windows
│   ├── run_web_demo.bat                        # Khởi chạy nhanh Web Demo trên trình duyệt
│   ├── run_console.bat                         # Khởi chạy nhanh bản Console minh họa
│   └── run_benchmark.bat                       # Khởi chạy lại toàn bộ Benchmark 40 đề
│
├── run_gui.py                                  # Script khởi chạy Desktop GUI từ thư mục gốc
├── run_web_demo.py                             # Script mở Web Demo từ thư mục gốc
└── README.md                                   # Tài liệu giới thiệu & hướng dẫn tổng quan đồ án
```

> *Ghi chú:* Tệp video thuyết trình gốc (`video_tong_hop_hoan_chinh.mp4`, dung lượng ~506 MB) vượt quá giới hạn 100 MB/tệp của GitHub nên được đính kèm qua liên kết YouTube trong [Document/Video_Thuyet_Trinh.md](Document/Video_Thuyet_Trinh.md) (và lưu trực tiếp trong bản nộp Google Drive nếu cần).

---

## 4. KẾT QUẢ THỰC NGHIỆM BENCHMARK (40 ĐỀ CHUẨN – 120 LƯỢT CHẠY)

Số liệu trích xuất từ [Release/benchmark_summary.json](Release/benchmark_summary.json) và [Release/benchmark_results.csv](Release/benchmark_results.csv):

| Thuật toán | Cấp độ khó | Số đề | Tỷ lệ thành công | Thời gian TB (ms) | Thời gian Max (ms) | Gán màu TB | Quay lui TB |
|:---|:---|:---:|:---:|:---:|:---:|:---:|:---:|
| **Welsh-Powell** | Easy (Dễ) | 10 | 0.0% (0/10) | 0.140 | 0.326 | 7.7 | 0.0 |
| **Welsh-Powell** | Medium (Trung bình) | 10 | 0.0% (0/10) | 0.119 | 0.246 | 12.4 | 0.0 |
| **Welsh-Powell** | Hard (Khó) | 10 | 0.0% (0/10) | 0.134 | 0.190 | 12.8 | 0.0 |
| **Welsh-Powell** | Expert (Chuyên gia) | 10 | 0.0% (0/10) | 0.133 | 0.179 | 18.2 | 0.0 |
| **DSATUR Pure** | Easy (Dễ) | 10 | 100.0% (10/10) | 3.822 | 7.381 | 45.0 | 0.0 |
| **DSATUR Pure** | Medium (Trung bình) | 10 | 50.0% (5/10) | 3.016 | 3.781 | 36.1 | 0.0 |
| **DSATUR Pure** | Hard (Khó) | 10 | 0.0% (0/10) | 2.571 | 4.643 | 18.2 | 0.0 |
| **DSATUR Pure** | Expert (Chuyên gia) | 10 | 10.0% (1/10) | 2.579 | 3.969 | 24.2 | 0.0 |
| **Backtrack + DSATUR** | Easy (Dễ) | 10 | **100.0% (10/10)** | 0.583 | 1.005 | 45.0 | 0.0 |
| **Backtrack + DSATUR** | Medium (Trung bình) | 10 | **100.0% (10/10)** | 1.101 | 2.478 | 62.3 | 13.3 |
| **Backtrack + DSATUR** | Hard (Khó) | 10 | **100.0% (10/10)** | 5.627 | 18.119 | 318.0 | 263.0 |
| **Backtrack + DSATUR** | Expert (Chuyên gia) | 10 | **100.0% (10/10)** | 57.018 | 286.992 | 3115.8 | 3056.5 |

---

## 5. HƯỚNG DẪN CÀI ĐẶT, CHẠY CHƯƠNG TRÌNH & KIỂM THỬ

### Yêu cầu môi trường
- **Python 3.8+** (mã nguồn sử dụng 100% thư viện chuẩn Python như `tkinter`, `json`, `csv`, `unittest`, không cần cài đặt thêm thư viện bên ngoài).
- Đối với **Web Demo**, có thể mở trực tiếp trên bất kỳ trình duyệt hiện đại nào mà không cần Python.

### Cách 1: Chạy nhanh bằng file thực thi trong `Release/` (Windows)
- **Desktop GUI (Tkinter):** Click đúp `Release/run_gui.bat`
- **Web Demo tương tác:** Click đúp `Release/run_web_demo.bat` (hoặc mở trực tiếp `Release/web_demo/index.html`)
- **Console minh họa đồ thị:** Click đúp `Release/run_console.bat`
- **Chạy thực nghiệm Benchmark 40 đề:** Click đúp `Release/run_benchmark.bat`

### Cách 2: Chạy bằng dòng lệnh tại thư mục gốc `LTDT_SUDOKU/`
```bash
# 1. Khởi chạy Giao diện đồ họa Desktop (Tkinter GUI)
python run_gui.py

# 2. Mở sản phẩm Web Demo tương tác trên trình duyệt
python run_web_demo.py

# 3. Chạy chương trình Console minh họa SudokuGraph & 3 giải thuật
python Source/main.py

# 4. Chạy lại toàn bộ thực nghiệm Benchmark 40 đề
python Source/benchmark_runner.py

# 5. Chạy toàn bộ bộ kiểm thử tự động (31 Unit Tests)
python -m unittest discover -s Source/tests -v
```
