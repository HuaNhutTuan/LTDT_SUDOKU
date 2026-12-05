# KỊCH BẢN THUYẾT TRÌNH: QUY TRÌNH XÂY DỰNG GIAO DIỆN ỨNG DỤNG
## ĐỀ TÀI: GIẢI TRÒ CHƠI SUDOKU BẰNG THUẬT TOÁN TÔ MÀU ĐỒ THỊ (KHOA CNTT - HCMUE)

- **Nội dung phụ trách:** Phần 3 - Quy trình xây dựng giao diện ứng dụng.

## PHẦN I: DẪN NHẬP & KIẾN TRÚC NỀN TẢNG (SLIDE 1 - SLIDE 4)

### Slide 1: Định vị Bố cục Trình bày
Xin kính chào Thầy và các bạn. Sau khi đã nắm được cơ sở lý thuyết mô hình hóa bàn cờ ở Phần 1 và nguyên lý của ba giải thuật tô màu ở Phần 2, câu hỏi tiếp theo đặt ra là: Làm thế nào để người dùng có thể quan sát trực tiếp quá trình thuật toán chọn đỉnh, gán màu, cắt tỉa nhánh và quay lui ngay trên đồ thị?

Để trả lời câu hỏi đó, nhóm chúng em bước sang Phần 3: trình bày cơ chế vận hành bên dưới giao diện ứng dụng và cách tầng đồ họa tương tác với các cấu trúc dữ liệu đồ thị theo thời gian thực.

### Slide 2: Mở đầu Phần Xây dựng Giao diện
Mục tiêu của nhóm khi thiết kế chương trình không dừng lại ở một bàn cờ điền số tĩnh, mà là xây dựng một môi trường mô phỏng trực quan: nơi mỗi thao tác chuột của người chơi hay mỗi bước duyệt của máy tính đều phản ánh tức thì sự biến đổi trạng thái của đồ thị 81 đỉnh và 810 cạnh.

### Slide 3: Cơ chế Vận hành & Tách biệt Kiến trúc
Để hệ thống vận hành trơn tru trên cả nền tảng cửa sổ máy tính lẫn trình duyệt web, chương trình được chia thành hai tầng độc lập giao tiếp với nhau qua các lời gọi hàm:

Toàn bộ cấu trúc toán học của đồ thị và ba bộ giải Welsh-Powell, DSATUR cùng Quay lui được đóng gói hoàn toàn ở tầng lõi. Tầng giao diện bên ngoài đóng vai trò là lớp quan sát: khi người dùng tương tác, giao diện chỉ gửi chỉ số đỉnh xuống tầng lõi để xử lý, sau đó nhận lại mảng trạng thái màu để vẽ lên màn hình. Nhờ cấu trúc này, khi người dùng khởi chạy ứng dụng qua tệp thực thi, toàn bộ đồ thị được dựng sẵn trong bộ nhớ và sẵn sàng phản hồi ngay lập tức.

### Slide 4: Luồng Triển khai 4 Bước Kỹ thuật
Quá trình xây dựng giao diện này vận hành như một dây chuyền gồm bốn bài toán nối tiếp nhau:

Đầu tiên là bài toán chuyển đổi cấu trúc đồ thị trừu tượng trong bộ nhớ thành tọa độ điểm ảnh trên màn hình. Tiếp theo là cơ chế tính toán nhanh các chỉ số đỉnh và kiểm tra ràng buộc màu ngay khi có thao tác nhập liệu. Bước thứ ba là giải quyết bài toán dẫn truyền từng bước chạy của thuật toán đệ quy ra màn hình mà không làm treo cửa sổ. Và cuối cùng là tích hợp thuật toán tự động tạo đề bài chuẩn cùng bộ suy diễn gợi ý nước đi cho người chơi. Sau đây, chúng ta cùng đi vào cách vận hành cụ thể của từng bước.

## PHẦN II: CƠ CHẾ VẬN HÀNH & HOẠT ĐỘNG THUẬT TOÁN (SLIDE 5 - SLIDE 10)

### Slide 5: Bước 1 - Thuật toán Ánh xạ Tọa độ & Truy xuất Lân cận
Ở bước đầu tiên, thách thức lớn nhất là đồ thị của chúng ta có tới 810 cạnh nối. Nếu vẽ toàn bộ 810 đoạn thẳng này lên màn hình thì bàn cờ sẽ bị che khuất hoàn toàn. Do đó, giao diện thay thế việc vẽ cạnh tĩnh bằng thuật toán truy xuất và làm sáng vùng lân cận động:

