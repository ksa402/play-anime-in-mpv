@echo off
chcp 65001 >nul
reg delete "HKCU\Software\Classes\mpvx" /f >nul 2>&1
echo تم إلغاء تسجيل بروتوكول mpvx.
pause
