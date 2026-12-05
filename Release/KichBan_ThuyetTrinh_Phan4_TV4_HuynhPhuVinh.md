# TÀI LIỆU THAO TÁC & GIẢI THÍCH THUẬT TOÁN PHẦN 4 (THÀNH VIÊN 4)

- **Phụ trách:** Huỳnh Phú Vinh (MSSV: `51.01.104.120` — Thành viên 4)
- **Phạm vi trình bày:** Trang `18 / 29` đến Trang `23 / 29` & Phần Live Demo trên ứng dụng (`Source/gui/sudoku_gui.py`, `Release/web_demo/index.html`)

---

## 1. TRANG 18 / 29: Kiến Trúc Hệ Thống — Tách Biệt Lõi Đồ Thị & Tầng Hiển Thị

* **[Thao tác khi thuyết trình]:**
  - Chỉ lần lượt vào 3 cột kiến trúc từ trái sang phải trên Slide 18: `1. Lõi Đồ Thị (Python Core)` -> `2. Desktop GUI (Tkinter)` -> `3. Web Demo (HTML5/SVG/JS)`.

* **[Kiến thức & Cơ chế thuật toán cần giải thích]:**
  - **Cơ chế tách biệt trạng thái đồ thị khỏi giao diện (Decoupled Architecture):** Toàn bộ cấu trúc đồ thị `SudokuGraph` (mảng trạng thái 81 đỉnh `colors[0..80]`, danh sách kề tĩnh `adjacency_list[81][20]`, ma trận kề `81x81`) và 3 bộ giải (`Welsh-Powell`, `DSATUR thuần túy`, `Backtrack-DSATUR`) nằm độc lập ở tầng Core. Tầng giao diện không chứa logic giải mà chỉ đọc mảng `colors[0..80]` để vẽ và gửi sự kiện cập nhật ngược về Core.
  - **Cơ chế tối ưu Mặt nạ Bit 10-bit (`Bitmask`) trên Web Demo:** Thay vì dùng cấu trúc tập hợp thông thường, tập các màu đã xuất hiện ở 20 đỉnh kề của mỗi đỉnh được nén vào các bit từ 1 đến 9 của một số nguyên 10-bit:
    + Đánh dấu màu `c` đã xuất hiện: phép `OR` bit `mask |= (1 << c)`.
    + Kiểm tra màu `c` có hợp lệ không: phép `AND` bit `(mask & (1 << c)) == 0` trong O(1).
    + Tính bậc bão hòa `sat_deg(v)`: đếm số bit 1 trong `mask` (`popcount`) chỉ bằng 1 phép toán cấp độ CPU.

---

## 2. TRANG 19 / 29: Ánh Xạ 81 Đỉnh Lên Giao Diện & Cơ Chế Tô Sáng 20 Đỉnh Kề

* **[Thao tác khi thuyết trình]:**
  - Chỉ vào sơ đồ bàn cờ 9x9 bên phải Slide 19: trỏ vào ô trung tâm `v = 40` đang chọn và chỉ ra 3 nhóm ô sáng màu xung quanh (8 ô cùng hàng ngang, 8 ô cùng cột dọc, 4 ô chéo trong khối 3x3).

* **[Kiến thức & Cơ chế thuật toán cần giải thích]:**
  - **Bài toán lược giản thị giác:** Đồ thị Sudoku có tới 810 cạnh nối chồng chéo; nếu vẽ tĩnh toàn bộ 810 cạnh sẽ gây nhiễu thị giác. Hệ thống áp dụng thuật toán **Tô sáng động theo ngữ cảnh (Context-aware Highlighting)** — chỉ trích xuất các cạnh liên thuộc trực tiếp với đỉnh đang xét.
  - **Thuật toán ánh xạ tọa độ điểm ảnh sang chỉ số đỉnh O(1) (`_on_canvas_click`):**
    + Từ tọa độ click chuột `(x, y)` trên Canvas, trừ khoảng đệm lề `pad` và chia nguyên cho kích thước ô `CELL_SIZE` để tính tọa độ lưới: `col = (x - pad) // CELL_SIZE`, `row = (y - pad) // CELL_SIZE`.
    + Áp dụng công thức song ánh 1 chiều: `v = row * 9 + col` để xác định tức thời đỉnh `v` thuộc `{0..80}`.
  - **Thuật toán truy xuất và phân lớp màu 20 đỉnh kề O(1) (`render_board`):**
    + Truy cập trực tiếp hàng thứ `v` của danh sách kề `adjacency_list[v]`, nạp đúng 20 đỉnh kề `N(v)` vào bảng băm `neighbors_set` mà không cần duyệt lại 81 ô.
    + Khi vẽ bàn cờ, kiểm tra `u in neighbors_set` trong O(1) để phân tách rõ: đỉnh đang chọn `v`, 20 đỉnh kề phụ thuộc `N(v)` (chứng minh trực quan tính chất chính quy bậc 20), và 60 đỉnh độc lập giữ nền trung tính.

