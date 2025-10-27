@echo off
echo Starting Gym Management System...
echo.

echo Installing Backend Dependencies...
cd backend
call npm install
echo.

echo Installing Frontend Dependencies...
cd ..\frontend
call npm install
echo.

echo Initializing Database...
cd ..\backend
node ..\database\init.js
echo.

echo Starting Backend Server...
start cmd /k "cd /d %cd% && npm start"

echo Starting Frontend Server...
cd ..\frontend
start cmd /k "cd /d %cd% && npm start"

echo.
echo Gym Management System is starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Demo Accounts:
echo Admin: admin@gym.com / admin123
echo Customer: customer@gym.com / customer123
pause