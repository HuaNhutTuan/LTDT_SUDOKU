# KỊCH BẢN THUYẾT TRÌNH ĐỒ ÁN LÝ THUYẾT ĐỒ THỊ (THÀNH VIÊN 2)

- **Người thuyết trình:** Lê Văn Gia Bảo (MSSV: `51.01.104.012`)
- **Phạm vi nhiệm vụ:**
  - **Báo cáo tiểu luận:** Chương 1 (Mục `1.1`, `1.2`, `1.3.1`, `1.3.2`) — Cơ sở lý thuyết đồ thị, mô hình hóa Sudoku, mã giả và sơ đồ khối của hai thuật toán **Welsh-Powell** và **DSATUR**.
  - **Cài đặt mã nguồn:** Thuật toán tham lam tĩnh `WelshPowellSolver` (`Source/algorithms/welsh_powell.py`), thuật toán tham lam động `DSATURSolver` (`Source/algorithms/dsatur.py`) và **Module tính toán – cập nhật bậc bão hòa động $O(1)$**.
- **File Slide đi kèm:** `Release/Slide_CoSoLyThuyet_TV2_LeVanGiaBao.pptx` (15 Slides)
- **Thời lượng trình bày dự kiến:** 6 – 8 phút.

---

## PHẦN 1: MỞ ĐẦU & DẪN NHẬP LỊCH SỬ (SLIDE 1 – SLIDE 2)

### Slide 1: Trang bìa
* **[Thao tác]:** Mở Slide 1.
* **[Lời thoại]:**
  > "Xin kính chào Thầy và các bạn. Em là **Lê Văn Gia Bảo**, mã số sinh viên `51.01.104.012` – Thành viên 2 của nhóm.
  > Trong đồ án **Giải trò chơi Sudoku 9x9 bằng thuật toán Tô màu đồ thị**, em phụ trách **Chương 1 (Mục 1.1, 1.2, 1.3.1, 1.3.2)** gồm phần Cơ sở lý thuyết đồ thị, xây dựng sơ đồ khối, mã giả và trực tiếp cài đặt hai thuật toán tô màu tham lam cốt lõi là **Welsh-Powell** và **DSATUR**, cùng với **module tính toán và cập nhật bậc bão hòa động**.
  > Sau đây, em xin đi vào phần trình bày chi tiết."

### Slide 2: Từ bài toán lịch sử đến bài toán Tô màu đồ thị Sudoku
* **[Thao tác]:** Chuyển sang Slide 2.Chỉ vào 3 cột tiến hóa từ trái sang phải.
* **[Lời thoại]:**
  > "Trước khi đi vào chi tiết thuật toán, chúng ta hãy nhìn lại nguồn gốc của bài toán này.
  > Ngay từ năm 1736, nhà toán học vĩ đại **Leonhard Euler** khi giải bài toán 7 cây cầu Königsberg đã đặt nền móng cho Lý thuyết đồ thị bằng cách trừu tượng hóa các thực thể thành **Đỉnh** và mối liên hệ giữa chúng thành **Cạnh**. Đến năm 1852, bài toán **Tô màu bản đồ 4 màu** ra đời với câu hỏi: *Làm sao tô màu các quốc gia sao cho hai nước có chung biên giới không bao giờ trùng màu nhau?*
  > Ngày nay, người ta nhận thấy giữa bài toán tô màu đồ thị cổ điển và trò chơi **Sudoku 9x9** có một sự tương đồng hoàn hảo: mỗi ô trên bàn cờ chính là một đỉnh, mỗi con số từ 1 đến 9 là một màu sắc, và quy tắc *không trùng số trên cùng hàng, cùng cột, cùng khối 3x3* chính là ràng buộc hai đỉnh kề nhau không được mang cùng một màu."

---

## PHẦN 2: CƠ SỞ LÝ THUYẾT & MÔ HÌNH HÓA ĐỒ THỊ SUDOKU (SLIDE 3 – SLIDE 5)

