@echo off
chcp 936 >nul
echo 正在启动贪吃蛇游戏...
echo.

REM 获取当前批处理文件所在的目录
set "GAME_DIR=%~dp0"
if "%GAME_DIR%"=="" set "GAME_DIR=%CD%"

REM 切换到游戏目录
cd /d "%GAME_DIR%"

REM 检查index.html文件是否存在
if not exist "index.html" (
    echo 错误：找不到 index.html 文件！
    echo 请确保 index.html 文件与 play.bat 在同一个目录中。
    echo.
    pause
    exit /b 1
)

echo 游戏目录：%GAME_DIR%
echo.
echo 正在使用默认浏览器打开游戏...
echo.

REM 使用start命令打开（默认浏览器）
start "" "index.html"

echo.
echo 如果游戏没有自动打开，请：
echo 1. 打开文件资源管理器
echo 2. 进入目录：%GAME_DIR%
echo 3. 双击 index.html 文件
echo 4. 或者右键点击 index.html，选择"打开方式" -> 选择浏览器
echo.
echo 按任意键退出本窗口...
pause >nul