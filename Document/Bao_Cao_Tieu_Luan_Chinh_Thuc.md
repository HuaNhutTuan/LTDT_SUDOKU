# BỘ GIÁO DỤC VÀ ĐÀO TẠO
# TRƯỜNG ĐẠI HỌC SƯ PHẠM THÀNH PHỐ HỒ CHÍ MINH
# KHOA CÔNG NGHỆ THÔNG TIN

---

## TIỂU LUẬN
# GIẢI TRÒ CHƠI SUDOKU BẰNG THUẬT TOÁN TÔ MÀU ĐỒ THỊ

**Học phần:** 2511COMP170105 – Lý thuyết đồ thị và Ứng dụng  
**Giảng viên hướng dẫn:** TS. Nguyễn Viết Hưng  
**Nhóm sinh viên thực hiện:**
- Hứa Nhựt Tuấn (Nhóm trưởng) - MSSV: 51.01.104.114
- Lê Văn Gia Bảo - MSSV: 51.01.104.007
- Kiều Gia Bảo - MSSV: 51.01.104.128
- Huỳnh Phú Vinh - MSSV: 51.01.104.120
- Nguyễn Đăng Khoa - MSSV: 51.01.104.045

*Thành phố Hồ Chí Minh, tháng 12 năm 2024*

---

