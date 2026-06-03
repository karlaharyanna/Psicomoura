@echo off
cd /d "%~dp0"

echo Validando Docker...
docker --version
if errorlevel 1 goto erro

echo.
echo Validando Docker Compose...
docker compose version
if errorlevel 1 goto erro

echo.
echo Validando arquivo docker-compose.yml...
docker compose config > nul
if errorlevel 1 goto erro

echo.
echo Subindo o sistema em segundo plano...
docker compose up --build -d
if errorlevel 1 goto erro

echo.
echo Aguardando o servidor iniciar...
timeout /t 12 /nobreak > nul

echo.
echo Testando pagina inicial...
curl -I http://localhost:3001
if errorlevel 1 goto erro

echo.
echo Testando API...
curl http://localhost:3001/api/dashboard
if errorlevel 1 goto erro

echo.
echo Validacao concluida com sucesso.
echo Abra no navegador: http://localhost:3001
pause
exit /b 0

:erro
echo.
echo A validacao falhou. Copie as mensagens acima para analisar o problema.
pause
exit /b 1
