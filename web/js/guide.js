/**
 * =========================================================================
 * MỤC 2: HƯỚNG DẪN CHƠI & NGUYÊN LÝ VẬN HÀNH THUẬT TOÁN TÔ MÀU ĐỒ THỊ
 * Tích hợp bàn cờ mô phỏng 20 đỉnh kề & bậc bão hòa DSATUR tương tác trực tiếp
 * =========================================================================
 */

let guideGraph = null;
let guideColors = [];
let guideSelectedVertex = 40; // Ô tâm (Hàng 5, Cột 5) mặc định

function initGuideSection() {
    const root = document.getElementById("guide-root");
    if (!root) return;

    root.innerHTML = `
        <div class="card" style="background: linear-gradient(135deg, #1e3a8a, #4c1d95); color: #ffffff; border: none; padding: 1.4rem 1.5rem;">
            <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
                <div>
                    <span class="badge" style="background: rgba(255,255,255,0.2); color: #fff; margin-bottom: 0.4rem;">MỤC 2 &bull; CẨM NANG TOÀN DIỆN</span>
                    <h2 style="font-size: 1.4rem; font-weight: 800;">📖 Hướng Dẫn Giải Sudoku &amp; Nguyên Lý Thuật Toán Đồ Thị</h2>
                    <p style="font-size: 0.86rem; opacity: 0.9; margin-top: 0.25rem;">
                        Tìm hiểu từ luật chơi cơ bản, kỹ thuật suy luận của con người cho đến cách máy tính giải Sudoku bằng Lý thuyết Đồ thị.
                    </p>
                </div>
                <button class="btn btn-warning" style="color: #0f172a; font-weight: 800;" onclick="enterGameMode('dsatur')">
                    🔬 Thực Hành Ngay Với DSATUR ➔
                </button>
            </div>
        </div>

        <!-- Thanh Tabs chuyển chương hướng dẫn -->
        <div class="guide-tabs-bar" role="tablist">
            <button class="guide-tab-btn active" id="gtab-basics" onclick="switchGuideInnerTab('basics')">
                🎯 1. Cách Giải Sudoku
            </button>
            <button class="guide-tab-btn" id="gtab-graph" onclick="switchGuideInnerTab('graph')">
                🕸️ 2. Mô Hình Đồ Thị (Tương Tác)
            </button>
            <button class="guide-tab-btn" id="gtab-algorithms" onclick="switchGuideInnerTab('algorithms')">
                ⚙️ 3. Thuật Toán Vận Hành Ra Sao?
            </button>
            <button class="guide-tab-btn" id="gtab-controls" onclick="switchGuideInnerTab('controls')">
                📱 4. Thao Tác PC &amp; Điện Thoại
            </button>
        </div>

        <!-- TAB 1: CÁCH GIẢI SUDOKU -->
        <div class="guide-panel active" id="gpanel-basics">
            <div class="card">
                <div class="card-header">
                    <span>📐 Luật Chơi Cốt Lõi Của Sudoku Chuẩn 9×9</span>
                </div>
                <p style="font-size: 0.88rem; line-height: 1.6; color: var(--text-secondary);">
                    Bàn cờ Sudoku chuẩn gồm <b>81 ô vuông</b> chia thành 9 hàng ngang, 9 cột dọc và 9 khối vuông con <b>3×3</b> (được kẻ viền đậm). Một số ô đã có sẵn chữ số đề bài (gọi là <i>Clues</i>). Nhiệm vụ của người chơi là điền các chữ số từ <b>1 đến 9</b> vào toàn bộ các ô trống sao cho thỏa mãn <b>Quy tắc 3 Không Trùng</b>:
                </p>
                <div class="guide-grid-3" style="margin-top: 0.85rem;">
                    <div class="stat-box" style="border-left: 4px solid #0284c7;">
                        <div style="font-weight: 800; font-size: 0.9rem; margin-bottom: 0.25rem;">1. Không trùng Hàng ngang</div>
                        <p style="font-size: 0.8rem; color: var(--text-muted); line-height: 1.45;">Mỗi hàng ngang (từ Hàng 1 đến Hàng 9) phải chứa đủ các số từ 1 đến 9, mỗi số xuất hiện đúng 1 lần.</p>
                    </div>
                    <div class="stat-box" style="border-left: 4px solid #7c3aed;">
                        <div style="font-weight: 800; font-size: 0.9rem; margin-bottom: 0.25rem;">2. Không trùng Cột dọc</div>
                        <p style="font-size: 0.8rem; color: var(--text-muted); line-height: 1.45;">Mỗi cột dọc (từ Cột 1 đến Cột 9) phải chứa đủ các số từ 1 đến 9, không có hai ô nào trùng số.</p>
                    </div>
                    <div class="stat-box" style="border-left: 4px solid #0d9488;">
                        <div style="font-weight: 800; font-size: 0.9rem; margin-bottom: 0.25rem;">3. Không trùng Khối 3×3</div>
                        <p style="font-size: 0.8rem; color: var(--text-muted); line-height: 1.45;">Mỗi vùng khối vuông 3×3 cũng phải chứa trọn vẹn các chữ số từ 1 đến 9 mà không lặp lại.</p>
                    </div>
                </div>
                <p style="font-size: 0.82rem; color: var(--text-muted); margin-top: 0.75rem;">
                    <i>💡 Mở rộng trên Website:</i> Ngoài bàn cờ 9×9 cổ điển, bạn còn có thể thử sức với <b>4×4 Mini</b> (điền số 1..4), <b>6×6 Vừa</b> (điền số 1..6) và biến thể <b>9×9 Đường chéo ✕</b> (bổ sung luật 2 đường chéo chính cũng không được trùng số!).
                </p>
            </div>

            <div class="card">
                <div class="card-header">
                    <span>🧠 4 Kỹ Thuật Giải Sudoku Hiệu Quả Dành Cho Người Chơi</span>
                </div>
                <div class="guide-grid-2">
                    <div class="algo-step-item">
                        <div class="algo-step-num">1</div>
                        <div>
                            <b>Ứng viên Duy nhất của Ô (Naked Single):</b><br>
                            Nhìn vào một ô trống và kiểm tra tất cả các số đã xuất hiện trên cùng Hàng, Cột và Khối 3×3 của nó. Nếu đã có đủ <b>8 con số khác nhau</b> xung quanh chặn lại, thì con số thứ 9 còn sót lại chính là đáp án chắc chắn 100% cho ô đó!
                        </div>
                    </div>
                    <div class="algo-step-item">
                        <div class="algo-step-num">2</div>
                        <div>
                            <b>Vị trí Duy nhất trong Vùng (Hidden Single):</b><br>
                            Xét một Khối 3×3 (hoặc một Hàng/Cột) đang thiếu số <code>k</code>. Hãy dùng các số <code>k</code> ở các hàng/cột lân cận để "chiếu" loại trừ. Nếu chỉ còn duy nhất 1 ô trống trong khối không bị chặn số <code>k</code>, ô đó bắt buộc phải điền <code>k</code>!
                        </div>
                    </div>
                    <div class="algo-step-item">
                        <div class="algo-step-num">3</div>
                        <div>
                            <b>Ghi chú Nháp 2 Lớp (Góc &amp; Giữa):</b><br>
                            Ở các màn Trung bình và Khó, hãy bật chế độ <b>📐 Nháp Góc</b> (ghi nhớ một số chỉ nằm ở 2 ô trong khối) hoặc <b>🎯 Nháp Giữa</b> (liệt kê các ứng viên có thể điền vào 1 ô). Khi bạn điền số chính thức, hệ thống sẽ tự động xóa số nháp trùng ở các ô liên quan!
                        </div>
                    </div>
                    <div class="algo-step-item">
                        <div class="algo-step-num">4</div>
                        <div>
                            <b>Cặp Số Độc Quyền (Naked Pair) &amp; Chỉ Hướng (Pointing Pair):</b><br>
                            Nếu 2 ô trống trong cùng một hàng/khối chỉ chứa đúng cùng 2 ứng viên (ví dụ <code>{4, 7}</code>), hai số 4 và 7 chắc chắn thuộc về 2 ô này — bạn có thể gạch bỏ 4 và 7 khỏi mọi ô trống khác trong hàng/khối đó!
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- TAB 2: MÔ HÌNH ĐỒ THỊ TƯƠNG TÁC -->
        <div class="guide-panel" id="gpanel-graph">
            <div class="card">
                <div class="card-header">
                    <span>🕸️ Bàn Cờ Sudoku Thực Chất Là Một Đồ Thị Như Thế Nào?</span>
                </div>
                <p style="font-size: 0.86rem; line-height: 1.6; color: var(--text-secondary); margin-bottom: 0.9rem;">
                    Trong Toán học Rời rạc và Lý thuyết Đồ thị, trò chơi Sudoku 9×9 được ánh xạ chính xác 1-1 thành bài toán <b>Tô màu đỉnh đồ thị <code>G = (V, E)</code></b> mở rộng từ các đỉnh tiền tô màu (<i>Pre-coloring Extension</i>):
                </p>
                <div style="overflow-x: auto;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Thành phần trên Bàn cờ Sudoku</th>
                                <th>Ánh xạ sang Đồ thị vô hướng G = (V, E)</th>
                                <th>Tính chất Toán học</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><b>81 ô vuông</b> tại hàng r, cột c (0..8)</td>
                                <td><b>Tập 81 đỉnh V</b> (chỉ số đỉnh <code>v = 9r + c</code>)</td>
                                <td>|V| = 81 đỉnh</td>
                            </tr>
                            <tr>
                                <td><b>Luật không trùng số</b> (cùng Hàng, Cột, Khối 3×3)</td>
                                <td><b>Tập cạnh vô hướng E</b> nối 2 ô có ràng buộc trực tiếp</td>
                                <td>|E| = (81 × 20) / 2 = <b>810 cạnh</b></td>
                            </tr>
                            <tr>
                                <td><b>Các ô liên quan trực tiếp</b> tới 1 ô bất kỳ</td>
                                <td><b>Bậc của đỉnh deg(v)</b> = 8 (hàng) + 8 (cột) + 4 (khối)</td>
                                <td>Đồ thị chính quy bậc 20 (<b>20-regular</b>)</td>
                            </tr>
                            <tr>
                                <td><b>Chữ số điền vào ô {1, 2, ..., 9}</b></td>
                                <td><b>Bộ 9 màu sắc phân biệt</b> (hai đỉnh kề nhau khác màu)</td>
                                <td>27 Clique K₉ ➔ Sắc số <b>χ(G) = 9</b></td>
                            </tr>
                            <tr>
                                <td><b>Các số đề bài cho sẵn (Clues)</b></td>
                                <td><b>Tập đỉnh tiền tô màu cố định V' ⊂ V</b></td>
                                <td>Bài toán Pre-coloring Extension (NP-Complete)</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- BÀN CỜ TƯƠNG TÁC TRỰC TIẾP TRONG HƯỚNG DẪN -->
            <div class="card">
                <div class="card-header">
                    <span>👆 Thử Chạm Vào Bất Kỳ Ô Nào Bên Dưới Để Xem 20 Đỉnh Kề &amp; Bậc Bão Hòa!</span>
                </div>
                <div class="guide-demo-layout">
                    <div>
                        <div class="guide-mini-board" id="guide-interactive-grid"></div>
                    </div>
                    <div id="guide-interactive-explain" style="display: flex; flex-direction: column; gap: 0.65rem;">
                        <!-- Cập nhật động khi user bấm chọn ô -->
                    </div>
                </div>
            </div>
        </div>

        <!-- TAB 3: CÁCH CÁC THUẬT TOÁN VẬN HÀNH TRONG GAME -->
        <div class="guide-panel" id="gpanel-algorithms">
            <!-- Thuật toán 1: Welsh-Powell -->
            <div class="card" style="border-left: 4px solid #f59e0b;">
                <div class="card-header">
                    <span>1️⃣ Thuật Toán Welsh-Powell (Tham Lam Theo Bậc Tĩnh – 1967)</span>
                    <span class="badge badge-medium">Đối chứng cơ sở</span>
                </div>
                <p style="font-size: 0.86rem; line-height: 1.55; color: var(--text-secondary);">
                    <b>Welsh-Powell</b> là thuật toán tô màu đồ thị cổ điển dựa trên thứ tự bậc cố định của đỉnh. Trong game, thuật toán vận hành qua các bước:
                </p>
                <div class="algo-step-list">
                    <div class="algo-step-item">
                        <div class="algo-step-num">1</div>
                        <div><b>Sắp xếp tĩnh một lần duy nhất:</b> Thu thập toàn bộ các đỉnh chưa có màu và sắp xếp giảm dần theo bậc <code>deg(v)</code> (kèm phá hòa theo số đỉnh kề đã có số ban đầu).</div>
                    </div>
                    <div class="algo-step-item">
                        <div class="algo-step-num">2</div>
                        <div><b>Tô màu tham lam tuần tự (First-Fit):</b> Đi qua từng đỉnh theo danh sách cố định, chọn màu nhỏ nhất trong <code>{1..9}</code> chưa xuất hiện ở 20 đỉnh kề để điền ngay.</div>
                    </div>
                    <div class="algo-step-item">
                        <div class="algo-step-num">3</div>
                        <div><b>Vì sao dễ gặp Bế tắc (Deadlock) trên Sudoku?</b> Vì mọi đỉnh trong đồ thị Sudoku đều có cùng bậc <code>deg(v) = 20</code> (đồ thị chính quy), thứ tự sắp xếp tĩnh không phản ánh được những ô đang bị thu hẹp lựa chọn trong lúc giải. Khi một bước tô tham lam vô tình lấy mất màu cần thiết của ô phía sau và thuật toán <b>không có cơ chế quay lui sửa sai</b>, nó sẽ kẹt cứng tại một ô hết sạch cả 9 màu!</div>
                    </div>
                </div>
            </div>

            <!-- Thuật toán 2: DSATUR -->
            <div class="card" style="border-left: 4px solid #7c3aed;">
                <div class="card-header">
                    <span>2️⃣ Thuật Toán DSATUR Thuần Túy (Degree of Saturation – Daniel Brélaz, 1979)</span>
                    <span class="badge badge-info">Trái tim Heuristic Đồ thị</span>
                </div>
                <p style="font-size: 0.86rem; line-height: 1.55; color: var(--text-secondary);">
                    Thay vì nhìn vào bậc tĩnh cố định, <b>DSATUR</b> định nghĩa <b>Bậc bão hòa động <code>sat(v)</code></b> là <i>số lượng màu KHÁC NHAU đang hiện diện ở 20 đỉnh kề của <code>v</code> tại thời điểm hiện tại</i>. Cách DSATUR vận hành trong game:
                </p>
                <div class="algo-step-list">
                    <div class="algo-step-item">
                        <div class="algo-step-num">1</div>
                        <div><b>Đo mức độ khẩn cấp động:</b> Ở mỗi bước, quét các ô trống để tìm đỉnh có <b>bậc bão hòa <code>sat(v)</code> lớn nhất</b>. Ví dụ: đỉnh có <code>sat(v) = 8</code> nghĩa là 20 ô kề đã dùng 8 màu khác nhau ➔ ô này chỉ còn đúng 1 màu duy nhất (chính là <i>Naked Single</i> của con người!).</div>
                    </div>
                    <div class="algo-step-item">
                        <div class="algo-step-num">2</div>
                        <div><b>Phá vỡ thế hòa (Tie-breaking):</b> Nếu nhiều ô có cùng <code>max sat(v)</code>, ưu tiên ô nối với nhiều ô trống nhất (ảnh hưởng rộng nhất) và có miền giá trị khả dụng <code>MRV</code> nhỏ nhất.</div>
                    </div>
                    <div class="algo-step-item">
                        <div class="algo-step-num">3</div>
                        <div><b>Tô màu &amp; Lan truyền tức thì:</b> Gán màu hợp lệ nhỏ nhất cho đỉnh vừa chọn, sau đó lập tức <b>cập nhật tăng bậc bão hòa</b> cho 20 đỉnh kề của nó rồi lặp lại cho tới khi kín bàn cờ.</div>
                    </div>
                    <div class="algo-step-item">
                        <div class="algo-step-num">4</div>
                        <div><b>Sức mạnh &amp; Giới hạn:</b> DSATUR thuần túy giải thành công <b>100% các đề Dễ</b> và <b>~50% đề Trung bình</b> với tốc độ cực nhanh (~3ms) mà không tốn bất kỳ bước thử - sai nào! Tuy nhiên ở đề Khó/Chuyên gia (khi mọi ô trống đều chỉ có <code>sat ≤ 7</code>, tức còn ít nhất 2 lựa chọn trở lên), việc chọn đại màu nhỏ nhất mà không quay lui vẫn có thể dẫn tới Deadlock.</div>
                    </div>
                </div>
            </div>

            <!-- Thuật toán 3: Backtrack + FC + DSATUR -->
            <div class="card" style="border-left: 4px solid #10b981;">
                <div class="card-header">
                    <span>3️⃣ Thuật Toán Backtracking + Forward Checking + DSATUR/MRV (Tối Ưu 100%)</span>
                    <span class="badge badge-easy">Giải chính xác 100% mọi đề</span>
                </div>
                <p style="font-size: 0.86rem; line-height: 1.55; color: var(--text-secondary);">
                    Đây là giải thuật mạnh nhất của hệ thống, kết hợp sự nhạy bén của <b>DSATUR/MRV</b> với <b>Kiểm tra tiến (Forward Checking)</b> và <b>Quay lui (Backtracking)</b>:
                </p>
                <div class="algo-step-list">
                    <div class="algo-step-item">
                        <div class="algo-step-num">1</div>
                        <div><b>Chọn đỉnh thông minh bằng DSATUR + MRV:</b> Luôn chọn ô trống có <code>sat(v)</code> cao nhất (ít màu khả dụng nhất <code>MRV</code>) để rẽ nhánh ít nhất có thể (nguyên lý <i>Fail-First</i>).</div>
                    </div>
                    <div class="algo-step-item">
                        <div class="algo-step-num">2</div>
                        <div><b>Kiểm tra tiến (Forward Checking):</b> Ngay sau khi thử gán màu <code>c</code> vào đỉnh <code>v</code>, thuật toán lập tức loại màu <code>c</code> khỏi miền ứng viên của 20 đỉnh kề. Nếu phát hiện bất kỳ đỉnh kề chưa tô nào bị rỗng miền màu (<code>MRV = 0</code>), thuật toán <b>cắt tỉa ngay nhánh đó</b> mà không cần đi sâu thêm!</div>
                    </div>
                    <div class="algo-step-item">
                        <div class="algo-step-num">3</div>
                        <div><b>Quay lui có định hướng (Backtracking):</b> Khi một màu thử nghiệm bị cắt tỉa, thuật toán khôi phục miền màu, thử màu ứng viên tiếp theo trong <code>C(v)</code>, hoặc lùi về đỉnh cha để đổi hướng cho tới khi tô kín hoàn chỉnh 81 đỉnh.</div>
                    </div>
                </div>

                <!-- Bảng số liệu đối sánh -->
                <div style="margin-top: 1rem; overflow-x: auto;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Giải thuật trong Game</th>
                                <th>Cơ chế chọn đỉnh</th>
                                <th>Quay lui / Cắt tỉa</th>
                                <th>Tỷ lệ giải Đề Dễ</th>
                                <th>Tỷ lệ giải Đề Khó &amp; Chuyên gia (17 số)</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><b>1. Welsh-Powell</b></td>
                                <td>Tĩnh theo bậc deg(v)=20</td>
                                <td>Không</td>
                                <td>Rất thấp (dễ Deadlock)</td>
                                <td>0% (Deadlock sớm)</td>
                            </tr>
                            <tr>
                                <td><b>2. DSATUR Thuần túy</b></td>
                                <td>Động theo max sat(v)</td>
                                <td>Không</td>
                                <td><b>100%</b> (0 quay lui)</td>
                                <td>Thấp (cần rẽ nhánh suy đoán)</td>
                            </tr>
                            <tr>
                                <td><b>3. Backtrack + FC + DSATUR</b></td>
                                <td>Động theo max sat(v) &amp; MRV</td>
                                <td>Có (Forward Checking)</td>
                                <td><b>100%</b> (~0.6 ms)</td>
                                <td><b>100% tuyệt đối</b> (~5 – 58 ms)</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div style="margin-top: 0.9rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
                    <button class="btn btn-primary btn-sm" onclick="enterGameMode('lab')">
                        ⚡ Mở Phòng Mô Phỏng Xem Từng Bước Giải
                    </button>
                    <button class="btn btn-success btn-sm" onclick="enterGameMode('race')">
                        🏁 Thi Đấu Tốc Độ Với Thuật Toán
                    </button>
                </div>
            </div>
        </div>

        <!-- TAB 4: THAO TÁC TRÊN MÁY TÍNH & ĐIỆN THOẠI -->
        <div class="guide-panel" id="gpanel-controls">
            <div class="guide-grid-2">
                <div class="card">
                    <div class="card-header">
                        <span>💻 Trên Máy Tính (PC / Laptop)</span>
                    </div>
                    <ul style="padding-left: 1.15rem; font-size: 0.85rem; line-height: 1.75; color: var(--text-secondary);">
                        <li><b>Click chuột</b> hoặc dùng <b>Phím mũi tên / W-A-S-D</b> để di chuyển giữa các ô trên bàn cờ.</li>
                        <li>Nhấn phím số <b>1 – 9</b> (hoặc bàn phím số Numpad) để điền số vào ô đang chọn.</li>
                        <li>Nhấn <b>Phím Cách (Space)</b> để chuyển nhanh giữa 3 chế độ: <i>Điền Chính ➔ Nháp Góc ➔ Nháp Giữa</i>.</li>
                        <li>Nhấn <b>Delete / Backspace / 0</b> để xóa ô đang chọn.</li>
                        <li>Nhấn <b>Phím H</b> để gọi Gia sư Gợi ý thông minh; nhấn <b>Phím X</b> để bật/tắt Kính soi X-Ray.</li>
                        <li>Nhấn <b>Ctrl + Z</b> để Hoàn tác (Undo) và <b>Ctrl + Y</b> để Làm lại (Redo).</li>
                    </ul>
                </div>

                <div class="card">
                    <div class="card-header">
                        <span>📱 Trên Điện Thoại &amp; Máy Tính Bảng</span>
                    </div>
                    <ul style="padding-left: 1.15rem; font-size: 0.85rem; line-height: 1.75; color: var(--text-secondary);">
                        <li><b>Thanh điều hướng đáy màn hình</b> cho phép chuyển 1 chạm giữa <i>Main Menu, Chế độ chơi, Hướng dẫn và Tự tạo màn chơi</i>.</li>
                        <li><b>Bàn cờ &amp; Bàn phím cảm ứng 1–9</b> luôn được ưu tiên hiển thị ngay tầm ngón tay cái không cần cuộn xa.</li>
                        <li>Chạm vào ô cần điền rồi chạm số trên <b>Numpad 1–9</b> bên dưới; chạm lại đúng số đó để xóa nhanh.</li>
                        <li>Có thể <b>Chia sẻ Link màn chơi</b> từ Máy tính sang Điện thoại (hoặc ngược lại) để mở và lưu ngay màn chơi yêu thích trên mọi thiết bị!</li>
                    </ul>
                </div>
            </div>
        </div>
    `;

    setupGuideInteractiveDemo();
}

