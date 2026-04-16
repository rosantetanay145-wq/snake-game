@echo off
chcp 65001 >nul
echo ==========================================
echo     贪吃蛇游戏服务器启动脚本
echo ==========================================
echo.
echo 正在启动服务器...
echo.

REM 检查Python是否安装
python --version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未检测到Python，请先安装Python 3.x
    pause
    exit /b 1
)

echo [OK] Python已安装
python --version
echo.

REM 启动HTTP服务器
echo 正在启动HTTP服务器，端口8080...
echo 游戏地址: http://localhost:8080
echo.
echo 按Ctrl+C停止服务器
echo ==========================================
echo.

python -m http.server 8080
