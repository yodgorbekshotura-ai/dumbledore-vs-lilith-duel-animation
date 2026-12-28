"""Makes every sound in the app. Needs numpy, scipy and ffmpeg. Run: python3 tools/sounds.py"""
import os, subprocess, tempfile
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../app/src/main/res/raw')
rng = np.random.default_rng(7)

def t(d): return np.arange(int(SR * d)) / SR
def noise(d): return rng.standard_normal(int(SR * d))
def band(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def low(x, hi): return sosfilt(butter(3, hi, fs=SR, output='sos'), x)
def tone(freq):                       # freq: array of Hz over time
    return np.sin(2 * np.pi * np.cumsum(freq) / SR)
def shape(d, attack, release):        # smooth rise and fall
    x = t(d); return np.minimum(1, x / attack) * np.clip((d - x) / release, 0, 1) ** 1.5
def mix(d, *parts):                   # parts: (start seconds, sound, level)
    out = np.zeros(int(SR * d))
    for at, s, g in parts:
        i = int(at * SR); s = s[:max(0, len(out) - i)]; out[i:i + len(s)] += g * s
    return out
def bell(f, d, partials=((1, 1), (2.0, .5), (2.76, .35), (5.4, .18), (8.9, .07))):
    x = t(d); return sum(a * np.sin(2 * np.pi * f * r * x) * np.exp(-x * (2.2 + r * 1.1) / d * 1.6) for r, a in partials)
def room(x, d=1.1, wet=.3):
    ir = noise(d) * np.exp(-t(d) * 6 / d); ir = low(ir, 6000); ir /= np.sqrt((ir ** 2).sum())
    y = np.concatenate([x, np.zeros(int(SR * d * .6))]); return y + wet * fftconvolve(y, ir)[:len(y)]
def sparkle(d, n, lo=1800, hi=5200):
    return mix(d, *[(rng.uniform(0, d * .7), bell(rng.uniform(lo, hi), .35), rng.uniform(.1, .35)) for _ in range(n)])
def coin(): f = rng.uniform(2600, 5200); return bell(f, .28, ((1, 1), (1.51, .7), (2.32, .5), (3.6, .3)))
def coins(d, n): return mix(d, *[(abs(rng.normal(0, d * .3)), coin(), rng.uniform(.2, .8)) for _ in range(n)])
def flap(): return band(noise(.22), 120, 1100) * np.sin(np.pi * t(.22) / .22) ** 2
def fire(d): 
    body = band(noise(d), 90, 900) * (1 + .5 * low(noise(d), 14) * 14)
    crackle = band((rng.random(int(SR * d)) > .9992) * rng.uniform(.4, 1, int(SR * d)) * 14, 1200, 6000)
    return (body * .8 + crackle) * shape(d, .18, d * .7)

def castle():
    return room(mix(2.0, (0, bell(196, 2.0), .9), (.02, bell(392, 1.6), .3), (.25, sparkle(1.5, 9), .5)), wet=.45)
def friends():
    x = t(.42); song = tone(1150 + 700 * x / .42 + 45 * np.sin(2 * np.pi * 26 * x)) * shape(.42, .04, .2)
    return room(mix(1.5, (0, coins(.7, 9), .6), (.35, song, .45), (.75, song, .3)))
def dragon():
    x = t(1.7); f = 62 + 26 * np.sin(np.pi * x / 1.7) + 5 * low(noise(1.7), 20) * 10
    growl = np.tanh(3 * (tone(f) + .6 * tone(f * 2.02) + .4 * tone(f * 3.03)) * (.7 + .3 * np.sin(2 * np.pi * 27 * x)))
    growl = low(growl, 1500) + .5 * band(growl, 350, 1100)
    return room(mix(1.9, (0, growl * shape(1.7, .12, 1.0), .7), (.35, fire(1.5), 1.1)), wet=.35)
def library():
    page = lambda: band(noise(.16), 900, 6500) * np.sin(np.pi * t(.16) / .16) ** 1.5
    return room(mix(1.6, *[(i * .13, page(), .3 + .1 * (i % 2)) for i in range(6)], (.5, bell(784, 1), .35), (.68, bell(1175, .9), .3)))
def stag():
    return room(mix(2.0, *[(i * .11, bell(f, 1.3, ((1, 1), (2, .25), (3, .08))), .45) for i, f in enumerate((440, 554, 659, 880, 1109, 1319))], (.5, sparkle(1.2, 7), .3)), wet=.55)
def treasure(): return room(mix(1.3, (0, coins(1.0, 24), .8), (.05, bell(1568, .8), .3)), wet=.22)
def phoenix():
    def cry(a, b, d): x = t(d); f = a + (b - a) * np.sin(np.pi * .5 * x / d) + 18 * np.sin(2 * np.pi * 6.5 * x); return (tone(f) + .3 * tone(2 * f) + .12 * tone(3 * f)) * shape(d, .06, d * .6)
    return room(mix(2.0, (0, cry(520, 880, .7), .6), (.55, cry(880, 1320, 1.1), .6), (.1, fire(1.4), .25)), wet=.55)
def hatchling():
    x = t(.22); squeak = (tone(620 + 520 * np.sin(np.pi * x / .22)) + .4 * tone(1240 + 1040 * np.sin(np.pi * x / .22))) * shape(.22, .03, .12)
    return room(mix(1.2, (0, squeak, .5), (.24, squeak, .4), (.45, fire(.6), .9)), wet=.2)
def hall():
    x = t(2.2); voices = sum(tone(np.full(len(x), f * d) + 3 * np.sin(2 * np.pi * (5 + d) * x)) for f in (220, 277.2, 329.6, 440) for d in (.997, 1, 1.004))
    return room(voices / 12 * shape(2.2, .5, 1.2) * 1.4 + mix(2.2, (.2, sparkle(1.5, 6), .3)), wet=.6)
def eaglehorse():
    x = t(.6); f = 2300 - 900 * x / .6 + 60 * np.sin(2 * np.pi * 34 * x)
    cry = low((tone(f) + .5 * tone(f * 1.5)) * shape(.6, .02, .4) + .15 * band(noise(.6), 1500, 4000) * shape(.6, .02, .4), 5000)
    return room(mix(1.6, (0, flap(), 1.1), (.27, flap(), 1), (.5, cry, .5), (.62, flap(), .7)), wet=.4)
def owl():
    def hoot(f, d): x = t(d); return (tone(f - 25 * x / d + 4 * np.sin(2 * np.pi * 6 * x)) + .22 * tone(2 * (f - 25 * x / d))) * shape(d, .06, d * .5) + .03 * band(noise(d), 300, 900) * shape(d, .06, d * .5)
    return room(mix(1.7, (0, hoot(370, .26), .7), (.34, hoot(370, .2), .5), (.62, hoot(355, .75), .8)), wet=.45)
def potions():
    def bubble(): d = rng.uniform(.05, .14); x = t(d); f = rng.uniform(260, 900); return tone(f * (1 + 1.3 * x / d)) * np.sin(np.pi * x / d)
    return room(mix(1.6, *[(rng.uniform(0, 1.2), bubble(), rng.uniform(.3, .8)) for _ in range(22)], (.3, sparkle(1.1, 6), .3)), wet=.25)
def swipe():
    d = .5; x = t(d); s = sum(band(noise(d), c, c * 1.7) * np.exp(-((x - (i + 1) * .075) / .07) ** 2) for i, c in enumerate((400, 800, 1500, 2600, 4200)))
    return mix(.8, (0, s, .8), (.15, sparkle(.6, 6), .5))

def unicorn():
    x = t(.9); f = (900 + 420 * np.exp(-x * 2.2)) * (1 + .035 * np.sin(2 * np.pi * 13 * x)); whinny = (tone(f) + .45 * tone(2 * f) + .2 * tone(3 * f)) * (.75 + .25 * np.sin(2 * np.pi * 13 * x)) * shape(.9, .05, .6)
    return room(mix(2.0, (0, bell(1047, 1.2), .35), (.12, bell(1319, 1.1), .3), (.24, bell(1568, 1.1), .3), (.45, whinny, .3), (.5, sparkle(1.3, 8), .35)), wet=.5)
def sea():
    x = t(2.2); wave = low(noise(2.2), 1400) * np.sin(np.pi * x / 2.2) ** 2 * 2
    v = t(1.4); f = 587 + 110 * np.sin(np.pi * v / 1.4) + 7 * np.sin(2 * np.pi * 5.5 * v)
    return room(mix(2.2, (0, wave, .7), (.5, (tone(f) + .25 * tone(2 * f)) * shape(1.4, .25, .8), .4)), wet=.6)
def train():
    whistle = sum(tone(np.minimum(1, .93 + t(1.0) * .6) * f) for f in (523, 622, 740, 880)) / 4 * shape(1.0, .06, .3) + .1 * band(noise(1.0), 1500, 5000) * shape(1.0, .05, .3)
    chuff = lambda: band(noise(.16), 150, 2600) * np.exp(-t(.16) * 22)
    return room(mix(2.0, (0, whistle, .6), *[(.95 + i * .2, chuff(), 1.1) for i in range(5)]), wet=.4)
def wolf():
    x = t(1.9); f = np.interp(x, [0, .35, 1.2, 1.9], [290, 520, 500, 360]) + 5 * np.sin(2 * np.pi * 5 * x)
    return room((tone(f) + .4 * tone(2 * f) + .16 * tone(3 * f)) * shape(1.9, .2, .9) + .02 * band(noise(1.9), 400, 1500), wet=.7)
def fairies():
    def giggle(f): return mix(.6, *[(i * .085, (lambda x: (tone(f * (1.12 - .05 * i) * (1 + .25 * np.sin(np.pi * x / .07))) + .3 * tone(2 * f * (1 + .25 * np.sin(np.pi * x / .07)))) * np.sin(np.pi * x / .07))(t(.07)), .6 - .06 * i) for i in range(6)])
    return room(mix(1.8, *[(i * .09, bell(f, .6), .3) for i, f in enumerate((2093, 2637, 3136, 2637, 3520))], (.4, giggle(1250), .4), (.85, giggle(1500), .35)), wet=.4)

for make in (castle, friends, dragon, library, stag, treasure, phoenix, hatchling, hall, eaglehorse, owl, potions, swipe,
             unicorn, sea, train, wolf, fairies):
    y = make(); y = y - y.mean()
    fade = int(.05 * SR); y[-fade:] *= np.linspace(1, 0, fade); y[:88] *= np.linspace(0, 1, 88)
    y = y / np.abs(y).max()
    loud = np.sqrt(np.mean(y[:SR] ** 2)); y = np.tanh(y * min(3, .2 / loud)); y *= min(.9 / np.abs(y).max(), .2 / np.sqrt(np.mean(y[:SR] ** 2)))
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        wavfile.write(f.name, SR, (y * 32767).astype(np.int16))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f.name, '-c:a', 'libvorbis', '-q:a', '4', '-map_metadata', '-1', f'{OUT}/snd_{make.__name__}.ogg'], check=True)
    spec = np.abs(np.fft.rfft(y)); centre = (spec * np.fft.rfftfreq(len(y), 1 / SR)).sum() / spec.sum()
    print(f'{make.__name__:11} {len(y)/SR:.2f}s peak {np.abs(y).max():.2f} rms {np.sqrt(np.mean(y[:SR]**2)):.2f} centre {centre:5.0f} Hz')