---

## 3. TRANG 20 / 29: Bảng Thanh Tra Đỉnh (`Inspector`) & Bộ Bắt Lỗi Xung Đột 2 Tầng

* **[Thao tác khi thuyết trình]:**
  - Chỉ vào danh sách thông số của `Graph Inspector` ở cột trái, sau đó trỏ sang hình minh họa cảnh báo đỏ "Cạnh xung đột: Trùng số 5 trên cùng hàng 3" ở cột phải Slide 20.

* **[Kiến thức & Cơ chế thuật toán cần giải thích]:**
  - **Thuật toán 1 – Thanh tra thông số đỉnh thời gian thực O(1) (`update_inspector`):**
    + Duyệt đúng 20 phần tử trong `adjacency_list[v]`, thu thập tập các màu khác `0` vào tập hợp `used_colors`.
    + Tính tức thời **Bậc bão hòa động**: `sat_deg(v) = len(used_colors)` và **Miền màu khả dụng (MRV)**: `Available(v) = {1..9} \ used_colors`.
  - **Thuật toán 2 – Bộ bắt lỗi xung đột 2 tầng (`2-Tier Game Validator`):**
    + *Tầng 1 – Bắt lỗi cạnh kề trực tiếp O(20) (`find_conflicts`):* Ngay khi nhập màu `c` vào đỉnh `v`, thuật toán quét 20 đỉnh kề `u` thuộc `N(v)` kiểm tra điều kiện tô màu hợp lệ `c(u) != c(v)`. Nếu tồn tại `c(u) == c(v)`, thuật toán đối chiếu `(row, col)` để phân loại cạnh vi phạm (cùng hàng, cùng cột hay cùng khối 3x3), tô đỏ cả hai đỉnh `(u, v)` và vẽ trực tiếp cạnh xung đột màu đỏ nối giữa chúng.
    + *Tầng 2 – Phát hiện bế tắc ngầm toàn cục (`check_solvability` / `count_solutions`):* Xử lý trường hợp nước đi không trùng với 20 đỉnh kề hiện tại (hợp lệ cục bộ ở Tầng 1) nhưng làm rỗng miền màu của các đỉnh ở xa khiến bàn cờ vô nghiệm. Hệ thống chạy thuật toán **Backtracking + MRV + Forward Checking** với ngưỡng ngắt sớm `max_solutions = 2`: nếu trả về `0` thì báo ngay bàn cờ bị bế tắc ngầm (`UNSOLVABLE`), nếu trả về `1` thì xác nhận có nghiệm duy nhất (`UNIQUE_SOLUTION`).
  - **Thuật toán 3 – Bộ gợi ý nước đi theo DSATUR (`get_hint`):**
    + Quét toàn bộ tập đỉnh trống `U`: ưu tiên số 1 trả về đỉnh có `sat_deg(v) = 8` (`|Available(v)| = 1` — ô *Naked Single* bắt buộc chỉ nhận 1 màu duy nhất).
    + Nếu không có ô bậc 8, chọn đỉnh có độ ưu tiên cao nhất theo khóa kép `(max sat_deg(v), min |Available(v)|)` kèm giải thích cụ thể các màu đã bị 20 đỉnh kề chiếm giữ.

---

