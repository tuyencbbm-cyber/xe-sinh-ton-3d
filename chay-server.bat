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
goto :mode

:depsfail
echo Cài thư viện bị lỗi. Kiểm tra kết nối mạng rồi thử lại.
pause
exit /b 1

rem ---------- 3. Cách chơi ----------
:mode
echo.
echo Chọn cách cho bạn bè vào chơi:
echo   1 = Chỉ trong mạng nhà, cùng Wi-Fi
echo   2 = Qua Internet, bạn bè ở xa cũng vào được - Cloudflare Tunnel miễn phí
choice /c 12 /n /t 20 /d 2 /m "Bấm phím 1 hoặc 2 [tự chọn 2 sau 20 giây]: "
if errorlevel 2 goto :tunnel
goto :show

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
echo Không tải được cloudflared. Chuyển sang chế độ chơi trong mạng nhà.
goto :show

:cfok
set "TUNNEL=1"
set "XLOG=%TEMP%\xe-sinh-ton-tunnel.log"
del "%XLOG%" >nul 2>nul
echo [3/3] Đang mở đường hầm Cloudflare...
start "Cloudflare Tunnel - Xe Sinh Ton 3D" /min "%CF%" tunnel --no-autoupdate --url http://localhost:%PORT% --logfile "%XLOG%"
set "URL="
set /a TRIES=0
:waiturl
set /a TRIES+=1
timeout /t 1 /nobreak >nul
for /f "usebackq delims=" %%u in (`powershell -NoProfile -Command "$m = Select-String -Path $env:XLOG -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' -ErrorAction SilentlyContinue | Select-Object -First 1; if ($m) { $m.Matches[0].Value }"`) do set "URL=%%u"
if defined URL goto :show
if %TRIES% lss 45 goto :waiturl
echo Chưa lấy được địa chỉ Internet. Xem cửa sổ "Cloudflare Tunnel" đang thu nhỏ dưới thanh tác vụ.

rem ---------- Hiện địa chỉ và chạy ----------
:show
echo.
echo ==================================================
echo  Trên máy này:    http://localhost:%PORT%
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do for /f "tokens=*" %%b in ("%%a") do echo  Cùng Wi-Fi:      http://%%b:%PORT%
if not defined URL goto :noshowurl
echo.
echo  QUA INTERNET:    %URL%
echo  Đã chép địa chỉ này, dán gửi cho bạn bè là vào chơi được.
echo  Hoặc nhập vào ô "Máy chủ game" ở bản chơi trên PlayDrop.
echo  Lưu ý: địa chỉ này đổi mỗi lần chạy lại.
echo %URL%| clip
:noshowurl
echo ==================================================
echo.
echo Đang chạy máy chủ, tối đa %MAX_PLAYERS% người. ĐÓNG cửa sổ này để tắt máy chủ.
echo Nếu Windows hỏi về tường lửa, hãy bấm "Cho phép / Allow".
echo.
start "" /min powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep 3; Start-Process ('http://localhost:' + $env:PORT)"
node server\server.js
echo.
echo Máy chủ đã dừng.
if defined TUNNEL taskkill /im cloudflared.exe /f >nul 2>nul
pause