## MỤC LỤC
- [LỜI CẢM ƠN](#lời-cảm-ơn)
- [LỜI CAM ĐOAN](#lời-cam-đoan)
- [TUYÊN BỐ SỬ DỤNG TRÍ TUỆ NHÂN TẠO](#tuyên-bố-sử-dụng-trí-tuệ-nhân-tạo)
- [NHIỆM VỤ THÀNH VIÊN NHÓM](#nhiệm-vụ-thành-viên-nhóm)
- [DANH MỤC CÁC KÝ HIỆU VÀ CHỮ VIẾT TẮT](#danh-mục-các-ký-hiệu-và-chữ-viết-tắt)
- [DANH MỤC CÁC BẢNG BIỂU](#danh-mục-các-bảng-biểu)
- [DANH MỤC CÁC HÌNH VẼ](#danh-mục-các-hình-vẽ)
- [PHẦN MỞ ĐẦU](#phần-mở-đầu)
- [CHƯƠNG 1. CƠ SỞ LÝ THUYẾT VÀ CÁC THUẬT TOÁN TÔ MÀU](#chương-1-cơ-sở-lý-thuyết-và-các-thuật-toán-tô-màu)
- [CHƯƠNG 2. MÔ HÌNH HÓA TRÒ CHƠI SUDOKU BẰNG BÀI TOÁN TÔ MÀU ĐỒ THỊ](#chương-2-mô-hình-hóa-trò-chơi-sudoku-bằng-bài-toán-tô-màu-đồ-thị)
- [CHƯƠNG 3. THIẾT KẾ VÀ CÀI ĐẶT HỆ THỐNG GIẢI & SINH ĐỀ SUDOKU](#chương-3-thiết-kế-và-cài-đặt-hệ-thống-giải--sinh-đề-sudoku)
- [CHƯƠNG 4. THỰC NGHIỆM VÀ ĐÁNH GIÁ KẾT QUẢ](#chương-4-thực-nghiệm-và-đánh-giá-kết-quả)
- [CHƯƠNG 5. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN](#chương-5-kết-luận-và-hướng-phát-triển)
- [TÀI LIỆU THAM KHẢO](#tài-liệu-tham-khảo)
- [PHỤ LỤC](#phụ-lục)

---

## NHIỆM VỤ THÀNH VIÊN NHÓM

| STT | Họ và tên | MSSV | Nhiệm vụ Mã nguồn (Source/Release) | Nội dung Báo cáo & Tài liệu (Document) | Mức độ hoàn thành |
|:---:|:---|:---:|:---|:---|:---:|
| 1 | **Hứa Nhựt Tuấn**<br>*(Nhóm trưởng)* | 51.01.104.114 | Xây dựng lớp `SudokuGraph` (81 đỉnh, 810 cạnh, danh sách kề & ma trận kề), module `IOHandler`, `GameValidator` thời gian thực, `SolvabilityChecker`, `HintEngine`, quản lý Git/GitHub. | Phần Mở đầu, Toàn bộ Chương 2 (Mô hình hóa Sudoku bằng đồ thị & Phản biện học thuật); tổng hợp và chuẩn hóa thể thức Word toàn báo cáo. | 100% |
| 2 | **Lê Văn Gia Bảo** | 51.01.104.007 | Cài đặt thuật toán Welsh-Powell và DSATUR thuần túy; module tính toán và cập nhật bậc bão hòa (`saturation_degree`). | Chương 1 (Mục 1.1, 1.2, 1.3.1, 1.3.2): Cơ sở lý thuyết đồ thị, mã giả và sơ đồ khối Welsh-Powell, DSATUR. | 100% |
| 3 | **Kiều Gia Bảo** | 51.01.104.128 | Cài đặt thuật toán BacktrackDSATUR kết hợp Forward Checking; xây dựng module `GeneratePuzzle` sinh đề 4 cấp độ. | Chương 1 (Mục 1.3.3) và Chương 3 (Mục 3.2, 3.3): Cấu trúc dữ liệu, lưu đồ giải và sinh đề. | 100% |
| 4 | **Huỳnh Phú Vinh** | 51.01.104.120 | Xây dựng giao diện bàn cờ 9x9, chế độ trực quan hóa từng bước (Step-by-step), highlight 20 đỉnh kề. | Chương 3 (Mục 3.1, 3.4): Kiến trúc hệ thống, giao diện GUI; biên soạn tài liệu Hướng dẫn sử dụng. | 100% |
| 5 | **Nguyễn Đăng Khoa** | 51.01.104.045 | Xây dựng bộ 40-100 đề Benchmark, module đo thời gian (ms), đếm bước duyệt/quay lui; đóng gói Release. | Chương 4 (Thực nghiệm & Đánh giá), Chương 5 (Kết luận & Hướng phát triển); thiết kế Slide thuyết trình, dựng Video demo. | 100% |

---

## DANH MỤC CÁC KÝ HIỆU VÀ CHỮ VIẾT TẮT

### Tiếng Anh
| Chữ viết tắt | Nguyên mẫu | Diễn giải |
|:---|:---|:---|
| **GCP** | Graph Coloring Problem | Bài toán tô màu đồ thị |
| **MST** | Minimum Spanning Tree | Cây khung nhỏ nhất |
| **DSATUR** | Degree of Saturation | Thuật toán tô màu đồ thị theo bậc bão hòa của Daniel Brélaz (1979) |
| **MRV** | Minimum Remaining Values | Chiến lược heuristic ưu tiên chọn đỉnh có số màu khả dụng ít nhất |
| **FC** | Forward Checking | Kỹ thuật kiểm tra tiến cắt tỉa miền giá trị khi gán màu |
| **PREEXT** | Pre-coloring Extension | Bài toán mở rộng tiền tô màu trên đồ thị (J. Kratochvíl, 1994) |
| **DLX** | Dancing Links Algorithm X | Thuật toán giải bài toán Exact Cover của Donald Knuth dùng đối chứng |
| **GUI** | Graphical User Interface | Giao diện đồ họa người dùng trực quan hóa |
| **DSU** | Disjoint Set Union | Cấu trúc dữ liệu các tập hợp rời nhau dùng trong kiểm tra chu trình |

### Tiếng Việt
| Chữ viết tắt | Nguyên mẫu | Diễn giải |
|:---|:---|:---|
| **ĐN** | Định nghĩa | Mô tả một khái niệm hoặc định lý toán học trong lý thuyết đồ thị |
| **TPLT** | Thành phần liên thông | Tập hợp các đỉnh liên thông đôi một trong đồ thị |
| **TMTĐ** | Tô màu toàn diện | Phép gán màu hợp lệ cho toàn bộ các đỉnh của đồ thị |
| **CSDL** | Cấu trúc dữ liệu | Cách tổ chức và lưu trữ dữ liệu trong máy tính |

---

## DANH MỤC CÁC BẢNG BIỂU
- **Bảng 2.1:** Quy tắc ánh xạ thành phần bàn cờ Sudoku sang mô hình đồ thị vô hướng
- **Bảng 4.1:** Các thuật toán được cài đặt trong hệ thống
- **Bảng 4.2:** Bảng tổng hợp số liệu thực nghiệm đối sánh 3 giải thuật trên bộ 40 đề Benchmark

## DANH MỤC CÁC HÌNH VẼ
- **Hình 1.1:** Minh họa thuật toán tham lam Welsh-Powell và hiện tượng bế tắc cục bộ
- **Hình 1.2:** Cơ chế lan truyền bậc bão hòa trong thuật toán Heuristic DSATUR
- **Hình 1.3:** Cây tìm kiếm quay lui kết hợp Heuristic DSATUR và Forward Checking
- **Hình 2.1:** Mô hình hóa bàn cờ Sudoku sang đồ thị vô hướng 81 đỉnh và 810 cạnh
- **Hình 2.2:** Minh họa chứng minh tính chất chính quy bậc 20 của đồ thị Sudoku
- **Hình 2.3:** Bản chất bài toán mở rộng tiền tô màu Pre-coloring Extension
- **Hình 3.1:** Lưu đồ thuật toán sinh đề tự động đảm bảo nghiệm duy nhất
- **Hình 4.1:** Biểu đồ so sánh thời gian thực thi trung bình giữa các giải thuật qua 4 cấp độ khó
- **Hình 4.2:** Biểu đồ so sánh tỷ lệ giải thành công qua 4 cấp độ khó
- **Hình 4.3:** Giao diện tổng thể ứng dụng Sudoku Solver trực quan hóa
- **Hình 4.4:** Tính năng kiểm tra xung đột thời gian thực Game Validator
- **Hình 4.5:** Giao diện phiên bản Web tương tác trực quan
- **Hình 4.6:** Cấu trúc thư mục đóng gói bộ sản phẩm phần mềm

---

## PHẦN MỞ ĐẦU
### 1. Lý do chọn đề tài
Lý thuyết đồ thị là một nhánh toán học rời rạc nền tảng và tối quan trọng của Khoa học máy tính, được khai sinh từ bài toán kinh điển "Bảy cây cầu ở Königsberg" của nhà toán học Leonhard Euler vào thế kỷ XVIII. Trong thời đại số hóa ngày nay, các bài toán tổ hợp và tối ưu hóa rời rạc ngày càng đóng vai trò cốt lõi trong nhiều lĩnh vực thực tế như thiết kế mạng viễn thông, định tuyến giao thông thông minh, bảo mật hệ thống và phân bổ tài nguyên tính toán.

Trò chơi trí tuệ Sudoku tuy có luật chơi đơn giản nhưng bản chất toán học của nó chính là một đại diện tiêu biểu và sống động của Bài toán tô màu đồ thị (Graph Coloring Problem - GCP) và bài toán mở rộng tiền tô màu (Pre-coloring Extension - PREEXT), thuộc lớp bài toán NP-đầy đủ kinh điển. Khi nhìn dưới góc độ đồ thị, mỗi ô cờ là một đỉnh và mỗi ràng buộc xung đột (cùng hàng, cột, khối) là một cạnh vô hướng nối hai đỉnh.

### 2. Mục tiêu và nhiệm vụ nghiên cứu
Mục tiêu tổng quát của đề tài là xây dựng hoàn chỉnh mô hình toán học giải và sinh trò chơi Sudoku 9x9 dựa trên nền tảng Lý thuyết đồ thị, đồng thời đóng gói thành một sản phẩm phần mềm trực quan, hoàn thiện.

### 3. Đối tượng và phạm vi nghiên cứu
- **3.1 Đối tượng nghiên cứu:** Mô hình đồ thị vô hướng đơn $G = (V, E)$ đại diện cho trò chơi Sudoku, bài toán mở rộng tiền tô màu (Pre-coloring Extension), và các giải thuật tô màu đồ thị (Welsh-Powell, DSATUR Pure, Backtracking + Forward Checking + Heuristic DSATUR).
- **3.2 Phạm vi nghiên cứu:** Giới hạn trên bàn cờ Sudoku chuẩn $9 \times 9$, 9 màu $\{1..9\}$, kiểm thử trên bộ Benchmark 40 đề chuẩn.

### 4. Phương pháp nghiên cứu
Nghiên cứu tài liệu chuyên khảo; mô hình hóa toán học; thực nghiệm lập trình và kiểm chứng tự động.

### 5. Kết cấu của đề tài
Báo cáo gồm 5 chương: Cơ sở lý thuyết; Mô hình hóa Sudoku bằng đồ thị; Thiết kế và cài đặt hệ thống; Thực nghiệm và đánh giá; Kết luận và hướng phát triển.

---

## CHƯƠNG 1. CƠ SỞ LÝ THUYẾT VÀ CÁC THUẬT TOÁN TÔ MÀU
> **Link video chương 1:** https://youtu.be/9jLGq7sA0bo?t=20

### TÓM TẮT CHƯƠNG 1
Chương 1 cung cấp nền tảng toán học và giải thuật vững chắc cho toàn bộ đề tài thông qua việc hệ thống hóa các khái niệm cốt lõi của Lý thuyết đồ thị và Bài toán tô màu đồ thị (Graph Coloring Problem - GCP). Chương trình bày chi tiết các định nghĩa hình thức về đồ thị vô hướng, bậc của đỉnh, đồ thị chính quy bậc $k$, đồ thị con đầy đủ (clique), sắc số và bài toán mở rộng tiền tô màu (Pre-coloring Extension). Tiếp theo, chương giới thiệu nguyên lý hoạt động, cấu trúc dữ liệu, mã giả, phân tích độ phức tạp thời gian và đánh giá ưu nhược điểm của 3 thuật toán tiêu biểu: thuật toán tham lam Welsh-Powell, thuật toán Heuristic DSATUR (Bậc bão hòa động của Brélaz), và thuật toán tìm kiếm quay lui Backtracking kết hợp Forward Checking và Heuristic DSATUR/MRV.

*(Xem chi tiết trong tệp Word đính kèm)*

---

## CHƯƠNG 2. MÔ HÌNH HÓA TRÒ CHƠI SUDOKU BẰNG BÀI TOÁN TÔ MÀU ĐỒ THỊ
> **Link video chương 2:** https://youtu.be/9jLGq7sA0bo?t=420

### TÓM TẮT CHƯƠNG 2
Chương 2 tập trung vào việc mô hình hóa toán học trò chơi trí tuệ Sudoku bằng ngôn ngữ Lý thuyết đồ thị. Chương trình bày quy tắc trò chơi thực tế và thiết lập hệ thống ánh xạ 1-1 giữa bàn cờ Sudoku 9x9 sang đồ thị vô hướng $G = (V, E)$ gồm đúng 81 đỉnh và 810 cạnh thông qua Bảng quy tắc ánh xạ 3 cột. Chương đưa ra các chứng minh toán học giải tích chặt chẽ xác lập hai tính chất nền tảng: đồ thị Sudoku là đồ thị chính quy bậc 20 (20-regular graph) với bậc $\deg(v) = 20$ tại mọi đỉnh, và đồ thị sở hữu sắc số $\chi(G) = 9$ thông qua 27 đồ thị con đầy đủ $K_9$. Tiếp đó, chương phân tích bản chất bài toán dưới dạng Mở rộng tiền tô màu (Pre-coloring Extension - NP-đầy đủ), chỉ ra nguồn gốc toán học dẫn đến sự bế tắc của thuật toán tham lam tĩnh Welsh-Powell, và đưa ra lập luận phản biện học thuật so sánh tính ưu việt của hướng tiếp cận đồ thị với các phương pháp khác như Dancing Links (DLX), CSP hay SAT Solver.

### BẢNG 2.1: QUY TẮC ÁNH XẠ THÀNH PHẦN BÀN CỜ SUDOKU SANG MÔ HÌNH ĐỒ THỊ
| Thành phần bàn cờ Sudoku | Ánh xạ qua đồ thị $G = (V, E)$ | Ý nghĩa kỹ thuật & Toán học |
|:---|:---|:---|
| **81 ô cờ trên bàn cờ 9x9 (tọa độ hàng $r$, cột $c$)** | **Tập đỉnh $V$ ($|V| = 81$ đỉnh)** | Mỗi ô cờ tại vị trí $(r, c)$ tương ứng với một đỉnh duy nhất $v = 9r + c \in \{0, 1, ..., 80\}$. |
| **Các ràng buộc xung đột (cùng Hàng, Cột, Khối 3x3)** | **Tập cạnh $E$ ($|E| = 810$ cạnh)** | Hai đỉnh kề nhau có cạnh nối nếu chúng cùng hàng, cột hoặc khối 3x3. Đồ thị vô hướng vì quan hệ xung đột có tính đối xứng. |
| **Tập các chữ số điền vào ô $\{1, 2, ..., 9\}$** | **Tập 9 màu sắc độc lập $C = \{1, 2, ..., 9\}$** | Mỗi chữ số đại diện cho một màu, hoàn toàn độc lập và không mang ý nghĩa số học tính toán (cộng/trừ). |
| **20 ô cờ kề xung đột trực tiếp với mỗi ô** | **Bậc của mỗi đỉnh $\deg(v) = 20$** | Chứng minh đồ thị Sudoku là đồ thị chính quy bậc 20 (20-regular graph) với bậc không đổi tại mọi đỉnh. |
| **9 ô trên mỗi hàng, cột hoặc khối 3x3** | **27 đồ thị con đầy đủ $K_9$ (Cliques)** | Mỗi nhóm 9 ô tạo thành một đồ thị con đầy đủ $K_9$, xác lập cận dưới của sắc số đồ thị: $\chi(G) \ge 9$. |
| **Các ô số cho trước ban đầu của đề bài (Clues)** | **Tập đỉnh tiền tô màu $V' \subset V$** | Biến bài toán thành Bài toán mở rộng tiền tô màu (Pre-coloring Extension - PREEXT, thuộc lớp NP-đầy đủ). |

---

## CHƯƠNG 3. THIẾT KẾ VÀ CÀI ĐẶT HỆ THỐNG GIẢI & SINH ĐỀ SUDOKU
> **Link video chương 3:** https://youtu.be/9jLGq7sA0bo?t=850

### TÓM TẮT CHƯƠNG 3
Chương 3 trình bày chi tiết về kiến trúc hệ thống, thiết kế cấu trúc dữ liệu và quy trình hiện thực hóa các chức năng phần mềm. Trên cơ sở mô hình toán học đã xác lập ở Chương 2, chương đề xuất kiến trúc 4 tầng phân lập rõ ràng (Core Data Layer, Algorithm Engine Layer, Services & Features Layer, Presentation Layer). Cấu trúc dữ liệu lớp `SudokuGraph` được tối ưu hóa bộ nhớ với danh sách kề và ma trận kề cho phép truy vấn 20 đỉnh lân cận trong thời gian $O(1)$. Tiếp theo, chương đi sâu vào thiết kế và cài đặt 4 chức năng sản phẩm thực tế: Bộ sinh đề tự động 4 cấp độ (Puzzle Generator) đảm bảo nghiệm duy nhất và tính đối xứng tâm; Bộ kiểm tra tính hợp lệ thời gian thực (Game Validator); Bộ kiểm tra tính khả giải (Solvability Checker); và Gia sư gợi ý nước đi thông minh (Hint Engine) dựa trên Heuristic DSATUR. Cuối cùng, chương mô tả thiết kế giao diện đồ họa người dùng (GUI) trực quan hóa từng bước gán màu và làm nổi bật 20 đỉnh kề liên thuộc.

---

## CHƯƠNG 4. THỰC NGHIỆM VÀ ĐÁNH GIÁ KẾT QUẢ
> **Link video chương 4:** https://youtu.be/9jLGq7sA0bo?t=1240

### TÓM TẮT CHƯƠNG 4
Chương 4 tập trung vào giai đoạn thực nghiệm, đo lường định lượng và đánh giá toàn diện hiệu năng của các giải thuật trên môi trường máy trạm chuẩn. Chương trình bày cấu hình phần cứng, nền tảng phần mềm và thiết kế bộ dữ liệu kiểm thử chuẩn gồm 40 đề Sudoku phân bổ đều trên 4 cấp độ khó (Dễ, Trung bình, Khó và Chuyên gia 17 clues). Kết quả đo đạc từ 120 lượt chạy thực nghiệm độc lập được tổng hợp thành bảng số liệu chi tiết và trực quan hóa qua các biểu đồ so sánh thời gian thực thi (ms), tỷ lệ thành công (%), số lần quay lui và số bước gán màu. Thực nghiệm chứng minh giải thuật Backtracking kết hợp Forward Checking và Heuristic DSATUR đạt độ tin cậy tuyệt đối 100% với tốc độ xử lý vượt bậc (dưới 0.06 giây cho cấp độ Chuyên gia). Cuối cùng, chương trình diễn các kịch bản thực nghiệm thao tác trên giao diện người dùng, minh chứng sự hoàn thiện của sản phẩm ứng dụng.

### BẢNG 4.1: CÁC THUẬT TOÁN ĐƯỢC CÀI ĐẶT TRONG HỆ THỐNG
| Thuật toán | Mục tiêu nghiên cứu | Cách cài đặt & Cấu trúc dữ liệu |
|:---|:---|:---|
| **Welsh-Powell (Mở rộng Pre-coloring)** | Khảo sát giới hạn của tiếp cận tham lam tĩnh trên đồ thị chính quy. | Mảng đỉnh sắp xếp theo số ô kề đã có màu ban đầu giảm dần; duyệt tuần tự và gán màu nhỏ nhất khả dụng trong {1..9}. Dừng lại ghi nhận bế tắc khi gặp Deadlock. |
| **DSATUR Pure (Brélaz, 1979)** | Đo lường sức mạnh co cụm không gian của Heuristic Bậc bão hòa. | Mảng saturation_degree cập nhật động sau mỗi lần gán màu; luôn chọn đỉnh có max(sat_deg); phá vỡ thế hòa bằng số bậc chưa tô. Không sử dụng cơ chế quay lui. |
| **Backtrack + FC + DSATUR (Giải thuật tối ưu)** | Giải quyết chính xác 100% mọi đề Sudoku hợp lệ với thời gian tối thiểu. | Tìm kiếm quay lui thông minh ưu tiên đỉnh có miền màu khả dụng nhỏ nhất (MRV/DSATUR), kết hợp cắt tỉa Forward Checking loại bỏ nhánh dẫn đến đỉnh bị triệt tiêu màu. |
| **Puzzle Generator (Sinh đề tự động)** | Tạo đề bài Sudoku chuẩn 4 cấp độ khó có nghiệm duy nhất. | Sinh bảng hợp lệ ngẫu nhiên bằng BacktrackDSATUR; đục lỗ đối xứng tâm 180 độ; kiểm tra tính duy nhất nghiệm qua hàm đếm nghiệm (count_solutions). |

### BẢNG 4.2: TỔNG HỢP SỐ LIỆU BENCHMARK 40 ĐỀ
| Thuật toán | Cấp độ khó | Số đề | Tỷ lệ thành công | T.gian TB (ms) | T.gian Max (ms) | Quay lui TB | Gán màu TB |
|:---|:---|:---:|:---:|:---:|:---:|:---:|:---:|
| **Welsh-Powell** | Dễ | 10 | 0.0% (0/10) | 0.150 | 0.516 | 0.0 | 7.7 |
| **Welsh-Powell** | Trung bình | 10 | 0.0% (0/10) | 0.139 | 0.194 | 0.0 | 12.4 |
| **Welsh-Powell** | Khó | 10 | 0.0% (0/10) | 0.155 | 0.246 | 0.0 | 12.8 |
| **Welsh-Powell** | Chuyên gia | 10 | 0.0% (0/10) | 0.142 | 0.193 | 0.0 | 18.2 |
| **DSATUR Pure** | Dễ | 10 | 100.0% (10/10) | 3.303 | 3.892 | 0.0 | 45.0 |
| **DSATUR Pure** | Trung bình | 10 | 50.0% (5/10) | 3.200 | 5.198 | 0.0 | 36.1 |
| **DSATUR Pure** | Khó | 10 | 0.0% (0/10) | 2.650 | 4.446 | 0.0 | 18.2 |
| **DSATUR Pure** | Chuyên gia | 10 | 10.0% (1/10) | 3.000 | 4.973 | 0.0 | 24.2 |
| **Backtrack + DSATUR** | Dễ | 10 | **100.0% (10/10)** | 0.693 | 1.391 | 0.0 | 45.0 |
| **Backtrack + DSATUR** | Trung bình | 10 | **100.0% (10/10)** | 1.085 | 1.544 | 13.3 | 62.3 |
| **Backtrack + DSATUR** | Khó | 10 | **100.0% (10/10)** | 6.273 | 25.100 | 263.0 | 318.0 |
| **Backtrack + DSATUR** | Chuyên gia | 10 | **100.0% (10/10)** | 58.849 | 281.287 | 3056.5 | 3115.8 |

---

## CHƯƠNG 5. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN
> **Link video chương 5:** https://youtu.be/9jLGq7sA0bo?t=1680

### TÓM TẮT CHƯƠNG 5
Chương 5 tổng kết toàn bộ các kết quả lý thuyết và thực tiễn đã đạt được trong suốt quá trình nghiên cứu và phát triển đồ án. Đề tài đã hoàn thành xuất sắc việc mô hình hóa hình thức một bài toán trí tuệ thực tế thành mô hình đồ thị chính quy 20-regular, làm sáng tỏ các định lý toán học sâu sắc và xây dựng thành công bộ phần mềm hoàn chỉnh phục vụ người dùng. Đồng thời, chương thẳng thắn chỉ ra các mặt hạn chế còn tồn tại về quy mô kích thước lưới ô và tính chất đồ thị cố định, từ đó đề xuất các định hướng nghiên cứu và phát triển mở rộng trong tương lai như áp dụng thuật toán cho các biến thể Sudoku phức tạp (X-Sudoku, Jigsaw Sudoku, Hyper-Sudoku) và tích hợp các cấu trúc dữ liệu nâng cao.

---

## TÀI LIỆU THAM KHẢO
1. Kenneth H. Rosen, *Discrete Mathematics and Its Applications*, 8th Edition, McGraw-Hill, 2019.
2. D. Brélaz, "New methods to color the vertices of a graph", *Communications of the ACM*, Vol. 22, No. 4, pp. 251-256, 1979.
3. D. J. A. Welsh and M. B. Powell, "An upper bound for the chromatic number of a graph and its application to timetabling problems", *The Computer Journal*, Vol. 10, No. 1, pp. 85-86, 1967.
4. J. Kratochvíl, "Precoloring extension with fixed number of colors", *Discrete Mathematics*, Vol. 133, Issues 1-3, pp. 177-186, 1994.
5. Gordon Royle, "Minimum Sudoku - 17 clues", *The University of Western Australia*, 2014.
6. Donald E. Knuth, "Dancing Links", *Millennial Perspectives in Computer Science*, pp. 187-214, 2000.
7. Nguyễn Viết Hưng, *Cấu trúc Dữ liệu và Giải thuật*, NXB Đại học Sư phạm TP. Hồ Chí Minh, 2022.
8. Khoa Công nghệ Thông tin - Trường ĐH Sư phạm TP.HCM, *Quy định trình bày Đồ án Lý thuyết đồ thị và Ứng dụng*, 2024.

---

## PHỤ LỤC
1. **Kho mã nguồn chương trình đồ án (Source Code Repository):**  
   - Link: https://github.com/HuaNhutTuan/LTDT_SUDOKU  
2. **Tài liệu Hướng dẫn cài đặt và sử dụng phần mềm (User Manual):**  
   - Link: https://github.com/HuaNhutTuan/LTDT_SUDOKU/blob/main/Document/Huong_Dan_Su_Dung_GUI.md  
3. **Video clip Demo thuyết minh và thực nghiệm (Video Demonstration):**  
   - Link: https://www.youtube.com/watch?v=9jLGq7sA0bo