## 4. TRANG 21 / 29: Hoạt Họa Phi Nghẽn Luồng (`Generator Yield`) & Web Demo Động

* **[Thao tác khi thuyết trình]:**
  - Chỉ vào luồng `Generator (yield)` + `root.after()` ở cột trái, sau đó chỉ vào 3 khung đồng bộ của Web Demo ở cột phải (Bàn cờ SVG, Khung tô sáng dòng mã giả, Cây không gian trạng thái động).

* **[Kiến thức & Cơ chế thuật toán cần giải thích]:**
  - **Bản chất bài toán nghẽn luồng giao diện (UI Thread Blocking):** Tkinter và trình duyệt đều chạy trên một vòng lặp sự kiện đơn luồng (*Single-threaded Event Loop*). Nếu gọi hàm đệ quy `Backtrack-DSATUR` thông thường (hoặc chèn `time.sleep`) chạy hàng ngàn bước trên đề Khó/Chuyên gia, vòng lặp đệ quy sẽ chiếm trọn Main Thread làm đơ cứng cửa sổ và không thể hiển thị các bước gán thử hay quay lui trung gian.
  - **Cách vận hành của thuật toán Coroutine Generator (`_create_solve_generator`):**
    1. *Chọn đỉnh tối ưu:* Ở mỗi tầng đệ quy, duyệt tập đỉnh trống đánh giá bộ khóa `(len(Available), -sat_deg)` để chọn đỉnh `best_v` có miền màu hẹp nhất (MRV) và bậc bão hòa cao nhất. Nếu `len(Available) == 0` (*Domain Wipe-Out*), trả về `False` để cắt tỉa nhánh ngay.
    2. *Tạm dừng khi gán màu (`yield assign`):* Khi thử gán `colors[best_v] = color`, hàm phát lệnh `yield ("assign", best_v, color)` để **đóng băng nguyên vẹn ngăn xếp đệ quy (Call Stack)** tại dòng lệnh đó và trả quyền điều khiển về cho Giao diện vẽ ô vừa tô.
    3. *Tạm dừng khi quay lui (`yield backtrack`):* Khi nhánh đệ quy con trả về `False`, khung hàm cha thức dậy, khôi phục `colors[best_v] = 0`, tăng biến đếm `backtracks` và phát lệnh `yield ("backtrack", best_v, color)` để Giao diện hiển thị trực quan thao tác xóa màu sai và lùi nhánh.
  - **Cơ chế lập lịch phi nghẽn (`_run_auto_step` với `root.after`):** Sau mỗi lần gọi `next(step_generator)` để thực thi đúng 1 bước, giao diện cập nhật màn hình rồi đặt hẹn giờ `root.after(delay_ms, _run_auto_step)` (với `delay_ms` đọc trực tiếp từ thanh trượt `10ms – 1000ms`). Giữa hai nhịp hẹn giờ, luồng UI hoàn toàn rảnh để xử lý mượt các thao tác kéo thanh tốc độ, bấm *Tạm dừng* hoặc *Bước tiếp*.
  - **Cơ chế đồng bộ 3 chiều trên Web Demo:** Mỗi trạng thái `yield` đồng thời tô sáng đúng dòng lệnh tương ứng trên bảng **Mã giả (Code Highlighting)** và vẽ thêm nút con trên **Cây không gian trạng thái SVG** (nhánh xanh khi Forward Checking hợp lệ, nhánh đỏ khi cắt tỉa rỗng miền DWO).

---

## 5. TRANG 22 / 29: Bố Cục Giao Diện 3 Phân Khu Của Ứng Dụng Desktop (`sudoku_gui.py`)

* **[Thao tác khi thuyết trình]:**
  - Chỉ lần lượt từ trái sang phải vào 3 vùng trên ảnh chụp ứng dụng Desktop ở Slide 22: Phân khu 1 (Cột trái), Phân khu 2 (Bàn cờ giữa + thanh số `1..9` bên dưới), Phân khu 3 (Cột phải).

