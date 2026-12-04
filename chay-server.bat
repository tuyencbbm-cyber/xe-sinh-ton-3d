@echo off
chcp 65001 >nul
setlocal EnableExtensions
title Xe Sinh Tồn 3D - Máy chủ
cd /d "%~dp0"
if "%PORT%"=="" set "PORT=8080"
if "%MAX_PLAYERS%"=="" set "MAX_PLAYERS=50"

echo ==================================================
echo      XE SINH TỒN 3D - MÁY CHỦ THẾ GIỚI CHUNG
echo ==================================================
echo.

if exist "server\server.js" goto :checknode
echo Không thấy thư mục server. Hãy để file này trong thư mục game, cạnh index.html.
pause
exit /b 1

rem ---------- 1. Node.js ----------
:checknode
where node >nul 2>nul
if errorlevel 1 goto :nonode
for /f "delims=" %%v in ('node -v') do set "NODEV=%%v"
echo [1/3] Đã có Node.js %NODEV%
goto :deps

:nonode
echo Máy chưa cài Node.js.
where winget >nul 2>nul
if errorlevel 1 goto :nonode_manual
echo Đang cài Node.js bản LTS bằng winget, vui lòng chờ vài phút...
winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
echo.
echo Cài xong. Hãy ĐÓNG cửa sổ này rồi bấm đúp chay-server.bat thêm lần nữa.
pause
exit /b 0

:nonode_manual
echo Hãy tải bản LTS ở https://nodejs.org, cài xong thì bấm đúp lại file này.
start "" https://nodejs.org
pause
exit /b 1

rem ---------- 2. Thư viện ----------
:deps
if exist "node_modules\ws\package.json" goto :depsok
echo [2/3] Đang cài thư viện cho lần chạy đầu tiên...
call npm install --omit=dev --no-audit --no-fund
if errorlevel 1 goto :depsfail
:depsok
echo [2/3] Thư viện đã sẵn sàng
goto :tunnel

:depsfail
echo Cài thư viện bị lỗi. Kiểm tra kết nối mạng rồi thử lại.
pause
exit /b 1

rem ---------- 3. Đường hầm Cloudflare để chơi qua Internet ----------
:tunnel
set "CF=cloudflared"
where cloudflared >nul 2>nul
if not errorlevel 1 goto :cfok
set "CF=%~dp0cloudflared.exe"
if exist "%CF%" goto :cfok
echo Đang tải cloudflared.exe, khoảng 60 MB, chỉ tải lần đầu...
curl -L --fail -o "%CF%" https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe
if not errorlevel 1 goto :cfok
del "%CF%" >nul 2>nul
echo Không tải được cloudflared.exe. Kiểm tra kết nối mạng rồi bấm đúp lại file này.
pause
exit /b 1

:cfok
set "XLOG=%TEMP%\xe-sinh-ton-tunnel.log"
del "%XLOG%" >nul 2>nul
echo [3/3] Đang mở đường hầm Cloudflare để chơi qua Internet...
start "Cloudflare Tunnel - Xe Sinh Ton 3D" /min "%CF%" tunnel --no-autoupdate --url http://localhost:%PORT% --logfile "%XLOG%"
set "URL="
set /a TRIES=0
:waiturl
set /a TRIES+=1
timeout /t 1 /nobreak >nul
for /f "usebackq delims=" %%u in (`powershell -NoProfile -Command "$m = Select-String -Path $env:XLOG -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' -ErrorAction SilentlyContinue | Select-Object -First 1; if ($m) { $m.Matches[0].Value }"`) do set "URL=%%u"
if defined URL goto :show
if %TRIES% lss 45 goto :waiturl
taskkill /im cloudflared.exe /f >nul 2>nul
echo Không mở được đường hầm Cloudflare. Kiểm tra kết nối mạng rồi bấm đúp lại file này.
pause
exit /b 1

rem ---------- Hiện địa chỉ và chạy ----------
:show
echo %URL%| clip
echo.
echo ==================================================
echo  ĐỊA CHỈ CHƠI:  %URL%
echo.
echo  Đã chép địa chỉ này, dán gửi cho bạn bè là vào chơi được.
echo  Ở bản chơi trên PlayDrop, nhập địa chỉ này vào ô "Máy chủ game".
echo  Lưu ý: địa chỉ đổi mỗi lần chạy lại file này.
echo ==================================================
echo.
echo Đang chạy máy chủ, tối đa %MAX_PLAYERS% người. ĐÓNG cửa sổ này để tắt máy chủ.
echo Nếu Windows hỏi về tường lửa, hãy bấm "Cho phép / Allow".
echo.
start "" /min powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep 5; Start-Process $env:URL"
node server\server.js
echo.
echo Máy chủ đã dừng.
taskkill /im cloudflared.exe /f >nul 2>nul
pause
