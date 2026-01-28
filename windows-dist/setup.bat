@echo off
set "TARGET_DIR=%LOCALAPPDATA%\ZenDownloads"
set "EXE_NAME=ZenDownloads.exe"
set "SOURCE_EXE=%~dp0ZenDownloads.exe"

if not exist "%SOURCE_EXE%" (
    echo Error: Could not find %EXE_NAME% in the current directory.
    pause
    exit /b
)

echo Installing ZenDownloads...
if not exist "%TARGET_DIR%" mkdir "%TARGET_DIR%"
copy /Y "%SOURCE_EXE%" "%TARGET_DIR%\%EXE_NAME%"

echo Creating Startup Shortcut...
set "SHORTCUT_PATH=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\ZenDownloads.lnk"
set "VBS_SCRIPT=%TEMP%\create_shortcut.vbs"

echo Set oWS = WScript.CreateObject("WScript.Shell") > "%VBS_SCRIPT%"
echo sLinkFile = "%SHORTCUT_PATH%" >> "%VBS_SCRIPT%"
echo Set oLink = oWS.CreateShortcut(sLinkFile) >> "%VBS_SCRIPT%"
echo oLink.TargetPath = "%TARGET_DIR%\%EXE_NAME%" >> "%VBS_SCRIPT%"
echo oLink.WorkingDirectory = "%TARGET_DIR%" >> "%VBS_SCRIPT%"
echo oLink.Description = "ZenDownloads Organizer" >> "%VBS_SCRIPT%"
echo oLink.Save >> "%VBS_SCRIPT%"

cscript /nologo "%VBS_SCRIPT%"
del "%VBS_SCRIPT%"

echo Starting ZenDownloads...
start "" "%TARGET_DIR%\%EXE_NAME%"

echo Installation Complete! ZenDownloads is running and will start automatically on login.
pause
