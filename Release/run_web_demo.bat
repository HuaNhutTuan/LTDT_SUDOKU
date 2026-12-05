@echo off
chcp 65001 >nul
title Website Sudoku Graph Lab & Game (PC & Mobile)
echo =======================================================================
echo   SUDOKU GRAPH LAB ^& GAME - WEBSITE MÁY TÍNH ^& ĐIỆN THOẠI
echo =======================================================================
echo.
where python >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    python "%~dp0..\run_web_demo.py"
) else (
    echo Đang mở trực tiếp tệp index.html trên trình duyệt mặc định...
    start "" "%~dp0..\index.html"
)