### Slide 3 (Mục 1.1): Mô hình hóa bàn cờ Sudoku 9x9 thành đồ thị vô hướng $G = (V, E)$
* **[Thao tác]:** Chuyển sang Slide 3.
* **[Lời thoại]:**
  > "Ở **Mục 1.1**, để máy tính có thể xử lý bàn cờ Sudoku dưới góc độ Lý thuyết đồ thị, bước đầu tiên là mô hình hóa bàn cờ 9x9 thành một đồ thị vô hướng $G = (V, E)$:
  > - **Về tập đỉnh $V$:** Gồm đúng **81 đỉnh** đánh số từ `0` đến `80`. Mỗi ô ở hàng $r$, cột $c$ được ánh xạ song ánh 1-1 sang chỉ số đỉnh $v$ thông qua công thức $v = r \times 9 + c$, và chiều ngược lại là $r = \lfloor v / 9 \rfloor$, $c = v \bmod 9$.
  > - **Về tập cạnh $E$:** Hai đỉnh phân biệt $u$ và $v$ sẽ được nối với nhau bởi một cạnh vô hướng nếu chúng có ràng buộc loại trừ nhau trong luật Sudoku — tức là nằm **cùng hàng**, **cùng cột**, hoặc **cùng một khối con $3 \times 3$**."

### Slide 4 (Mục 1.1): Tính chất Đồ thị chính quy bậc 20 (`20-Regular Graph`) & Cấu trúc lưu trữ
* **[Thao tác]:** Chuyển sang Slide 4. Chỉ vào bàn cờ 9x9 bên trái (ô vàng `v40` và các ô màu xanh/tím xung quanh).
* **[Lời thoại]:**
  > "Trên màn hình bên trái là minh họa trực quan các đỉnh kề của ô trung tâm $(4, 4)$ – tức đỉnh `v = 40`.
  > Ta thấy bất kỳ đỉnh $v$ nào trên bàn cờ cũng luôn kết nối với:
  > - **8 đỉnh** khác nằm trên cùng hàng ngang (màu xanh lam),
  > - **8 đỉnh** khác nằm trên cùng cột dọc (màu xanh lá),
  > - Và trong khối $3 \times 3$ chứa nó, sau khi trừ đi 4 ô đã trùng với hàng và cột, ta còn đúng **4 đỉnh** ở các góc chéo (màu tím).
  >
  > Như vậy, mọi đỉnh $v \in V$ đều có bậc cố định bằng $8 + 8 + 4 = 20$. Trong Lý thuyết đồ thị, đây là một **Đồ thị chính quy bậc 20 (20-Regular Graph)**. Áp dụng Bổ đề bắt tay của Euler, tổng số cạnh của đồ thị Sudoku là $\frac{81 \times 20}{2} = 810$ cạnh vô hướng.
  > Trong mã nguồn dự án, đồ thị được biểu diễn kép bằng cả **Danh sách kề** (`adjacency_list` kích thước $81 \times 20$) giúp em duyệt 20 lân cận và cập nhật bậc bão hòa trong thời gian hằng số $O(20) = O(1)$, kết hợp với **Ma trận kề** $81 \times 81$ để kiểm tra hai đỉnh có kề nhau không trong $O(1)$."

### Slide 5 (Mục 1.2): Tô màu đỉnh, Sắc số $\chi(G) = 9$ & Mở rộng tiền tô màu
* **[Thao tác]:** Chuyển sang Slide 5.
* **[Lời thoại]:**
  > "Sang **Mục 1.2**, ta định nghĩa bài toán giải Sudoku dưới dạng **Tô màu đồ thị**:
  > - Mỗi hàng, mỗi cột hoặc mỗi khối $3 \times 3$ là một tập gồm 9 đỉnh đôi một nối với nhau, tạo thành một đồ thị đầy đủ $K_9$ (hay một Clique kích thước 9). Do đó, số màu tối thiểu cần dùng — tức **Sắc số của đồ thị** — bắt buộc là $\chi(G) = 9$, tương ứng với bộ 9 màu số từ `1` đến `9`.
  > - Tuy nhiên, giải Sudoku không phải là tô màu trên một đồ thị trống, mà là bài toán **Mở rộng tiền tô màu (Pre-coloring Extension)**: đề bài đã cho trước một tập các đỉnh gợi ý $V_{\text{pre}}$ gắn màu cố định. Nhiệm vụ của thuật toán là phải tô nốt các đỉnh trống còn lại sao cho không có hai đỉnh kề nào trùng màu và **tuyệt đối không được dùng sang màu thứ 10**."

