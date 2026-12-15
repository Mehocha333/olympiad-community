@echo off
cd /d "%~dp0"
python build_papers.py
if errorlevel 1 pause