Khi người dùng nhấp chuột vào một vị trí bất kỳ trên khung vẽ, chương trình lấy tọa độ điểm ảnh (x, y) trừ đi phần lề rồi chia nguyên cho kích thước một ô là 52 pixel để xác định chỉ số hàng r và cột c. Từ tọa độ hai chiều này, thuật toán nhân hàng với 9 rồi cộng cột (v = 9*r + c) để quy đổi tức thì về chỉ số đỉnh v trong mảng một chiều từ 0 đến 80.

Ngay khi xác định được đỉnh v đang chọn, thay vì dùng vòng lặp quét lại cả 81 ô trên bàn cờ để kiểm tra xem ô nào cùng hàng, cùng cột hay cùng khối 3x3, hàm vẽ giao diện truy cập thẳng vào danh sách kề tại vị trí v đã được khởi tạo sẵn từ đầu. Vì mọi đỉnh đều kết nối cố định với đúng 20 đỉnh khác, chương trình chỉ cần đẩy 20 chỉ số đó vào một tập hợp băm và đổi màu nền của chúng. Nhờ vậy, thao tác định vị phạm vi ràng buộc trên giao diện luôn hoàn tất trong thời gian hằng số O(1).

### Slide 6: Bước 2 - Thuật toán Cập nhật Thông số Đỉnh Thời gian thực
Sau khi đã định vị được 20 đỉnh kề, mỗi khi người dùng chọn một ô hoặc điền thêm một con số, bảng thông số bên phải màn hình phải tính toán ngay lập tức xem xung quanh đỉnh đó đã bị chiếm bao nhiêu màu và còn lại những lựa chọn nào hợp lệ.

Nếu ở mỗi lần nhấp chuột, giao diện lại phải duyệt lại từ đầu và đếm thủ công thì tốc độ phản hồi sẽ bị chậm khi mô phỏng liên tục. Để tối ưu, nhóm áp dụng hai kỹ thuật lưu trữ trạng thái động:

Trên bản máy tính, mỗi đỉnh đi kèm một tập hợp băm lưu các màu đã xuất hiện quanh nó. Khi một đỉnh vừa nhận màu mới, thuật toán chỉ lan truyền thông tin sang đúng 20 đỉnh kề của nó để bổ sung màu đó vào tập hợp; kích thước của tập hợp chính là bậc bão hòa hiện tại.

Đặc biệt trên bản Web, toàn bộ các màu xung quanh một đỉnh được nén vào một biến nguyên 10-bit duy nhất thông qua phép dịch bit: mỗi khi lân cận có màu c, chương trình bật bit thứ c lên 1. Lúc này, để lấy bậc bão hòa, máy tính chỉ cần đếm số lượng bit 1 trong biến nguyên đó bằng thuật toán xóa bit thấp nhất của Brian Kernighan. Đồng thời, chỉ cần thực hiện một phép đảo bit kết hợp phép AND với mặt nạ 9 màu, giao diện trích xuất được ngay lập tức danh sách các màu ứng viên còn lại để hiển thị cho người dùng trong một chu kỳ lệnh duy nhất.

### Slide 7: Bước 2 (tiếp) - Cơ chế Kiểm tra Hợp lệ Hai Tầng
Tiếp theo đó, mỗi khi người chơi gõ một phím số từ 1 đến 9 vào ô đang chọn, hệ thống kiểm tra lỗi sẽ tự động kích hoạt theo hai tầng bảo vệ liên tiếp:

Ở tầng thứ nhất, thuật toán chỉ rà soát qua đúng 20 đỉnh trong danh sách kề của ô vừa điền. Nếu phát hiện bất kỳ đỉnh kề nào đang mang cùng giá trị màu, hệ thống lập tức đối chiếu chỉ số hàng và cột để kết luận vi phạm xảy ra trên hàng, cột hay khối con; đồng thời tính tọa độ tâm của hai ô đó để vẽ một tia nối trực tiếp trên lớp đồ họa vector đè lên bàn cờ, chỉ rõ cạnh đồ thị nào đang bị xung đột.

Tuy nhiên, trong thực tế có những nước đi hoàn toàn không trùng màu với 20 đỉnh kề hiện tại nhưng lại âm thầm khóa chặt các bước đi sau, đẩy bàn cờ vào ngõ cụt vô nghiệm. Để xử lý tình huống này, ngay khi nước đi vượt qua tầng thứ nhất, tầng thứ hai sẽ sao chép mảng màu hiện tại và chạy ngầm thuật toán quay lui kết hợp chọn đỉnh có miền giá trị nhỏ nhất với ngưỡng dừng sớm là 2 nghiệm. Nếu bộ đếm trả về kết quả bằng 0, giao diện lập tức phát tín hiệu cảnh báo bế tắc ngầm và gợi ý hoàn tác ngay lập tức trước khi người chơi lún sâu vào nhánh sai.

