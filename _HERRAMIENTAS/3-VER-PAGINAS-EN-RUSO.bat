@echo off
cd /d "%~dp0.."
set SIN_NAVEGADOR=1
where py >nul 2>nul && (start "Servidor web local" cmd /c "py -3 _HERRAMIENTAS\servidor_local.py 8010" & goto abrir)
where python >nul 2>nul && (start "Servidor web local" cmd /c "python _HERRAMIENTAS\servidor_local.py 8010" & goto abrir)
echo No se ha encontrado Python. Instalelo desde python.org y vuelva a intentarlo.
pause
exit /b 1
:abrir
timeout /t 2 >nul
start "" http://localhost:8010/ru/advokat-altea.html
start "" http://localhost:8010/ru/advokat-kalpe.html
echo Se han abierto las dos paginas en ruso. Para parar el servidor, cierre su ventana.
pause