* **[Kiến thức & Cơ chế thuật toán cần giải thích]:**
  - **Phân khu 1 – Điều phối Đầu vào & Giải thuật:** Nạp kho 40 đề chuẩn, gọi thuật toán `PuzzleGenerator` (khởi tạo ngẫu nhiên 3 khối chéo độc lập Box 0, 4, 8 -> giải kín bằng `Backtrack-DSATUR` -> đục lỗ từng cặp ô đối xứng tâm 180 độ `(r, c)` và `(8-r, 8-c)` có kiểm tra `count_solutions == 1`), và chuyển đổi giữa 3 bộ giải (`Welsh-Powell`, `DSATUR Pure`, `Backtrack-DSATUR`).
  - **Phân khu 2 – Không gian Đồ thị 9x9 & Kính soi Tập độc lập:** Thanh **Kính soi lọc màu (`1..9`)** bên dưới bàn cờ thực chất là phép truy vấn **Tập độc lập màu `I_k = {v thuộc V | c(v) = k}`** (*Independent Set* ứng với màu `k`): làm nổi bật tất cả các đỉnh đang mang cùng màu `k` để kiểm chứng trực quan tính chất đôi một không kề nhau (không cùng hàng, cột, khối 3x3).
  - **Phân khu 3 – Thanh tra Toán học & Đo đạc thực thi:** Hiển thị trực tiếp các biến trạng thái của đỉnh (`deg = 20`, `sat_deg`, miền `Available`), kết quả từ `Hint Engine`, thời gian chạy (ms), tổng số bước gán màu (`steps`) và tổng số lần quay lui (`backtracks`).

---

## 6. TRANG 23 / 29: Quy Trình Thao Tác & Giải Thích Thuật Toán Khi Live Demo (5 Bước)

### Bước 1: Kiểm chứng cấu trúc Đồ thị 20-Regular & Thanh tra O(1)
* **[Thao tác trên App]:** Chọn cấp độ *Trung bình* hoặc *Khó* -> bấm **Nạp** (hoặc **Sinh đề mới**) -> dùng chuột click vào một ô trống bất kỳ gần giữa bàn cờ (ví dụ ô `(4, 4)` – đỉnh `v = 40`).
* **[Kiến thức cần chỉ ra]:** Chỉ vào 20 ô đổi màu xanh nhạt trên bàn cờ (đếm nhanh 8 ô hàng + 8 ô cột + 4 ô góc khối = 20 đỉnh kề) và chỉ sang bảng `Graph Inspector` để giải thích cách hệ thống vừa tính tức thời `sat_deg(v)` (số màu khác nhau quanh 20 ô đó) cùng tập màu khả dụng `Available(v)` trong O(1).

### Bước 2: Kiểm chứng Bộ bắt lỗi xung đột 2 tầng
* **[Thao tác trên App]:** Tại ô trống đang chọn, nhìn xem trong 20 ô kề đã có số nào (ví dụ đã có số `5`), cố tình gõ phím `5` vào ô đó -> sau khi giải thích xong thì nhấn `Delete` (hoặc `0`) để xóa ô sai.
* **[Kiến thức cần chỉ ra]:** Giải thích Tầng 1 (`find_conflicts`): thuật toán quét 20 đỉnh kề phát hiện ngay vi phạm `c(u) == c(v) == 5`, đổi đỏ cả 2 đỉnh và báo chính xác loại cạnh xung đột (cùng hàng, cột hay khối 3x3). Nếu điền một số không trùng cạnh kề nhưng khóa đường giải ở xa, bấm **Kiểm tra khả giải** sẽ thấy Tầng 2 (`count_solutions`) báo ngay `0 nghiệm (Bế tắc)`.

### Bước 3: Kiểm chứng Heuristic DSATUR qua Hint Engine
* **[Thao tác trên App]:** Bấm nút **Gợi ý (Hint)** trên bảng điều khiển -> bấm tiếp nút **Kiểm tra khả giải**.
* **[Kiến thức cần chỉ ra]:** Chỉ vào ô vừa được tô màu xanh ngọc trên bàn cờ và hộp giải thích: thuật toán `get_hint()` vừa quét toàn bộ các đỉnh trống để chọn ra đỉnh có `sat_deg` cao nhất (nếu `sat_deg = 8` thì đó là *Naked Single* chỉ còn đúng 1 màu duy nhất trong `Available`). Nút **Kiểm tra khả giải** chạy nhánh cận ngắt sớm tại mốc `max_solutions = 2` xác nhận đề có đúng `1 nghiệm duy nhất`.

