@echo off
chcp 65001 >nul
echo === Instalando a voz Kokoro ===
where python >nul 2>nul
if errorlevel 1 (
  echo.
  echo Python nao encontrado. Instale em https://www.python.org/downloads/
  echo IMPORTANTE: marque "Add Python to PATH" na instalacao. Depois rode este arquivo de novo.
  pause
  exit /b
)
where espeak-ng >nul 2>nul
if errorlevel 1 (
  if not exist "C:\Program Files\eSpeak NG\espeak-ng.exe" (
    echo.
    echo Falta o eSpeak NG ^(ajuda na pronuncia em portugues^).
    echo Baixe o arquivo .msi em https://github.com/espeak-ng/espeak-ng/releases e instale.
    echo Depois rode este arquivo de novo.
    pause
    exit /b
  )
)
python -m pip install --upgrade pip
python -m pip install "kokoro>=0.9.4" soundfile sounddevice
echo.
echo === Pronto! Agora de dois cliques em testar.bat ===
pause
