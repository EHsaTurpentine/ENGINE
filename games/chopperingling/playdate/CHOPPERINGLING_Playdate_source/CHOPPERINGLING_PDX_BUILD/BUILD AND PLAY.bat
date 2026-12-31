@echo off
setlocal
cd /d "%~dp0"
set "SDK="
for %%P in ("%PLAYDATE_SDK_PATH%" "%USERPROFILE%\Documents\PlaydateSDK" "%USERPROFILE%\OneDrive\Documents\PlaydateSDK" "%USERPROFILE%\OneDrive\Desktop\Documents\PlaydateSDK" "%USERPROFILE%\Desktop\Documents\PlaydateSDK") do (
  if not defined SDK if exist "%%~P\bin\pdc.exe" set "SDK=%%~P"
)
if not defined SDK (
  echo Could not find the Playdate SDK. Install it or set PLAYDATE_SDK_PATH. > build_log.txt
  type build_log.txt
  pause
  exit /b 1
)
set "PLAYDATE_SDK_PATH=%SDK%"
if exist CHOPPERINGLING.pdx rmdir /s /q CHOPPERINGLING.pdx
"%SDK%\bin\pdc.exe" -sdkpath "%SDK%" source CHOPPERINGLING.pdx > build_log.txt 2>&1
type build_log.txt
if not exist CHOPPERINGLING.pdx (
  echo BUILD FAILED >> build_log.txt
  pause
  exit /b 1
)
findstr /i /c:"error" build_log.txt >nul
if %errorlevel%==0 (
  echo BUILD FAILED >> build_log.txt
  pause
  exit /b 1
)
echo BUILD OK >> build_log.txt
start "" "%SDK%\bin\PlaydateSimulator.exe" "%~dp0CHOPPERINGLING.pdx"
