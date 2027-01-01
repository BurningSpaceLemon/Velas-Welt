@echo off
cd /d "%~dp0"
echo Im Browser http://127.0.0.1:8769/ aufrufen. Zum Beenden Strg+C.
set "PY=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"
if exist "%PY%" ("%PY%" tools\serve.py) else (python tools\serve.py)
pause