---

## PHẦN 3: THUẬT TOÁN THAM LAM TĨNH WELSH–POWELL (SLIDE 6 – SLIDE 9)

### Slide 6 (Mục 1.3.1): Nguyên lý 4 bước của Thuật toán Welsh-Powell (1967)
* **[Thao tác]:** Chuyển sang Slide 6.
* **[Lời thoại]:**
  > "Để giải quyết bài toán tô màu này, ở **Mục 1.3.1**, nhóm tiếp cận thuật toán kinh điển đầu tiên là **Welsh-Powell** do hai nhà khoa học Welsh và Powell đề xuất năm 1967.
  > Tư tưởng của Welsh-Powell là **tham lam dựa trên bậc tĩnh**: đỉnh nào có bậc lớn hơn (nhiều cạnh nối hơn) thì khó tô hơn, nên cần ưu tiên tô trước. Quy trình gồm 4 bước:
  > - **Bước 1:** Lọc ra tập các đỉnh chưa tô $U$ và tính bậc tĩnh $\deg(v)$ cho từng đỉnh.
  > - **Bước 2:** Sắp xếp cố định danh sách $U$ theo thứ tự bậc giảm dần.
  > - **Bước 3:** Duyệt tuần tự theo đúng danh sách cố định đó, tại mỗi đỉnh ta gán màu nhỏ nhất hợp lệ trong tập $\{1..9\}$ chưa xuất hiện ở 20 đỉnh kề (quy tắc *Greedy First-Fit*).
  > - **Bước 4:** Thuật toán kết thúc thành công khi tô hết các đỉnh, hoặc dừng lại báo **Bế tắc (DEADLOCK)** nếu gặp một đỉnh mà cả 9 màu đều đã bị các đỉnh kề chiếm giữ."

### Slide 7 (Mục 1.3.1): Sơ đồ khối & Mã giả Welsh-Powell (`welsh_powell.py`)
* **[Thao tác]:** Chuyển sang Slide 7. Chỉ vào sơ đồ khối bên trái và dòng 6 của mã giả bên phải.
* **[Lời thoại]:**
  > "Trên màn hình là **Sơ đồ khối** bên trái và **Mã giả chuẩn hóa** bên phải tương ứng với lớp `WelshPowellSolver` mà em đã cài đặt trong file `Source/algorithms/welsh_powell.py`.
  > Xin Thầy và các bạn chú ý vào **dòng số 6** của mã giả: khi ta sắp xếp tập đỉnh chưa tô $U$ theo khóa `(-G.get_degree(v), v)`, một vấn đề chí mạng sẽ xảy ra trên đồ thị Sudoku. Để thấy rõ điều này, chúng ta cùng quan sát màn hình mô phỏng trực quan ở slide tiếp theo."

### Slide 8 (Mô phỏng Welsh-Powell – Bước 1/2): Hiện tượng Thoái hóa bậc
* **[Thao tác]:** Chuyển sang Slide 8. Chỉ vào đồ thị bên trái và Bảng điều khiển trạng thái thuật toán bên phải.
* **[Lời thoại]:**
  > "Trên màn hình là mô phỏng trực quan của thuật toán Welsh-Powell. Bên trái là một cụm đồ thị con trên bàn cờ Sudoku, còn bên phải là **Bảng điều khiển trạng thái thuật toán** theo dõi Đỉnh đang duyệt, Hàng đợi thứ tự tĩnh và Miền màu khả dụng.
  > Vì như em đã chứng minh ở Mục 1.1, đồ thị Sudoku là đồ thị chính quy bậc 20 — tức mọi đỉnh `v0, v1, v2, v3, v4` đều có bậc bằng đúng `20`! Do đó, tiêu chí sắp xếp theo bậc của Welsh-Powell bị **thoái hóa hoàn toàn**. Thuật toán mất đi khả năng phân biệt đỉnh nào khó, đỉnh nào dễ, mà chỉ duyệt một cách mù quáng theo thứ tự chỉ số tĩnh từ `v0` sang `v1`, `v2`, `v3`...
  > Tại đỉnh `v2` đang xét, các đỉnh kề đã dùng các màu `{1, 2, 3, 5, 7}`, nên thuật toán gán màu nhỏ nhất còn lại là màu `4`, rồi tiếp tục đi sang `v3` mà không hề quan tâm rằng đỉnh `v4` ở phía dưới đang bị bóp nghẹt miền màu."

