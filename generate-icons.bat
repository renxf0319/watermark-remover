@echo off
echo Generating icons...
node e:\trae-work\wx-app\generate-icons.js
if %errorlevel%==0 goto success
echo Failed to generate icons
pause
exit
:success
echo All icons generated successfully
pause
