# It Works in Gazebo: music video source
- `score.js`: every cut and every sung word with its time. Fix a lyric or its timing here.
- `voice.js`: mouth-movement loudness for the lip-sync. In `score.js`, `who` sets whose mouth moves: m = you, a = AI bubble, g = gang.
- `scenes-a.js` (0:00-0:56), `scenes-b.js` (0:56-2:00), `scenes-c.js` (2:00-end): the scenes. `lib.js`: robot, characters, 3D, simulator window. `main.js`: transitions, captions, glow.

Preview frames: `node engine/render.js stills 41.7 129.6` (saved in `out/stills`)

Full render, then add the song:

    FPS=60 JPEG=1 node engine/render.js video 7
    ffmpeg -i out/video.mp4 -i song.mp3 -map 0:v -map 1:a:0 -c:v libx264 -preset faster -b:v 20M -maxrate 32M -bufsize 48M -pix_fmt yuv420p -c:a aac -b:a 320k -t 174.76 -movflags +faststart "../It Works In Gazebo - Music Video.mp4"
