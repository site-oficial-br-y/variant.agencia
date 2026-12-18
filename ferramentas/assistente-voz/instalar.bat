@echo off
chcp 65001 >nul
echo === Instalando o assistente de ligacao ===
python -m pip install "kokoro>=0.9.4" soundfile sounddevice faster-whisper anthropic
echo.
echo === Pronto! Agora configure a chave do Claude (veja o LEIA-ME) e de dois cliques em iniciar.bat ===
pause