### Slide 9 (Mô phỏng Welsh-Powell – Bước 2/2): Rơi vào Ngõ cụt (`DEADLOCK`)
* **[Thao tác]:** Bấm chuyển cảnh `Morph` sang Slide 9 (đỉnh `v4` chuyển sang màu Đỏ cảnh báo `DEADLOCK!`).
* **[Lời thoại]:**
  > "Và hậu quả tất yếu xảy ra ở bước tiếp theo! Khi con trỏ duyệt đến đỉnh `v4`, các màu vừa gán ở `v1, v2, v3` cộng với các ô tiền tô màu ban đầu đã vô tình vây kín toàn bộ 9 màu từ `1` đến `9` xung quanh 20 đỉnh kề của `v4`.
  > Nhìn vào Bảng điều khiển bên phải: tập màu lân cận đã dùng đủ 9/9 màu, khiến miền màu khả dụng `Available(v4)` trở thành **tập rỗng ($\emptyset$)**. Vì luật Sudoku không cho phép dùng màu thứ 10 và tham lam tĩnh không có cơ chế quay lui, thuật toán lập tức sụp đổ với trạng thái **DEADLOCK**.
  > Trên thực nghiệm 40 bộ đề chuẩn của nhóm, Welsh-Powell thất bại **100% (0/40 đề)**, trung bình rơi vào bế tắc chỉ sau 7 đến 18 bước gán màu!"

---

## PHẦN 4: THUẬT TOÁN DSATUR & MODULE BẬC BÃO HÒA ĐỘNG (SLIDE 10 – SLIDE 13)

### Slide 10 (Mục 1.3.2): Thuật toán DSATUR (Daniel Brélaz, 1979) & Bậc bão hòa động
* **[Thao tác]:** Chuyển sang Slide 10.
* **[Lời thoại]:**
  > "Vậy làm thế nào để khắc phục sự mù quáng của bậc tĩnh trên đồ thị chính quy bậc 20? Câu trả lời nằm ở **Mục 1.3.2** với thuật toán **DSATUR** (*Degree of Saturation*) do nhà toán học **Daniel Brélaz** công bố năm 1979.
  > Thay vì nhìn vào số cạnh nối tĩnh $\deg(v) = 20$, Brélaz định nghĩa một đại lượng **động** gọi là **Bậc bão hòa** – ký hiệu $\text{sat\_deg}(v)$:
  > **Bậc bão hòa của một đỉnh chưa tô $v$ là số lượng màu KHÁC NHAU đã xuất hiện ở 20 đỉnh kề của nó.**
  >
  > Ý nghĩa của chỉ số này rất trực quan: đỉnh nào có bậc bão hòa càng cao (ví dụ $7/9$ hoặc $8/9$) nghĩa là đỉnh đó đang bị chèn ép mạnh nhất và có nguy cơ bế tắc cao nhất, nên **phải được ưu tiên giải cứu ngay lập tức**!
  > Trong hàm `select_next_vertex()` tại file `Source/algorithms/dsatur.py`, em đã cài đặt hệ thống lựa chọn đỉnh động gồm **4 tầng ưu tiên**:
  > 1. **Ưu tiên 1:** Chọn đỉnh có Bậc bão hòa $\text{sat\_deg}(v)$ lớn nhất.
  > 2. **Phá hòa 1 (Tie-break 1):** Nếu cùng bậc bão hòa, chọn đỉnh có số đỉnh kề chưa tô lớn nhất (`uncolored_degree`).
  > 3. **Phá hòa 2:** Ưu tiên đỉnh có miền màu khả dụng hẹp nhất (Heuristic MRV).
  > 4. **Phá hòa 3:** Chọn đỉnh có chỉ số $v$ nhỏ nhất để đảm bảo tính tất định."

