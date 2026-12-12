@echo off
setlocal
del "%USERPROFILE%\.local\bin\herdr.exe" 2>nul
reg delete "HKCU\Software\Microsoft\Windows\CurrentVersion\App Paths\herdr.exe" /f >nul 2>&1
echo Removed herdr.exe and its App Paths entry.
exit /b 0
