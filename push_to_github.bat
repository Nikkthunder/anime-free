@echo off
echo ---------------------------------------------------
echo  AnimeX - GitHub Push Helper
echo ---------------------------------------------------
echo.

:: Check if git is installed
where git >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Git is not installed on this machine.
    echo Please install Git from https://git-scm.com/ and try again.
    pause
    exit /b
)

echo [1/5] Initializing Git repository...
git init

echo [2/5] Adding all files (respecting .gitignore)...
git add .

echo [3/5] Creating commit...
git commit -m "feat: complete API integration, HLS player, and premium UX features"

echo [4/5] Linking to your repository...
:: Check if remote already exists, if so remove it to avoid error
git remote remove origin >nul 2>nul
git remote add origin https://github.com/Nikkthunder/anime-free.git
git branch -M main

echo [5/5] Pushing to GitHub (you may be asked to log in)...
git push -u origin main

if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Push failed. Make sure your repository URL is correct and you have permission.
) else (
    echo.
    echo [SUCCESS] Your code has been pushed to GitHub!
)

echo.
pause
