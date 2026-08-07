@echo off
echo ===================================================
echo   Sehat Rabta APK Automated Build Tool
echo ===================================================
echo.

cd /d "%~dp0sehat_rabta_app"

echo [1/4] Adding Android platform template...
call npx cap add android 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Android platform already added or skipped.
)

echo.
echo [2/4] Building React frontend production bundle...
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: React build failed. Please check for syntax errors.
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo [3/4] Syncing web assets to native Android project...
call npx cap sync
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Capacitor sync failed.
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo [4/4] Compiling APK file via Gradle...
cd android
call .\gradlew.bat assembleDebug
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Gradle compilation failed. Ensure Android SDK is installed.
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo ===================================================
echo   SUCCESS: APK Compilation Complete!
echo ===================================================
echo.
echo Your APK file is located at:
echo %~dp0sehat_rabta_app\android\app\build\outputs\apk\debug\app-debug.apk
echo.
pause
