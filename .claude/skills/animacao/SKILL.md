---
name: animacao
description: Padrão de qualidade e método para criar animações/vídeos verticais (TikTok/Reels) do Vini e da Honk Ponk. Use sempre que for criar ou refazer uma animação, vídeo animado, carrossel animado ou vídeo com narração do ElevenLabs.
---

# Animação de qualidade — método do Vini

## 1. Antes de animar: o que o algoritmo exige (dados reais da conta)
- 2 em cada 3 pessoas saíram nos **3 primeiros segundos** dos vídeos longos (50–90 s). Só ~10% chegaram aos 20 s.
- Duração alvo: **15–25 s**. Se a narração for maior, cortar o roteiro, não acelerar.
- **1º frame já é o gancho**: imagem com movimento + frase de conflito/curiosidade. Nunca logo, nunca introdução, nunca textão.
- Terminar em **loop** (último frame emenda no primeiro).
- Tema que mais trouxe seguidor: **IA / renda extra com tom técnico**. História genérica e propaganda direta não pegaram.
- A marca Honk Ponk entra no meio ou no fim, como ferramenta, não como anúncio. Não citar Google/Google Maps (o dono não quer expor a API).

## 2. Direção de arte (o que separa amador de profissional)
- **Contenção**: 1 fundo + 1 cor de destaque por vídeo. Sem neon, sem glitch RGB, sem tremida em todo impacto, sem chuva de partículas. Efeito forte só 1–2 vezes no vídeo inteiro, onde importa.
- **Hierarquia de texto**: frase base em sans bold pequena/média + palavra-chave em **serifada itálica grande** com sublinhado sendo desenhado na cor de destaque. Nunca mais de ~8 palavras na tela.
- **Texto sincronizado com a fala, palavra por palavra**: a próxima palavra aparece clara/cinza e escurece quando é dita. Palavra-chave entra com leve desfoque → nítido.
- **Elementos reais em cards**: telas, notificações, chats, sites — cantos arredondados, sombra suave, rótulo pequeno em pílula (ex.: "passo 1", "sem site"). Parecer produto de verdade, não clip-art.
- **Fluxo**: cards ligados por linha fina na cor de destaque com seta; a câmera **desliza** de um card ao outro (pan horizontal/vertical com easing), em vez de cortar seco.
- **Foco**: anel na cor de destaque se expandindo em volta do que está sendo falado; marca-texto na cor de destaque sobre o trecho do texto da tela que a voz cita.
- **Movimento**: easing suave (cubic out / in-out), entradas de 250–450 ms, nada parado por mais de ~1,5 s (sempre um leve drift/zoom).
- **Comparação**: dois cards lado a lado com "≠" ou "vs" é um recurso forte de retenção.
- Paleta por vídeo combinando com o tema (marca Honk: rosa #e879a0 → #c2185b sobre escuro #0f0f1a, ou creme claro com rosa/laranja). Tipografia: Inter 800–900 + uma serifada itálica para ênfase.

## 3. Pipeline técnico (funciona neste ambiente)
1. **Áudio** (ElevenLabs do dono): `ffmpeg -af silencedetect=noise=-38dB:d=0.18` para achar pausas. Não há Whisper (rede bloqueada).
2. **Tempo das frases**: mapear cada frase do roteiro entre as pausas (proporcional a caracteres, ajustando no ponto de pausa mais próximo). Gerar legendas em blocos ≤ 26 caracteres.
3. **Cena = HTML/SVG com `window.render(t)` determinístico** (nada de CSS animation/`Date.now`; tudo calculado a partir de `t`).
4. **Prévia antes de renderizar**: screenshots em ~10 tempos-chave, juntar com `ffmpeg hstack` e OLHAR. Conferir texto sobreposto, cortes nas bordas, legenda cobrindo cena.
5. **Render**: Playwright 1080×1920, 30 fps, jpeg q90 → `ffmpeg -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -movflags +faststart`.
6. **Som**: efeitos sintetizados em Python puro (sem numpy): batida leve, whoosh nas transições, pop nas entradas, tom no destaque. Mixar sob a voz (voz 1.0, efeitos ~0.3).
7. Render longo: rodar com `run_in_background` (nunca `&` dentro de comando normal — o processo morre e dois ffmpeg corrompem o arquivo).
8. Conferir o mp4 com `ffmpeg -v error -i x.mp4 -f null -` antes de entregar. Entregar com SendUserFile e salvar em `videos/` + commit.

## 4. Armadilhas já pagas
- Template string sem crase de fechamento quebra todo o script → validar com `node --check` extraindo o `<script>`.
- `background-clip:text` + `text-shadow` borra o texto → usar `filter: drop-shadow`.
- `style.transform` em `<g>` SVG sobrescreve o atributo `transform` → usar `setAttribute`.
- Legenda grande no rodapé encobre a cena → reservar a faixa inferior (≈1400–1700 px) só para legenda, com degradê escuro atrás.
- Ao reaproveitar helpers de outro vídeo, remover constantes duplicadas (`const` repetido quebra o script).

## 5. Checklist antes de entregar
- [ ] Gancho funciona com o som desligado e no 1º frame
- [ ] ≤ 25 s (ou justificativa)
- [ ] Texto sincronizado com a fala
- [ ] 1 cor de destaque, sem efeito gratuito
- [ ] Loop no final
- [ ] Honk Ponk aparece como ferramenta, sem citar Google
- [ ] Prévias conferidas e arquivo validado