### Slide 8: Bước 3 - Cơ chế Hoạt họa Đệ quy Không gây Nghẽn Luồng
Bước sang bước thứ ba, chúng ta giải quyết bài toán cốt lõi nhất của phần giao diện: Làm thế nào để chiếu chậm từng bước thử - sai của thuật toán đệ quy lên màn hình?

Về bản chất, giao diện đồ họa hoạt động trên một luồng sự kiện duy nhất. Nếu chúng ta gọi thẳng hàm đệ quy quay lui hoặc dùng lệnh tạm dừng hệ thống (sleep), luồng giao diện sẽ bị khóa cứng cho đến khi toàn bộ bàn cờ giải xong; cửa sổ sẽ bị đơ và người dùng không thể thấy quá trình chuyển màu từng ô hay bấm nút tạm dừng.

Để tháo gỡ nút thắt này, nhóm chuyển đổi hàm đệ quy giải đồ thị thành một bộ sinh bất đồng bộ (Generator). Bên trong hàm đệ quy, ngay tại thời điểm thuật toán chọn đỉnh có bậc bão hòa cao nhất và gán thử một màu — hoặc ngay tại thời điểm thuật toán xóa màu về 0 để quay lui — hàm sẽ phát ra một tín hiệu yield chứa loại hành động, chỉ số đỉnh và màu sắc. Lệnh yield này đóng băng toàn bộ ngăn xếp đệ quy cùng các biến cục bộ ngay tại dòng đó và trả quyền điều khiển về cho luồng giao diện.

Ở phía giao diện, một bộ hẹn giờ lặp lại sẽ rút ra đúng một bước từ bộ sinh sau mỗi khoảng thời gian trễ do người dùng điều chỉnh trên thanh trượt, tiến hành tô sáng ô vừa thay đổi, cộng dồn bộ đếm số bước cùng số lần quay lui, rồi mới đặt lịch gọi bước kế tiếp. Nhờ cách vận hành này, thuật toán và giao diện nhường quyền cho nhau nhịp nhàng ở tốc độ 60 khung hình/giây.

### Slide 9: Bước 3 (tiếp) - Cơ chế Dựng Cây Tìm kiếm & Tua ngược Trạng thái
Để giúp người xem quan sát sâu hơn vào bên trong hộp đen của thuật toán, tại mỗi nhịp mà bộ sinh phát ra tín hiệu, giao diện Web đồng bộ hóa ba khu vực phân tích:

Đầu tiên là thanh xếp hạng ưu tiên: sau mỗi lần một ô nhận màu mới, giao diện tự động sắp xếp lại danh sách các đỉnh chưa tô theo bộ khóa bốn tiêu chí của DSATUR — ưu tiên bậc bão hòa lớn nhất, tiếp theo là số đỉnh kề chưa tô nhiều nhất, rồi đến miền màu hẹp nhất — để đẩy đỉnh nguy cấp nhất lên đầu hàng đợi.

Tiếp theo là sơ đồ cây tìm kiếm: mỗi phép thử gán màu sẽ sinh ra một nút con mới trên cây. Ngay sau khi gán màu cho một đỉnh, thuật toán thực hiện bước Kiểm tra tiến (Forward Checking) bằng cách rà qua 20 đỉnh kề chưa tô của nó. Nếu phát hiện bất kỳ đỉnh kề nào bị cạn sạch màu hợp lệ (hoặc vượt quá cận sắc số hiện tại), thuật toán lập tức cắt bỏ nhánh đó và đánh dấu màu Cam mà không cần gọi đệ quy sâu hơn. Nếu mọi màu thử đều thất bại, nút đó chuyển sang màu Đỏ và lùi về nút cha.

Điểm đặc biệt trong cách vận hành của cây này là tại mỗi nút, chương trình đều lưu kèm một bản chụp mảng 81 màu của bàn cờ tại đúng khoảnh khắc đó. Nhờ vậy, khi người dùng nhấp chuột vào bất kỳ nhánh màu Đỏ nào trên cây, giao diện sẽ nạp lại bản chụp đó lên bàn cờ chính và chỉ rõ đỉnh kề nào đã bị triệt tiêu hết miền màu. Song song đó, con trỏ trạng thái cũng tự động làm sáng dòng lệnh tương ứng trong bảng mã giả để người xem đối chiếu trực tiếp giữa lý thuyết và thực thi.

### Slide 10: Bước 4 - Thuật toán Đục lỗ Đối xứng & Suy diễn Gợi ý
Ở bước thứ tư — cũng là bước cuối cùng trong quy trình xây dựng các mô-đun giao diện — nhóm tích hợp hai thuật toán tự động hóa phục vụ trải nghiệm người dùng:

Thứ nhất là quy trình tự động tạo đề bài mới khi người dùng chọn một trong bốn mức độ khó. Để tạo nhanh một bàn cờ gốc hoàn chỉnh, thuật toán nhận thấy ba khối 3x3 nằm trên đường chéo chính (khối đầu, khối giữa và khối cuối) hoàn toàn độc lập và không có bất kỳ cạnh nối nào với nhau. Vì vậy, chương trình chỉ cần xáo trộn ngẫu nhiên bộ số từ 1 đến 9 để điền thẳng vào 27 đỉnh này trong thời gian O(1), rồi mới chạy thuật toán quay lui để điền nốt 54 đỉnh còn lại.

Sau khi có bàn cờ đầy đủ, để đề bài mang tính đối xứng thẩm mỹ, thuật toán ghép mỗi đỉnh v với đỉnh đối xứng tâm của nó qua ô chính giữa theo công thức bù 80 (tức cặp đỉnh v và 80 trừ v). Chương trình lần lượt chọn ngẫu nhiên từng cặp đối xứng, tạm xóa màu của cả hai ô về 0 rồi gọi bộ đếm nghiệm với giới hạn dừng là 2. Nếu bàn cờ vẫn giữ nguyên đúng 1 nghiệm duy nhất thì phép xóa được chấp nhận; ngược lại nếu phát sinh nghiệm thứ hai làm đề bài bị đa nghiệm, chương trình lập tức khôi phục lại cặp số vừa xóa và thử cặp khác cho đến khi đạt số lượng ô gợi ý của cấp độ.

Thứ hai là cơ chế vận hành của nút Gợi ý nước đi: thay vì lấy đáp án có sẵn để điền vào ô trống, hệ thống chạy một bộ suy diễn ba tầng giống tư duy con người. Đầu tiên, nó quét tìm những đỉnh đã có bậc bão hòa bằng 8 — nghĩa là 20 đỉnh kề đã khóa mất 8 màu và chỉ còn duy nhất 1 màu điền được ngay. Nếu không có, thuật toán chuyển sang tầng hai: duyệt qua từng nhóm 9 đỉnh đôi một nối với nhau (từng hàng, cột hoặc khối) để tìm xem có màu nào chỉ còn xuất hiện được ở duy nhất một vị trí trống trong nhóm đó hay không. Nếu đề bài quá khó phải sang tầng thứ ba, hệ thống sẽ tìm các cặp đỉnh chia sẻ cùng hai màu độc quyền để loại trừ miền giá trị, hoặc chỉ ra đỉnh đang có bậc bão hòa cao nhất để định hướng cho người chơi.

Phần cuối cùng của mục quy trình xây dựng giao diện là cách ghép nối các mô-đun trên thành một chỉnh thể thống nhất.

## PHẦN III: TỔNG HỢP BỐ CỤC & KẾT LUẬN (SLIDE 11 - SLIDE 12)

### Slide 11: Sự Phối hợp Vận hành giữa Ba Phân khu
Khi đưa toàn bộ bốn bước kỹ thuật vừa rồi lên màn hình chính, ứng dụng vận hành theo một luồng tương tác khép kín từ trái sang phải:

Mọi thao tác khởi tạo dữ liệu ở phân khu bên trái — như nạp đề từ kho 40 bản đồ chuẩn, bật bộ lọc soi màu hay kích hoạt một trong ba giải thuật tô màu — sẽ truyền dữ liệu trực tiếp vào mô hình đồ thị ở phân khu trung tâm.

Mỗi sự thay đổi trạng thái màu trên lưới 81 đỉnh ở trung tâm lại lập tức kích hoạt tín hiệu cập nhật sang phân khu bên phải, làm mới đồng thời bảng thông số đỉnh, cây tìm kiếm quay lui và bảng mã giả thực thi.

### Slide 12: Tổng kết Quy trình Giao diện & Chuyển giao Phần 4
Tóm lại, thông qua quy trình bốn bước thiết kế trên, nhóm đã giải quyết trọn vẹn bài toán trực quan hóa Lý thuyết đồ thị lên giao diện ứng dụng: vừa đảm bảo tốc độ truy vấn vùng lân cận và kiểm tra lỗi trong thời gian hằng số O(1) nhờ cấu trúc tập băm và mặt nạ bit, vừa đảm bảo hoạt họa đệ quy mượt mà nhờ cơ chế bộ sinh bất đồng bộ.

Ngay sau đây, em xin nhường lời sang Phần 4 để hướng dẫn sử dụng và trình diễn trực tiếp các chức năng trên giao diện ứng dụng!
