"""
Khởi chạy Website Sudoku Graph Lab & Game (Tương thích Máy tính & Điện thoại).
Hỗ trợ chạy máy chủ HTTP nội bộ để truy cập trên cả PC (localhost) và Điện thoại cùng mạng Wi-Fi,
hoặc mở trực tiếp tệp index.html độc lập (chuẩn GitHub Pages).
"""

import os
import sys
import socket
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


def get_lan_ip() -> str:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))
            return s.getsockname()[0]
    except Exception:
        return "127.0.0.1"


def find_free_port(preferred: int = 8000) -> int:
    for port in range(preferred, preferred + 20):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            if s.connect_ex(("127.0.0.1", port)) != 0:
                return port
    return 0


def main() -> None:
    root_dir = os.path.dirname(os.path.abspath(__file__))
    index_path = os.path.join(root_dir, "index.html")

    if not os.path.exists(index_path):
        print(f"Lỗi: Không tìm thấy tệp {index_path}")
        sys.exit(1)

    if "--file" in sys.argv:
        webbrowser.open(f"file:///{os.path.abspath(index_path)}")
        return

    port = find_free_port(8000)
    lan_ip = get_lan_ip()
    handler = partial(SimpleHTTPRequestHandler, directory=root_dir)
    server = ThreadingHTTPServer(("0.0.0.0", port), handler)

    local_url = f"http://localhost:{port}"
    mobile_url = f"http://{lan_ip}:{port}"

    print("=" * 72)
    print("  SUDOKU GRAPH LAB & GAME - WEBSITE MÁY TÍNH & ĐIỆN THOẠI")
    print("=" * 72)
    print(f"  [Máy tính PC]   : {local_url}")
    print(f"  [Điện thoại LAN]: {mobile_url}  (cùng mạng Wi-Fi)")
    print("  Nhấn Ctrl+C để dừng máy chủ.")
    print("=" * 72)

    webbrowser.open(local_url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nĐã dừng máy chủ Website.")
        server.server_close()


if __name__ == "__main__":
    main()
