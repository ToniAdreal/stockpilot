"""Generate StockPilot demo v2 narration with edge-tts (en-US-GuyNeural).
One mp3 per scene, saved under video-assets/render-v2/audio/ (home disk).
Rebuild of the lost v2 audio; same voice and text as the lost build.
"""
import asyncio
import os
import edge_tts

VOICE = "en-US-GuyNeural"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "audio")

SCENES = {
    "s1": "Meet StockPilot — a read-only research agent for tokenized stocks on Base.",
    "s2": "Tokenized stocks trade around the clock. But a token is not always one share, and market quotes can drift away from the reference value unnoticed.",
    "s3": "Give StockPilot a symbol — for example ANTc. It reads the public Tokenized Stocks API: contract, supply, multiplier, and the Chainlink NAV reference. This demo uses a recorded snapshot, labeled on screen.",
    "s4": "One click builds the brief. Total supply: thirteen thousand, four hundred fifty-one tokens. Multiplier: one. NAV per token: one hundred sixteen dollars and nine cents. Every figure is sourced.",
    "s5": "Add a market quote, and StockPilot compares it with NAV. This demo quote sits ten percent above the reference — past the five percent threshold, so the deviation alert fires. Risk flags and sources are always shown.",
    "s6": "Pin tokens to the watchlist to track them. ANTc carries its deviation alert. SANc has no published NAV yet, so StockPilot says so — instead of inventing a price.",
    "s7": "StockPilot. Sourced research briefs for tokenized stocks. Try the demo, and read the code on GitHub.",
}


async def one(name, text):
    path = os.path.join(OUT, f"{name}.mp3")
    if os.path.exists(path) and os.path.getsize(path) > 1000:
        print(f"skip {name} (exists)")
        return
    comm = edge_tts.Communicate(text, VOICE)
    await comm.save(path)
    print(f"wrote {path} ({os.path.getsize(path)} bytes)")


async def main():
    os.makedirs(OUT, exist_ok=True)
    for name, text in SCENES.items():
        await one(name, text)


if __name__ == "__main__":
    asyncio.run(main())
