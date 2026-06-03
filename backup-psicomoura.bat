@echo off
cd /d "%~dp0"

for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd_HHmmss"') do set TS=%%i
set BACKUP_FILE=backup_psicomoura_%TS%.sql

echo Gerando backup em %BACKUP_FILE%...
docker exec psicomoura-db pg_dump -U postgres psicomotricidade > "%BACKUP_FILE%"

if errorlevel 1 (
  echo.
  echo Nao foi possivel gerar o backup. Confira se o sistema esta rodando.
) else (
  echo.
  echo Backup criado com sucesso: %BACKUP_FILE%
)

pause
