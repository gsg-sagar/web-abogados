@echo off
chcp 65001 >nul
cd /d "%~dp0.."
where git >nul 2>nul
if errorlevel 1 goto sin_git
if exist ".git" goto subir

echo Primera vez: se enlaza esta carpeta con su repositorio de GitHub.
set /p REPO=Pegue la URL del repositorio (https://github.com/usuario/repositorio.git): 
git init -b main
git remote add origin %REPO%
git fetch origin
git reset --soft origin/main

:subir
for /f "delims=" %%A in ('git config user.email') do set GEMAIL=%%A
if defined GEMAIL goto identidad_ok
echo Falta configurar su identidad de Git (solo una vez).
set /p GN=Su nombre: 
set /p GE=Su email (el de GitHub): 
git config --global user.name "%GN%"
git config --global user.email "%GE%"
:identidad_ok
git add -A
git status --short
set /p MSG=Descripcion del cambio (Enter = Actualizacion de la web): 
if "%MSG%"=="" set MSG=Actualizacion de la web
git commit -m "%MSG%"
if errorlevel 1 goto error
git push -u origin main
if errorlevel 1 goto error
echo.
echo Hecho. Vercel publicara la web en un par de minutos.
pause
exit /b 0

:error
echo.
echo *** Algo ha fallado. Copie el texto de arriba y envieselo a Claude. ***
pause
exit /b 1

:sin_git
echo Git no esta instalado. Abra PowerShell y ejecute:
echo     winget install --id Git.Git -e
echo Despues cierre esa ventana y ejecute de nuevo este archivo.
pause
exit /b 1
