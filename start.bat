@echo off
echo Iniciando LowCode Platform...
start cmd /k "cd backend && npm install && npm run dev"
timeout /t 3
start cmd /k "cd frontend && npm install && npm run dev"
echo.
echo Backend: http://localhost:3001
echo Frontend: http://localhost:3000
