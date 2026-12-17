@echo off
cd /d "%~dp0"
echo Open http://localhost:4179/ and keep this window open.
node server.js
if errorlevel 1 pause
