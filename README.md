# It Works in Gazebo

[![It Works in Gazebo: watch on YouTube](thumbnail.jpg)](https://youtu.be/f4yPq6zxHYI)

**▶ [Watch it on YouTube](https://youtu.be/f4yPq6zxHYI)**

> Hey Claude? Can you debug my robot?
> Is it the real one or the simulated one?

A song about every robot that is flawless in simulation and spins in circles on the table. I had the idea, made the track with [Suno](https://suno.com), and directed the video. The video code was written with [Claude](https://claude.com/claude-code): every frame is drawn on a canvas in JavaScript and timed to the song.

![A few seconds of the first chorus](docs/preview.gif)

## What you see

There is one joke, and it runs through everything: **the neon world is the simulation, the brown table is real life.**

- **The room:** midnight in the hostel. I ask Claude to debug my robot. It asks which one, then asks me to define "real".
- **Launch file at midnight:** Bengaluru goes to sleep one window at a time while Nav2 finds a map and a plan. SLAM says "I'm here". The wheel says no.
- **Your odometry's drifting:** the AI is very sweet about a very broken transform tree.
- **In Gazebo:** a perfect path around a perfect pavilion, real time factor 1.00. Then the same robot on the table. Days since last crash: 0.
- **RinoScientist:** the ID card (sleep: null), the "just shipped" post, Director of Jumper Wires, Senior Duct Tape Architect.
- **Micromouse:** solves the maze in simulation. The real one gets 11 cm, with an instant replay.
- **The interview:** a security camera, a SolidWorks certificate and a dream.
- **ನಾನು ಕನ್ನಡಿಗ:** dollu drummers, sugarcane, the flag, and the robot arriving by bullock cart. Then Mandya to the world.
- **Sim says yes, real says no:** the two robots finally meet, and the drop fills the screen with simulations.
- **The ending:** battery at 3%. "Hey ChatGPT?"

![Twelve frames from the video](docs/wall.jpg)

## The code

| File | Lines | What it is |
|---|---:|---|
| [`video/score.js`](video/score.js) | 60 | The timeline: every cut, every sung word with its time, and whose mouth moves. |
| [`video/lib.js`](video/lib.js) | 248 | The drawing kit: 2D helpers, a small 3D pipeline on a 2D canvas, the robot, the cartoon of me, the AI bubble, lip-sync and the simulator window. |
| [`video/scenes-a.js`](video/scenes-a.js) | 153 | 0:00 to 0:56: the room, verse 1, the first chorus. |
| [`video/scenes-b.js`](video/scenes-b.js) | 106 | 0:56 to 2:00: neon, RinoScientist, the build, the micromouse chorus. |
| [`video/scenes-c.js`](video/scenes-c.js) | 77 | 2:00 to the end: interview, Mandya, globe, drop, ending. |
| [`video/main.js`](video/main.js) | 33 | Puts it together: transitions, karaoke captions, glow and grain. |
| [`video/thumb.html`](video/thumb.html) | | The thumbnail: my photo over a scene drawn with the same parts. Without the photo it uses the cartoon. |
| [`video/tools/`](video/tools) | | Makes the lip-sync track and the YouTube captions. |
| [`art/build.py`](art/build.py) | 840 | The first version: one illustration per section. Results in [`images/`](images) and [`images-no-text/`](images-no-text). |

The lyrics, the Suno prompt and the image ideas are in [`gazebo-song-kit.md`](gazebo-song-kit.md). The upload text and captions are in [`youtube/`](youtube).

## How it works

1. **One timeline.** The song is exactly 120 BPM, so a bar is 2 seconds. Cuts sit on the beat in `score.js`, and captions, scenes and mouths all read the same file.
2. **Every frame is a function of time.** `renderAt(t)` draws the picture at second `t`, so several copies of Chrome can render different parts at once.
3. **The song drives the picture.** Bars, glow and city lights follow the loudness of the track. Mouth shapes come from the spelling of each word, and how far they open comes from the voice.

## Render it yourself

You need Node 22+, ffmpeg and Google Chrome. To use the full pipeline, put the song at `video/song.mp3`.

```bash
cd video
node engine/render.js stills 41.7 129.6   # single frames, saved in out/stills
npm run video                             # all 10,486 frames, saved as out/video.mp4
```

[`video/README.md`](video/README.md) has the command that adds the song.

## By the numbers

- 2:54 long, 10,486 frames, 1080p at 60 fps
- 39 shots, 43 timed lines in English and Kannada
- 1 robot that works, in Gazebo

The audio and the finished video aren't in this repo. The video is [on YouTube](https://youtu.be/f4yPq6zxHYI).

## Credits

- Inspired by [aditazzz](https://github.com/aditazzz/Suno-YouTube-aditazzz-Music) and the song [Look What I Can Do](https://youtu.be/SpaSjbRM8nQ), which gave this one its shape.
- The renderer in `video/engine/` is from [claude-animation-studio](https://github.com/i-afaqrashid/claude-animation-studio) by Afaq Rashid (MIT), with small changes. The fonts have their own licences in `video/engine/fonts/`.