### Bước 4: Kiểm chứng Hoạt họa Generator `Backtrack-DSATUR`
* **[Thao tác trên App]:** Chọn đề *Khó* (26 clues) -> kéo thanh trượt tốc độ về khoảng `80ms – 100ms` -> bấm **Chạy tự động** (có thể bấm **Tạm dừng** rồi bấm **Bước tiếp** 2–3 lần khi thấy số lần `Backtracks` tăng lên, sau đó bấm **Tiếp tục**).
* **[Kiến thức cần chỉ ra]:** Giải thích trực tiếp theo chuyển động trên bàn cờ:
  1. Ô màu vàng nhảy cóc không theo thứ tự hàng/cột mà luôn nhảy tới đỉnh đang có miền màu hẹp nhất (`MRV` / `max sat_deg`).
  2. Mỗi bước gán hoặc hủy màu là một lần hàm Generator phát lệnh `yield` tạm dừng ngăn xếp đệ quy và hẹn giờ qua `root.after()`, nhờ đó khi kéo thanh trượt tốc độ hoặc bấm *Tạm dừng* giao diện phản hồi ngay lập tức không bị treo.
  3. Khi gặp nhánh cụt (`Available = rỗng`), biến đếm `Backtracks` tăng lên, thuật toán xóa màu ở ô hiện tại (`colors[v] = 0`) và lùi về ô cha thử màu kế tiếp.

### Bước 5: Đối chứng trực tiếp `Welsh–Powell` và `Backtrack–DSATUR`
* **[Thao tác trên App]:** Bấm **Đặt lại** đề bài về ban đầu -> chọn giải bằng **Welsh–Powell** để màn hình hiện thông báo dừng do `DEADLOCK` -> đặt lại và bấm **Giải nhanh** bằng **Backtrack–DSATUR**.
* **[Kiến thức cần chỉ ra]:**
  - Với `Welsh-Powell`: Do mọi đỉnh đều có bậc tĩnh `deg(v) = 20` bằng nhau, thuật toán bị thoái hóa thành điền tuần tự từng dòng; chỉ sau hơn chục bước đã đẩy một đỉnh phía sau vào thế `sat_deg = 9/9` (`Available = rỗng`), không có quay lui nên sụp đổ báo **DEADLOCK**.
  - Với `Backtrack-DSATUR`: Nhờ chọn đỉnh động theo bậc bão hòa kết hợp cắt tỉa Forward Checking và quay lui hoàn tác, toàn bộ 81 đỉnh được tô kín hợp lệ chỉ trong vài mili-giây.

---

## 7. GHI NHỚ NHANH KHI TRẢ LỜI CÂU HỎI KỸ THUẬT (NẾU HỘI ĐỒNG HỎI)

* **Vì sao không dùng `time.sleep()` trong đệ quy mà phải dùng `Generator (yield)` + `root.after()`?**
  - `time.sleep()` chặn đứng luồng sự kiện duy nhất (`mainloop`) của Tkinter khiến giao diện đơ cứng (*Not Responding*) và không vẽ lại được Canvas ở các bước trung gian. Dùng `yield` giúp đóng băng Call Stack đệ quy sau từng bước, trả luồng cho UI vẽ lại màn hình rồi mới hẹn giờ gọi `next()` cho bước kế tiếp.
* **Ý nghĩa Lý thuyết đồ thị của thanh "Kính soi lọc màu (1..9)" là gì?**
  - Phép 9-tô màu hợp lệ phân hoạch tập 81 đỉnh `V` thành 9 **Tập độc lập (Independent Sets)** rời nhau `I_1, I_2, ..., I_9`. Soi màu `k` chính là hiển thị tập độc lập `I_k`, nơi mọi đỉnh trong tập đôi một không có cạnh nối (không trùng hàng, cột, khối 3x3).
