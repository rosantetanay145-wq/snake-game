@echo off
chcp 65001 >nul
echo ==========================================
echo       贪吃蛇游戏启动器
echo ==========================================
echo.

REM 检查服务器是否已经在运行
powershell -Command "try { $r = Invoke-WebRequest -Uri 'http://127.0.0.1:8080' -TimeoutSec 2 -UseBasicParsing; exit 0 } catch { exit 1 }"
if %errorlevel% == 0 (
    echo [OK] 检测到服务器已运行
    echo.
    echo 正在打开游戏页面...
    start http://127.0.0.1:8080
    echo.
    echo 游戏页面已打开，请切换到浏览器查看
    timeout /t 2 /nobreak >nul
    exit /b 0
)

echo 未检测到运行中的服务器
echo.

REM 检查Python是否安装
python --version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未检测到Python，请先安装Python 3.x
    echo.
    echo 下载地址: https://www.python.org/downloads/
    pause
    exit /b 1
)

echo [OK] Python已安装:
python --version
echo.

REM 后台启动HTTP服务器
echo 正在后台启动服务器，端口8080...
echo.
start /min cmd /c "cd /d "%~dp0" & python -m http.server 8080"

REM 等待服务器启动
echo 等待服务器启动...
timeout /t 2 /nobreak >nul

REM 检查服务器是否已启动
set RETRY=0
:CHECK_SERVER
powershell -Command "try { $r = Invoke-WebRequest -Uri 'http://127.0.0.1:8080' -TimeoutSec 2 -UseBasicParsing; exit 0 } catch { exit 1 }"
if %errorlevel% == 0 (
    echo [OK] 服务器已启动成功
    echo.
    echo 正在打开游戏页面...
    start http://127.0.0.1:8080
    echo.
    echo ==========================================
    echo 游戏页面已打开，请切换到浏览器查看
    echo 按任意键关闭此窗口
    echo ==========================================
    pause >nul
    exit /b 0
)

set /a RETRY+=1
if %RETRY% lss 5 (
    echo 等待服务器启动中... (%RETRY%/5)
    timeout /t 1 /nobreak >nul
    goto CHECK_SERVER
)

echo [错误] 服务器启动失败，请检查防火墙设置或端口8080是否被占用
echo.
pause
