
@echo off

echo Starting FastAPI and React development servers...

wt.exe new-tab --title "FastAPI Server" -d "%~dp0fast-api" cmd /k "call env\Scripts\activate.bat && uvicorn app.main:app --reload" ; new-tab --title "React Server" -d "%~dp0react-app" cmd /k "npm run dev"

echo Both development servers launched!
