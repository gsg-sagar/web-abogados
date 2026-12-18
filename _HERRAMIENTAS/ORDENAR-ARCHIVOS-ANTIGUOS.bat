@echo off
rem Ejecutar UNA SOLA VEZ: mueve a carpetas los archivos sueltos que no son de la web.
cd /d "%~dp0.."
if not exist "_HERRAMIENTAS\scripts-antiguos" mkdir "_HERRAMIENTAS\scripts-antiguos"
if not exist "_HERRAMIENTAS\copias-seguridad" mkdir "_HERRAMIENTAS\copias-seguridad"
for %%F in (check_canonicals.py fix.py generate_blog.py insert_ga_and_map.py update_meta.py translation_extract.json) do if exist "%%F" move /y "%%F" "_HERRAMIENTAS\scripts-antiguos\" >nul
for %%F in (_copia-web-anterior*.zip) do if exist "%%F" move /y "%%F" "_HERRAMIENTAS\copias-seguridad\" >nul
rem Copias viejas de las herramientas (ya estan dentro de _HERRAMIENTAS)
if exist "desplegar.bat" del /q "desplegar.bat"
if exist "ver-web-local.bat" del /q "ver-web-local.bat"
if exist "servidor_local.py" del /q "servidor_local.py"
echo.
echo Hecho. En la carpeta de la web solo quedan las paginas y recursos de la web.
echo Todo lo demas esta en _HERRAMIENTAS.
pause
