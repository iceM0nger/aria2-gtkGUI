@echo off
rem Starts Aria2 GTK on Windows with MSYS2's Python, where GTK 4 and libadwaita live.
rem Set MSYS2_ROOT if MSYS2 is not in C:\msys64. Without MSYS2, the web UI starts instead.
if not defined MSYS2_ROOT set "MSYS2_ROOT=C:\msys64"
if exist "%MSYS2_ROOT%\ucrt64\bin\pythonw.exe" (
  start "" "%MSYS2_ROOT%\ucrt64\bin\pythonw.exe" "%~dp0aria2gtk.py" %*
  exit /b 0
)
where py >nul 2>nul && (
  echo MSYS2 was not found in %MSYS2_ROOT%: starting the web UI with Windows' Python.
  py "%~dp0aria2gtk.py" --headless %*
  exit /b
)
echo Neither MSYS2 nor Python was found. See "Windows" in README.md.
pause
