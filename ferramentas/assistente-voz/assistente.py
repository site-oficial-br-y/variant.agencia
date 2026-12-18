import json
import queue
import re
import sys
import threading
import time
import unicodedata
from pathlib import Path

import anthropic
import numpy as np
import sounddevice as sd
from faster_whisper import WhisperModel
from kokoro import KPipeline

PASTA = Path(__file__).resolve().parent
CONFIG = json.loads((PASTA / "config.json").read_text(encoding="utf-8"))
BASE = json.loads((PASTA / "respostas.json").read_text(encoding="utf-8"))

TAXA_MIC = 16000
TAXA_VOZ = 24000
BLOCO = 480


def dispositivo(nome):
    if not nome:
        return None
    for i, d in enumerate(sd.query_devices()):
        if nome.lower() in d["name"].lower():
            return i
    print(f"Aviso: não achei o dispositivo '{nome}', usando o padrão.")
    return None


def norm(t):
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9 ]", " ", t)).strip()


IDX = [(b, [norm(f) for f in b["f"]]) for b in BASE]


def preenche(t):
    c = CONFIG
    return (t.replace("{nome}", c["nome"]).replace("{cidade}", c["cidade"])
             .replace("{preco}", c["preco"]).replace("{empresa}", c["empresa"] or "sua empresa"))


def buscar(fala, k=4):
    f = " " + norm(fala) + " "
    pal = {w for w in norm(fala).split() if len(w) > 2}
    notas = []
    for b, frases in IDX:
        melhor = 0
        for fr in frases:
            nw = len(fr.split())
            sc = (10 + nw if nw >= 2 else (10 if f.strip() == fr else 1.5)) if f" {fr} " in f else 0
            sc += sum(1.4 for w in fr.split() if len(w) > 2 and w in pal)
            melhor = max(melhor, sc / (nw + 1) ** 0.5)
        if melhor > 0.9:
            notas.append((melhor, b))
    notas.sort(key=lambda x: -x[0])
    return [b for _, b in notas[:k]]


def regras():
    c = CONFIG
    return f"""Você liga em nome de {c['nome']}, que vende {c['oferta']} para pequenas empresas de {c['cidade']}. Você está numa ligação telefônica com {c['empresa'] or 'uma empresa local'}, e sua resposta vai ser lida em voz alta.
Objetivo: {c['objetivo']}
Regras:
- Responda com UMA fala curta, no máximo duas frases, em português do Brasil, natural e simpática, como uma pessoa ao telefone.
- O texto da PESSOA vem de reconhecimento de voz e pode ter palavras erradas: entenda pelo sentido.
- Não diga por conta própria que é assistente virtual, robô ou IA. Se perguntarem se é robô, IA ou gravação, diga a verdade: é a assistente virtual de {c['nome']}. Nunca diga que é uma pessoa e nunca invente um nome próprio.
- Preço, só se perguntarem: {c['preco']}. Não invente outros valores, prazos ou promessas.
- Se a pessoa disser que não tem interesse, pedir para não ligar mais ou parecer incomodada, agradeça com educação e encerre.
- Se ela pedir algo que só {c['nome']} pode responder, diga que {c['nome']} vai retornar pelo WhatsApp.
- Não use emojis, listas, aspas nem marcações. Escreva só o que vai ser falado.
- Se a sua fala encerra a ligação (despedida, pessoa sem interesse, número confirmado e combinado), termine com a marca [FIM]."""


class Voz:
    def __init__(self):
        print("Carregando a voz...")
        self.pipe = KPipeline(lang_code="p")
        self.saida = dispositivo(CONFIG.get("saida_audio"))
        self.falando = False

    def falar(self, texto):
        partes = [np.asarray(a) for _, _, a in self.pipe(texto, voice=CONFIG.get("voz", "pf_dora"), speed=CONFIG.get("velocidade", 1.0))]
        if not partes:
            return
        som = np.concatenate(partes).astype(np.float32)
        self.falando = True
        try:
            sd.play(som, TAXA_VOZ, device=self.saida)
            sd.wait()
        finally:
            time.sleep(0.25)
            self.falando = False


