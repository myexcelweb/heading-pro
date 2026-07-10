@echo off
:: Change console code page to UTF-8 so emojis render correctly in Windows
chcp 65001 >nul
title GIT AUTO UPDATE

echo =================================
echo    GIT AUTO UPDATE STARTED
echo =================================

:: Check if Git is installed on the system
where git >nul 2>&1
if errorlevel 1 (
    echo ❌ Git is not installed or not in your system PATH!
    echo Please install Git from https://git-scm.com/ and try again.
    pause
    exit
)

:: Check if inside git repo
git rev-parse --is-inside-work-tree >nul 2>&1
if errorlevel 1 (
    echo ❌ Not a git repository!
    echo.
    set /p choice="Would you like to initialize this folder and link it to GitHub? (Y/N): "
    if /i "%choice%"=="Y" (
        goto :initialize_repo
    ) else (
        pause
        exit
    )
)
goto :run_update

:initialize_repo
set first_push=1
echo.
echo ⚙️ Initializing Git repository...
git init

echo.
set /p repo_url="Enter GitHub repository URL [Default: https://github.com/myexcelweb/heading-pro]: "
if "%repo_url%"=="" set repo_url=https://github.com/myexcelweb/heading-pro

git remote add origin %repo_url%
git branch -M main

echo.
echo ✅ Git repository initialized and linked to %repo_url%
echo.

:run_update
:: Add all changes
echo.
echo 📦 Adding files...
git add .

:: Ask commit message
echo.
set /p msg=Enter commit message: 

:: If empty message
if "%msg%"=="" set msg=update

:: Commit
echo.
echo 📝 Committing...
git commit -m "%msg%"

:: Push
echo.
echo 🚀 Pushing to GitHub...

:: If this is the first push, set the upstream branch
if "%first_push%"=="1" (
    git push -u origin main
) else (
    git push
)

echo.
echo =================================
echo    ✅ PUSH COMPLETED
echo =================================

pause