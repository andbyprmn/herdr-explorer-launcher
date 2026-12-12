@echo off
setlocal
set "CSC=%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if not exist "%CSC%" set "CSC=%WINDIR%\Microsoft.NET\Framework\v4.0.30319\csc.exe"
if not exist "%CSC%" goto nocsc
set "BIN=%USERPROFILE%\.local\bin"
if not exist "%BIN%" mkdir "%BIN%"
"%CSC%" /nologo /target:winexe /optimize+ "/out:%BIN%\herdr.exe" "%~dp0herdr.cs"
if errorlevel 1 goto failed
reg add "HKCU\Software\Microsoft\Windows\CurrentVersion\App Paths\herdr.exe" /ve /d "%BIN%\herdr.exe" /f >nul
if errorlevel 1 goto failed
echo Installed %BIN%\herdr.exe
echo Type herdr in the File Explorer address bar to open that folder in Herdr.
exit /b 0

:nocsc
echo csc.exe not found. .NET Framework 4.x is required.
exit /b 1

:failed
echo Install failed.
exit /b 1
