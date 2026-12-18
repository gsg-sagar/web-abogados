@echo off
cd /d "%~dp0.."
title Web local - Saval Garcia Abogados
where py >nul 2>nul && (py -3 _HERRAMIENTAS\servidor_local.py 8010 & goto fin)
where python >nul 2>nul && (python _HERRAMIENTAS\servidor_local.py 8010 & goto fin)
echo No se ha encontrado Python. Instalelo desde python.org y vuelva a intentarlo.
:fin
pause
