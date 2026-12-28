# Áudio de SÍSIFO: fontes e licenças

## Narração (fala_01.mp3 a fala_20.mp3)
- Voz sintética: Piper pt_BR "cadu" (medium), https://huggingface.co/rhasspy/piper-voices/tree/main/pt/pt_BR/cadu/medium
  - Conjunto de dados: CC0, https://github.com/OHF-Voice/voice-datasets (conferido no MODEL_CARD e no README).
  - Ajuste fino sobre a voz nl_BE "rdh", que o MODEL_CARD declara CC0.
- Programa de síntese (só na produção, não vai no jogo): piper-tts 1.9.2 (GPL-3.0).
- Conferência por reconhecimento de fala (só na produção): faster-whisper, modelo "small" (MIT).
- Tratamento: ffmpeg (tom mais grave, equalização, compressão, eco curto, nivelamento).
- Scripts: ferramentas_som/ (frases.py, vozes.py, montar_vozes.py).

## Música, ambiências e efeitos (sisifo/som.js)
Composição e síntese próprias, geradas por código no navegador (baião com zabumba, triângulo, sanfona e pífano sintetizados).
Nenhuma gravação, amostra ou melodia de terceiros.
- Frases: copiadas de aprovacao/mecanicas.md.
- Medições: ferramentas_som/medir.py.

## Falas curtas g_*.mp3 e efeitos (v2)
- Falas g_*.mp3: Piper pt_BR "cadu" (medium), https://huggingface.co/rhasspy/piper-voices/tree/main/pt/pt_BR/cadu/medium . Conjunto de dados CC0 (https://github.com/OHF-Voice/voice-datasets), ajuste fino sobre nl_BE "rdh", CC0.
- Efeitos e ronco: síntese própria por código, sem amostras de terceiros.
- 28/12/2026: falas das fases 2–8 e 10–20 (g_i*.mp3 e g_e*.mp3) e regravação de g_ups.mp3 e g_eu.mp3, mesma voz, mesmo filtro e mesma licença CC0
  (MODEL_CARD relido; SHA-256 do modelo local igual ao do Hugging Face). Para a pronúncia, "ups" foi sintetizado como "Úups" e "hein" por fonema.
  Conferência só por máquina (faster-whisper small); falta escuta humana.
