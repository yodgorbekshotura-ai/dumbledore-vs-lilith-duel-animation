# dumbledore-vs-lilith-duel-animation

Two animated films of a duel between Albus Dumbledore and Lilith. Every frame is drawn in code on an HTML canvas. The music, sound effects and voices are made in code too.

| Film | Length | Setting |
|---|---|---|
| A Worthy Dance | 4:00 | A ruined cathedral |
| A Melody Worth Finishing | 5:21 | A conservatory, London and the Thames |

## What you need

Node.js with Playwright and Chromium, Python 3 with numpy, and ffmpeg. If Node can't find a global Playwright, run `npm install playwright` in this folder. The frames come from Chromium, and four render workers run side by side.

## Build A Worthy Dance

```sh
python3 audio.py
for k in 0 1 2 3; do node render.js $k 4 & done; wait
for k in 0 1 2 3; do echo "file part0$k.mp4"; done > list.txt
ffmpeg -f concat -safe 0 -i list.txt -i score.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k A_Worthy_Dance.mp4
```

## Build A Melody Worth Finishing

Run `voice.js` first. The soundtrack and the mouth movements both use what it writes.

```sh
node voice.js
python3 audio2.py
for k in 0 1 2 3; do node render2.js $k 4 & done; wait
for k in 0 1 2 3; do echo "file pt2_0$k.mp4"; done > list2.txt
ffmpeg -f concat -safe 0 -i list2.txt -i score2.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k A_Melody_Worth_Finishing.mp4
```

These make large, high-quality files. For a smaller one, swap `-c:v copy` for `-c:v libx264 -crf 24`.

## Files

| File | What it does |
|---|---|
| `lib.js` | Drawing tools and effects: glow, smoke, lightning, debris |
| `chars.js`, `faces2.js` | Full-body characters and close-up faces |
| `sets.js`, `shots.js`, `film.html` | Sets, shots and page for the first film |
| `eng2.js`, `shots2.js`, `film2.html` | 3D camera, sets, shots and page for the second film |
| `voice.js` | Speech synthesizer and all the spoken lines |
| `audio.py`, `audio2.py` | Music and sound effects for each film |
| `render.js`, `render2.js` | Render the frames to video |
| `stills.js`, `stills2.js` | Save single frames: `mkdir -p stills && node stills2.js stills 20 155` |
| `scan.js`, `scan2.js` | Save one small frame per second: `node scan2.js stills 0 1` |
| `vchk.py` | Voice levels and a spectrogram: `python3 vchk.py 3 8` |

The second film reuses `lib.js`, `chars.js`, `faces2.js`, `sets.js` and `shots.js`, so a change there affects both.

Both films have bright flashes.