### Slide 11 (Mục 1.3.2): Sơ đồ khối, Mã giả & Module cập nhật bậc bão hòa động $O(1)$
* **[Thao tác]:** Chuyển sang Slide 11. Chỉ vào khối màu cam bên trái và dòng 18–19 của mã giả bên phải.
* **[Lời thoại]:**
  > "Slide 11 trình bày **Sơ đồ khối**, **Mã giả chuẩn** và đặc biệt là **Module tính toán – cập nhật bậc bão hòa động** mà em thiết kế trong lớp `DSATURSolver`.
  > Nếu cài đặt ngây thơ bằng cách ở mỗi bước lại quét qua 81 đỉnh, mỗi đỉnh lại duyệt 20 đỉnh kề để đếm số màu khác nhau thì chi phí sẽ bị nhân lên rất nhiều.
  > Để tối ưu, em thiết kế một mảng gồm 81 tập hợp băm `neighbor_colors_set[v]` lưu trực tiếp tập các màu đã xuất hiện quanh đỉnh $v$:
  > - Khi cần lấy bậc bão hòa của đỉnh $v$, hàm `get_saturation_degree(v)` chỉ cần trả về kích thước tập hợp `len(neighbor_colors_set[v])` với độ phức tạp **$O(1)$**.
  > - Ngay sau khi gán màu $c^*$ cho đỉnh $v^*$, module `_update_saturation_after_coloring()` sẽ duyệt đúng 20 đỉnh kề `nbr` của $v^*$ và đẩy màu $c^*$ vào tập hợp băm: `neighbor_colors_set[nbr].add(c*)`. Nhờ tính chất không chứa phần tử trùng của cấu trúc `Set`, bậc bão hòa của cả 20 đỉnh kề được cập nhật tức thì trong thời gian **$O(20) = O(1)$**!"

### Slide 12 (Mô phỏng DSATUR – Bước 1/2): Quét & Chọn đỉnh có Bậc bão hòa cao nhất
* **[Thao tác]:** Chuyển sang Slide 12.
* **[Lời thoại]:**
  > "Hãy cùng xem DSATUR vận hành trực quan trên màn hình mô phỏng:
  > Giả sử ta có 5 đỉnh chưa tô `A, B, C, D, E` với các huy hiệu bậc bão hòa hiện tại lần lượt là `A: sat=8`, `D: sat=7`, `B: sat=6`, `C: sat=5` và `E: sat=4`.
  > Ở **Bước 1**, thay vì điền theo thứ tự chữ cái, DSATUR lập tức quét bảng xếp hạng bên phải và phát hiện **đỉnh A có bậc bão hòa cao nhất (`sat_deg = 8/9`)**. Điều này có nghĩa là 20 đỉnh kề của A đã chiếm giữ 8 màu `{1, 2, 3, 4, 6, 7, 8, 9}`, chỉ chừa lại duy nhất một màu hợp lệ là **màu 5** (trong Sudoku gọi là *Naked Single*). Thuật toán lập tức chọn đỉnh A và gán chắc chắn màu 5!"

### Slide 13 (Mô phỏng DSATUR – Bước 2/2): Lan truyền cập nhật bậc bão hòa $O(1)$
* **[Thao tác]:** Bấm chuyển cảnh `Morph` sang Slide 13 (Đỉnh A chuyển sang màu xanh lá `A = 5`, hai cạnh nối sang B và D phát sáng màu cam, đỉnh D nhảy lên `MAX sat: 7→8` màu vàng).
* **[Lời thoại]:**
  > "Ngay khoảnh khắc đỉnh A nhận màu 5, **Module cập nhật bậc bão hòa** kích hoạt một xung lan truyền dọc theo các cạnh nối từ A sang hai đỉnh kề chưa tô là **B** và **D**:
  > - Tập màu lân cận của B nhận thêm màu 5, làm bậc bão hòa của B tăng từ `6 lên 7`.
  > - Tập màu lân cận của D cũng nhận thêm màu 5, đẩy bậc bão hòa của D tăng từ `7 lên 8`!
  >
  > Nhìn vào Bảng điều khiển bên phải ở vòng lặp thứ 2: nhờ vừa tăng lên `sat_deg = 8/9`, **đỉnh D tự động vươn lên vị trí ưu tiên số 1** và trở thành ô *Naked Single* tiếp theo (chỉ còn duy nhất màu 3 khả dụng).
  > Phản ứng dây chuyền này cứ thế tiếp diễn: việc giải xong một đỉnh có bậc bão hòa bằng 8 lại làm tăng bậc bão hòa của các đỉnh kề lên 8, giúp DSATUR giải quyết trọn vẹn bàn cờ một cách thông minh mà không cần quay lui!"