function switchGuideInnerTab(tabKey) {
    ["basics", "graph", "algorithms", "controls"].forEach(k => {
        const btn = document.getElementById(`gtab-${k}`);
        const panel = document.getElementById(`gpanel-${k}`);
        if (btn) btn.classList.toggle("active", k === tabKey);
        if (panel) panel.classList.toggle("active", k === tabKey);
    });
}

function setupGuideInteractiveDemo() {
    guideGraph = new SudokuGraph("9x9");
    guideColors = new Array(81).fill(0);
    const sample = STARTER_SAMPLE_PUZZLES.easy;
    for (let i = 0; i < 81; i++) {
        const ch = sample[i];
        guideColors[i] = (ch >= "1" && ch <= "9") ? parseInt(ch, 10) : 0;
    }

    const gridEl = document.getElementById("guide-interactive-grid");
    if (!gridEl) return;
    gridEl.innerHTML = "";

    for (let v = 0; v < 81; v++) {
        const cell = document.createElement("div");
        cell.className = "cell";
        cell.addEventListener("click", () => {
            guideSelectedVertex = v;
            renderGuideInteractiveDemo();
        });
        gridEl.appendChild(cell);
    }

    renderGuideInteractiveDemo();
}

function renderGuideInteractiveDemo() {
    const gridEl = document.getElementById("guide-interactive-grid");
    const explainEl = document.getElementById("guide-interactive-explain");
    if (!gridEl || !explainEl || !guideGraph) return;

    const cells = gridEl.querySelectorAll(".cell");
    const sel = guideSelectedVertex;
    const [sr, sc] = guideGraph.indexToCoords(sel);
    const sbox = guideGraph.getBoxIndex(sr, sc);

    const rowSet = new Set();
    const colSet = new Set();
    const boxSet = new Set();
    for (const nbr of guideGraph.adjacencyList[sel]) {
        const t = guideGraph.edgeTypes[sel][nbr];
        if (t === "row") rowSet.add(nbr);
        else if (t === "col") colSet.add(nbr);
        else if (t === "box") boxSet.add(nbr);
    }

    cells.forEach((cell, v) => {
        cell.className = "cell";
        cell.textContent = guideColors[v] > 0 ? guideColors[v] : "";
        if (guideColors[v] > 0) cell.classList.add("precolored");

        if (v === sel) cell.classList.add("selected");
        else if (rowSet.has(v)) cell.classList.add("neighbor-row");
        else if (colSet.has(v)) cell.classList.add("neighbor-col");
        else if (boxSet.has(v)) cell.classList.add("neighbor-box");
    });

    const sat = guideGraph.getSaturationDegree(sel, guideColors);
    const avail = guideGraph.getAvailableColors(sel, guideColors);
    const usedColors = [];
    const mask = guideGraph.getUsedColorMask(sel, guideColors);
    for (let c = 1; c <= 9; c++) {
        if ((mask & (1 << c)) !== 0) usedColors.push(c);
    }

    explainEl.innerHTML = `
        <div class="stat-grid">
            <div class="stat-box">
                <div class="stat-label">Đỉnh đang chọn</div>
                <div class="stat-value">v = 9×${sr} + ${sc} = ${sel}</div>
            </div>
            <div class="stat-box">
                <div class="stat-label">Vị trí trên bàn cờ</div>
                <div class="stat-value">Hàng ${sr + 1}, Cột ${sc + 1} (Khối ${sbox + 1})</div>
            </div>
            <div class="stat-box">
                <div class="stat-label">Tổng số đỉnh kề deg(v)</div>
                <div class="stat-value">8 + 8 + 4 = 20 đỉnh</div>
            </div>
            <div class="stat-box">
                <div class="stat-label">Bậc bão hòa sat(v)</div>
                <div class="stat-value">${sat} màu kề nhau</div>
            </div>
        </div>
        <div style="font-size: 0.82rem; line-height: 1.55; background: var(--bg-tertiary); padding: 0.75rem; border-radius: var(--radius-sm); border: 1px solid var(--border-thin);">
            <div>🔵 <b>8 đỉnh cùng Hàng ${sr + 1}</b> + 🟣 <b>8 đỉnh cùng Cột ${sc + 1}</b> + 🟢 <b>4 đỉnh còn lại trong Khối ${sbox + 1}</b> = <b>Đúng 20 đỉnh kề</b>!</div>
            <div style="margin-top: 0.4rem;">
                &bull; <b>Các màu đã bị 20 đỉnh kề chiếm giữ:</b> ${usedColors.length > 0 ? `{ ${usedColors.join(", ")} }` : "Chưa có"}<br>
                &bull; <b>Miền màu hợp lệ C(v) còn lại:</b> ${guideColors[sel] > 0 ? `Ô này là đỉnh tiền tô màu cố định (Số ${guideColors[sel]})` : `<b style="color: var(--accent);">{ ${avail.join(", ")} }</b> (MRV = ${avail.length} lựa chọn)`}
            </div>
        </div>
    `;
}
