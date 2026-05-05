@echo off
REM NexusPay APK Build Script for Windows
REM This script automates the build process

color 0A
title NexusPay APK Builder

echo.
echo ====================================
echo   NexusPay APK Build Script
echo ====================================
echo.

REM Check if Node is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js not found!
    echo Please install Node.js from: https://nodejs.org/
    pause
    exit /b 1
)

REM Step 1: Build web assets
echo [1/3] Building web assets...
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Build failed!
    pause
    exit /b 1
)
echo [✓] Web assets built successfully

REM Step 2: Sync to Android
echo.
echo [2/3] Syncing to Android project...
call npx cap sync android
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Sync failed!
    pause
    exit /b 1
)
echo [✓] Assets synced successfully

REM Step 3: Build APK
echo.
echo [3/3] Building APK...
cd android
choice /C YN /M "Do you want to build a debug APK (Y) or release APK (N)? "
if %ERRORLEVEL% == 1 (
    echo Building debug APK...
    call gradlew assembleDebug
) else (
    echo Building release APK...
    call gradlew assembleRelease
)

if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] APK build failed!
    echo Make sure you have:
    echo - Java JDK installed
    echo - Android SDK installed
    echo - ANDROID_HOME environment variable set
    pause
    exit /b 1
)

cd ..
echo.
echo ====================================
echo   ✓ APK Build Complete!
echo ====================================
echo.
echo Debug APK location:
echo   android\app\build\outputs\apk\debug\app-debug.apk
echo.
echo Release APK location:
echo   android\app\build\outputs\apk\release\app-release.apk
echo.
echo Next steps:
echo 1. Transfer APK to your Android phone
echo 2. Enable "Unknown Sources" in Settings
echo 3. Install the APK
echo 4. Test in online and offline modes
echo.
pause
