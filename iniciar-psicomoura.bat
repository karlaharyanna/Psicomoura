@echo off
cd /d "%~dp0"

echo Iniciando o PsicoMotor...
echo.
echo Quando aparecer que o servidor esta rodando, acesse:
echo http://localhost:3001
echo.

docker compose up --build

pause
