@echo off
cd /d "%~dp0backend"
echo TalentLens - http://127.0.0.1:8190
echo Tekan Ctrl+C untuk berhenti.
php artisan serve --host=127.0.0.1 --port=8190 --no-reload
pause