---

## PHẦN 5: ĐỐI SÁNH THỰC NGHIỆM & TỔNG KẾT CHUYỂN GIAO (SLIDE 14 – SLIDE 15)

### Slide 14: Đối sánh thực nghiệm Welsh-Powell vs. DSATUR trên 40 bộ đề chuẩn
* **[Thao tác]:** Chuyển sang Slide 14.
* **[Lời thoại]:**
  > "Sự khác biệt về mặt lý thuyết giữa hai thuật toán được chứng minh rõ nét qua bảng số liệu thực nghiệm trên **40 bộ đề chuẩn** chia đều ở 4 cấp độ khó của dự án:
  > - Với **Welsh-Powell (Tham lam tĩnh)** ở cột bên trái: Tỷ lệ giải thành công là **0% (`0/40` đề)** ở cả 4 cấp độ Dễ, Trung bình, Khó và Chuyên gia do bị thoái hóa bậc và rơi vào Deadlock rất sớm.
  > - Ngược lại, với **DSATUR thuần túy (Tham lam động)** ở cột bên phải: Dù vẫn là giải thuật tham lam một chiều hoàn toàn **không dùng quay lui (`0` backtracks)**, DSATUR đã giải thành công **100% (`10/10` đề) ở cấp độ Dễ** chỉ trong trung bình `3.82 mili-giây`, và giải được **50% (`5/10` đề) ở cấp độ Trung bình** trong `3.02 mili-giây`!"

### Slide 15: Tổng kết phần Cơ sở lý thuyết (TV2) & Chuyển giao sang Thành viên 3
* **[Thao tác]:** Chuyển sang Slide 15.
* **[Lời thoại]:**
  > "Để khép lại phần trình bày của Thành viên 2, em xin rút ra 3 kết luận cốt lõi và lý do chuyển giao sang thuật toán của Thành viên 3:
  > 1. **Thứ nhất:** Bàn cờ Sudoku 9x9 là một đồ thị chính quy bậc 20 gồm 81 đỉnh và 810 cạnh, khiến mọi thuật toán tham lam dựa trên bậc tĩnh như Welsh-Powell bị thoái hóa hoàn toàn.
  > 2. **Thứ hai:** Việc đưa vào **Module Bậc bão hòa động DSATUR cập nhật trong $O(1)$** giúp thuật toán luôn nhận diện đúng đỉnh nguy cấp nhất, giải quyết hoàn hảo 100% các bài toán có chuỗi suy diễn đơn định (cấp độ Easy).
  > 3. **Thứ ba – Giới hạn của tham lam thuần túy trên đề Khó và Chuyên gia:** Trên các đề Hard hoặc Expert (chỉ có từ 17 đến 26 ô gợi ý), có những thời điểm đỉnh có bậc bão hòa cao nhất cũng mới chỉ đạt `sat_deg = 6` hoặc `7` (tức vẫn còn 2 đến 3 màu khả dụng). Lúc này, quy tắc tham lam một chiều `min(Available)` buộc phải 'đoán' màu nhỏ nhất; nếu nhánh đoán đó sai, vài bước sau sẽ dẫn tới Deadlock.
  >
  > Chính vì vậy, ở phần tiếp theo, **Thành viên 3 (bạn Kiều Gia Bảo)** sẽ kế thừa trực tiếp **Heuristic chọn đỉnh DSATUR và bậc bão hòa** của em để kết hợp với cơ chế **Quay lui (Backtracking) và Kiểm tra tiến (Forward Checking)**, từ đó nâng tỷ lệ giải thành công lên tuyệt đối **100% trên mọi cấp độ khó**.
  > Phần trình bày của em đến đây là hết, em xin cảm ơn Thầy và các bạn đã lắng nghe và xin nhường lời lại cho bạn tiếp theo!"