class Ouvido:
    def __init__(self, voz):
        print("Carregando o reconhecimento de fala (na primeira vez baixa o modelo)...")
        self.modelo = WhisperModel(CONFIG.get("modelo_fala", "small"), device="cpu", compute_type="int8")
        self.voz = voz
        self.fila = queue.Queue()
        self.entrada = dispositivo(CONFIG.get("entrada_audio"))
        self.limite = 0.01

    def _cb(self, dados, frames, t, status):
        if not self.voz.falando:
            self.fila.put(dados[:, 0].copy())

    def calibrar(self, stream_ok=True):
        print("Medindo o barulho do ambiente (fique em silêncio 1 segundo)...")
        amostras = []
        fim = time.time() + 1.0
        while time.time() < fim:
            try:
                amostras.append(np.sqrt(np.mean(self.fila.get(timeout=0.5) ** 2)))
            except queue.Empty:
                pass
        ruido = float(np.median(amostras)) if amostras else 0.003
        self.limite = max(0.006, ruido * 3.2)

    def esvaziar(self):
        while not self.fila.empty():
            self.fila.get_nowait()

    def ouvir_frase(self):
        pausa = CONFIG.get("pausa_segundos", 1.2)
        partes, falou, silencio, inicio = [], False, 0.0, time.time()
        while True:
            try:
                b = self.fila.get(timeout=0.5)
            except queue.Empty:
                if not falou and time.time() - inicio > 25:
                    return ""
                continue
            nivel = float(np.sqrt(np.mean(b ** 2)))
            if nivel > self.limite:
                falou, silencio = True, 0.0
            elif falou:
                silencio += len(b) / TAXA_MIC
            if falou:
                partes.append(b)
                if silencio >= pausa:
                    break
            elif time.time() - inicio > 25:
                return ""
        audio = np.concatenate(partes).astype(np.float32)
        segs, _ = self.modelo.transcribe(audio, language="pt", beam_size=1, vad_filter=True)
        return " ".join(s.text.strip() for s in segs).strip()


def pensar(cliente, historico, fala):
    refs = buscar(fala)
    texto = f"PESSOA: {fala}"
    if refs:
        texto += "\n\nRespostas de referência para situações parecidas (use se encaixar, adapte ao que a pessoa disse):\n" + "\n".join(
            f'- Se disserem algo como "{", ".join(b["f"][:3])}": {preenche(b["r"])}' for b in refs)
    historico.append({"role": "user", "content": texto})
    try:
        r = cliente.messages.create(
            model=CONFIG.get("modelo_claude", "claude-opus-5-5"),
            max_tokens=1024,
            output_config={"effort": CONFIG.get("esforco", "low")},
            system=regras(),
            messages=historico,
        )
    except anthropic.AuthenticationError:
        print("\nERRO: a chave do Claude não foi encontrada ou é inválida. Veja o LEIA-ME.")
        sys.exit(1)
    except anthropic.RateLimitError:
        historico.pop()
        return "Só um instante, por favor.", False
    except anthropic.APIStatusError as e:
        historico.pop()
        print(f"\nErro do Claude ({e.status_code}).")
        return "Desculpa, pode repetir?", False
    except anthropic.APIConnectionError:
        historico.pop()
        print("\nSem conexão com o Claude.")
        return "Desculpa, a ligação falhou um pouquinho. Pode repetir?", False
    if r.stop_reason == "refusal":
        historico.pop()
        return "Desculpa, pode repetir?", False
    resposta = "".join(b.text for b in r.content if b.type == "text").strip()
    historico.append({"role": "assistant", "content": resposta})
    acabou = "[FIM]" in resposta.upper()
    resposta = re.sub(r"\[FIM\]", "", resposta, flags=re.I).strip().strip('"“”')
    return resposta, acabou


def listar():
    print(sd.query_devices())


def main():
    if "--dispositivos" in sys.argv:
        listar()
        return
    cliente = anthropic.Anthropic()
    voz = Voz()
    ouvido = Ouvido(voz)
    stream = sd.InputStream(samplerate=TAXA_MIC, channels=1, blocksize=BLOCO, dtype="float32",
                            device=ouvido.entrada, callback=ouvido._cb)
    with stream:
        ouvido.calibrar()
        while True:
            input("\nPronto. Ligue pra empresa e, quando atenderem, aperte ENTER (Ctrl+C sai)...")
            c = CONFIG
            abertura = f"Oi, tudo bem? Tô ligando da parte do {c['nome']}, ele cria sites pra empresas aqui de {c['cidade']}. " + \
                (f"Falo com a {c['empresa']}?" if c["empresa"] else "Posso falar com o responsável?") + " É bem rapidinho."
            historico = [{"role": "user", "content": "(A pessoa atendeu a ligação.)"}, {"role": "assistant", "content": abertura}]
            print(f"\nASSISTENTE: {abertura}")
            voz.falar(abertura)
            ouvido.esvaziar()
            while True:
                fala = ouvido.ouvir_frase()
                if not fala:
                    print("(silêncio longo, encerrando a ligação)")
                    break
                print(f"PESSOA: {fala}")
                resposta, acabou = pensar(cliente, historico, fala)
                print(f"ASSISTENTE: {resposta}")
                voz.falar(resposta)
                ouvido.esvaziar()
                if acabou:
                    print("(ligação encerrada)")
                    break


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nAté mais!")
