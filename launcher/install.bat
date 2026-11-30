@echo off
chcp 65001 >nul
title تفعيل MPV وتثبيت البروتوكول
set "VBS_PATH=%~dp0launch.vbs"

echo جاري تسجيل بروتوكول mpvx في ويندوز...
reg add "HKCU\Software\Classes\mpvx" /ve /d "URL:MPV Launcher" /f >nul
reg add "HKCU\Software\Classes\mpvx" /v "URL Protocol" /d "" /f >nul
reg add "HKCU\Software\Classes\mpvx\shell\open\command" /ve /d "wscript.exe \"%VBS_PATH%\" \"%%1\"" /f >nul
if errorlevel 1 (
    echo فشل التسجيل.
    pause
    exit /b 1
)

echo.
echo تم. الخطوة الأخيرة في المتصفح:
echo   1. افتح chrome://extensions وفعّل Developer mode
echo   2. اضغط Load unpacked واختر المجلد الذي فيه manifest.json
echo.
pause
