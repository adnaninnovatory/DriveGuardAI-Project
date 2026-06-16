@echo off
title Driver Monitoring System

echo Starting Driver Monitoring System...
echo.

cd /e E:\FYP

call .venv311\Scripts\activate

python mainv2.py

echo.
echo Application Closed.
pause