---

## PHỤ LỤC: CÂU HỎI PHẢN BIỆN DỰ KIẾN DÀNH RIÊNG CHO LÊ VĂN GIA BẢO (TV2)

1. **Câu hỏi 1:** *Tại sao trên đồ thị tổng quát thuật toán Welsh-Powell hoạt động khá tốt, nhưng khi đưa vào đồ thị Sudoku lại thất bại 0/40 đề?*
   - **Trả lời:** Vì hai lý do toán học đặc thù của Sudoku:
     1. Đồ thị Sudoku là **đồ thị chính quy bậc 20 (`20-regular graph`)**, mọi đỉnh đều có $\deg(v) = 20$ bằng nhau nên bước sắp xếp bậc giảm dần của Welsh-Powell mất hoàn toàn tác dụng phân loại đỉnh (bị thoái hóa thành duyệt tuần tự theo chỉ số ô $0, 1, 2, \dots$).
     2. Trong bài toán tô màu đồ thị tổng quát, khi một đỉnh bị hết màu trong tập $\{1..9\}$, Welsh-Powell được phép mở thêm màu số $10, 11, \dots$; nhưng trong Sudoku, số màu bị khóa cứng ở $\chi(G) = 9$, nên ngay khi một đỉnh có 20 lân cận chiếm đủ 9 màu, thuật toán lập tức rơi vào **Deadlock**.

2. **Câu hỏi 2:** *Em hãy giải thích cách em tối ưu hàm tính và cập nhật Bậc bão hòa trong file `dsatur.py`?*
   - **Trả lời:** Trong lớp `DSATURSolver` (`Source/algorithms/dsatur.py`), thay vì mỗi lần cần tính $\text{sat\_deg}(v)$ lại phải duyệt qua 20 đỉnh kề của $v$, em khởi tạo thuộc tính `self.neighbor_colors_set` là một mảng gồm 81 cấu trúc `set()` của Python.
     - Khi nạp đề, `neighbor_colors_set[v]` lưu các màu khác `0` của các đỉnh kề với $v$.
     - Khi truy vấn bậc bão hòa `get_saturation_degree(v)`, em chỉ gọi `len(self.neighbor_colors_set[v])` tốn thời gian **$O(1)$**.
     - Khi đỉnh `u` vừa được gán màu `color`, hàm `_update_saturation_after_coloring(u, color)` chỉ duyệt qua đúng 20 đỉnh kề `nbr` trong `adjacency_list[u]` và gọi `self.neighbor_colors_set[nbr].add(color)`. Vì bậc đỉnh luôn bằng 20 và thao tác `set.add()` tốn $O(1)$, tổng chi phí cập nhật bậc bão hòa sau mỗi bước chỉ là **$O(20) = O(1)$**.

3. **Câu hỏi 3:** *Khi có nhiều đỉnh chưa tô cùng đạt Bậc bão hòa lớn nhất (`max sat_deg`), thuật toán DSATUR của em chọn đỉnh nào?*
   - **Trả lời:** Trong hàm `select_next_vertex()` (dòng 81–101 file `dsatur.py`), em cài đặt quy tắc phá vỡ thế hòa (*Tie-breaking*) theo chuẩn của Daniel Brélaz (1979) kết hợp MRV qua bộ khóa 4 phần tử `(sat, uncolored_deg, -available_count, -v)`:
     1. Ưu tiên 1: Bậc bão hòa `sat` lớn nhất.
     2. Phá hòa 1: Số đỉnh kề **chưa tô màu** (`uncolored_deg`) lớn nhất — vì tô đỉnh này sẽ tạo ra ảnh hưởng lan truyền ràng buộc lên nhiều đỉnh chưa tô nhất.
     3. Phá hòa 2: Số màu khả dụng `available_count` nhỏ nhất (MRV).
     4. Phá hòa 3: Chỉ số đỉnh `v` nhỏ nhất.
