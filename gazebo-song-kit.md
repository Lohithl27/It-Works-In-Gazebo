# It Works in Gazebo — Suno + video kit

## 1. Suno "Style of Music" field

**Full version (Suno v4.5 and later, under 1000 characters):**

```
Upbeat comedic electro-pop with a nerdcore edge, 128 BPM, key of A major. Bouncy plucked synth bass, crisp four-on-the-floor kick, handclaps, bright chiptune arpeggios and glitchy robot servo sound effects. Confident, playful young Indian male lead vocal, half-sung half-rapped verses with tight comedic timing, big melodic sing-along chorus with stacked gang vocals shouting "Gazebo". Intro, break and outro are dry spoken dialogue between the male singer and a calm, polite female AI assistant voice, almost no music under the speech. Short stomp-and-shout break. Bridge switches to Karnataka folk percussion: thundering dollu and tamate drums, nadaswaram lead, crowd chant energy in Kannada. Final chorus fuses the folk drums with the synth-pop beat, key lifts up a whole step. Half-time bass-heavy breakdown, then an explosive EDM drop with chanted hook. Abrupt comedic ending on a spoken line. Clean modern pop production, punchy, radio-ready, funny but not novelty-cheap.
```

**Short version (older models, under 200 characters):**

```
comedic electro-pop, nerdcore, 128 BPM, male vocal, gang-chant chorus, spoken AI dialogue intro/outro, chiptune synths, Kannada folk drum bridge (dollu, tamate, nadaswaram), EDM drop
```

**Settings:** Custom mode on, Instrumental off. Weirdness about 40%, Style Influence about 70%. Title: `It Works in Gazebo`. If there is an "Exclude styles" box: `ballad, slow, acoustic guitar, autotune-heavy trap, lo-fi`.

## 2. Suno "Lyrics" field (paste as is)

```
[Intro]
[Spoken dialogue, no drums, soft synth pad]
[Male voice] Hey Claude? Can you debug my robot?
[Calm female AI voice] Is it the real one or the simulated one?
[Male voice, long pause] ...Define "real."

[Verse 1]
[Beat drops in, half-rapped]
Launch file at midnight, Bengaluru's asleep
Nav2 got a map and a plan to keep
SLAM says I'm here, the wheel says no
The robot's in the corner with nowhere to go

[Pre-Chorus]
[Female AI voice, sweet, building]
Your odometry's drifting, but your vibe is on point
I'd fix the transform tree, but I don't wanna disappoint

[Chorus]
[Big sing-along, gang vocals on "Gazebo"]
Look at it go, in Gazebo
Perfect little path, in Gazebo
Put it on the table and it spins in place
But it works in Gazebo!
Flawless, brilliant, never seen a thing so smooth
Please don't plug it in, that's the only proof

[Post-Chorus]
[Chant, claps]
Gazebo, Gazebo, it works in Gazebo

[Verse 2]
[Swagger, deadpan]
An MTech, a part-time job, a brand called RinoScientist
Posting "just shipped" while the wiring's still taped
Director of Jumper Wires
Senior Duct Tape Architect

[Break]
[Stomps and shouts, drums only]
Click! Build! Launch!

[Chorus]
[Bigger, more gang vocals]
Look at it go, in Gazebo
Micromouse solved the maze, in Gazebo
The real one hit the wall at the very first turn
But it works in Gazebo!
Flawless, brilliant, you should be so proud
Say it a little louder for the lab crowd

[Bridge]
[Music cuts, spoken interview]
[Female AI voice] What are your qualifications?
[Male voice] I have a SolidWorks cert and a dream.
[Female AI voice] And where are you from?
[Dollu and tamate drums explode, crowd shout in Kannada]
ನಾನು ಕನ್ನಡಿಗ!
ಮಂಡ್ಯ ಅಂದ್ರೆ ಇಂಡಿಯಾ, ಇಂಡಿಯಾ ಅಂದ್ರೆ ಮಂಡ್ಯ

[Final Chorus]
[Key change up, folk drums plus synths, full crowd]
Look at it go, in Gazebo
Kannadiga on the code, in Gazebo
Mandya to the world, now the whole world knows
It works in Gazebo!

[Breakdown]
[Half-time, bass only, deadpan]
Sim says yes. Real says no.

[Drop]
[EDM drop, chanted]
Gazebo! Gazebo! Gazebo!

[Outro]
[Music stops dead, spoken]
[Female AI voice] Your battery is at 3%.
[Male voice] Hey ChatGPT?
[End]
```

Notes on what I changed from your draft:

- **Verse 3 is left out.** Your placeholder text would be sung literally. When the resume verse is ready, add it as `[Verse 3]` right before `[Bridge]` and regenerate (or use Suno's Replace Section).
- **The bracketed transliterations are removed.** Suno sings anything in round brackets as backing vocals, so the Kannada lines would be sung twice. If Suno mispronounces the Kannada script, swap those two lines for `Naanu Kannadiga!` and `Mandya andre India, India andre Mandya`.
- Generate 4 to 6 takes. Pick on two things: the spoken intro lands as two distinct voices, and the Kannada chant is clear.

## 3. Images for the video

The reference video gives each song section its own visual world and keeps one look across all of them. Same plan here, built on one running gag: **the left half of the frame is the simulation (perfect), the right half is the real lab (chaos).**

**Style block (append to every prompt so the images match):**

```
flat 2D vector illustration with subtle grain, dusk blue-hour palette of deep indigo and navy, neon magenta and cyan outlines, warm tungsten orange accents, bold clean shapes, cinematic wide composition, 16:9, no text, no watermark
```

**Recurring characters (paste the same description each time):**

- **The robot:** `a small two-wheeled differential-drive robot with a round lidar puck on top, one googly camera eye, exposed breadboard, colourful jumper wires and strips of silver duct tape`
- **The engineer:** `a young Indian engineering student in a dark hoodie with messy hair and tired eyes` (or upload your own photo as a character reference)
- **The AI:** `a soft glowing orange speech-bubble shape on a laptop screen`

| # | Section | Image prompt (add robot/engineer description + style block) | Text to add in the editor |
|---|---|---|---|
| 1 | Intro | Dark hostel room at midnight, the engineer lit only by a laptop, the AI bubble glowing on screen, the robot sitting dead on the desk beside a cold cup of chai | Chat bubbles with the three intro lines |
| 2 | Verse 1 | Bengaluru skyline asleep at night seen through a window, foreground terminal window with a launch file scrolling, a glowing occupancy-grid map floating in the air | `ros2 launch` typing |
| 3 | Verse 1 (end) | Top-down view of a lab floor, the robot wedged in a corner facing the wall, a dotted planned path on the floor going the opposite way | "SLAM: I'm here" / "Wheel: no" |
| 4 | Pre-chorus | The AI bubble with a sweet reassuring smile, behind it a tangled transform tree diagram shaped like a messy banyan tree with broken branches | none |
| 5 | Chorus 1 | Split screen: left, a pristine grey grid simulation world with the robot gliding along a perfect glowing green path; right, the same robot on a wooden table spinning in circles with motion-blur rings, wires flying | "IN GAZEBO" / "ON THE TABLE" |
| 6 | Post-chorus | The word-shaped neon sign frame (blank) glowing over a city skyline at dusk, tiny simulated robots lined up along the rooftops like a marching band | GAZEBO in neon |
| 7 | Verse 2 | A corporate-style ID card and LinkedIn-like profile layout on a desk, surrounded by duct tape rolls, jumper wires, and a phone showing a rocket emoji post | "Director of Jumper Wires", "Senior Duct Tape Architect" |
| 8 | Break | Three-panel comic strip: a finger hitting a key, a progress bar filling, a robot firing off like a rocket | CLICK! BUILD! LAUNCH! |
| 9 | Chorus 2 | Split screen: left, a micromouse robot racing cleanly through a neon maze seen from above; right, the same mouse crumpled nose-first into the very first wall, a tiny puff of smoke | none |
| 10 | Chorus 2 (end) | A college lab crowd of students clapping and cheering around a laptop screen, nobody looking at the broken robot on the floor behind them | none |
| 11 | Bridge (interview) | Security-camera style view of a job interview room, the engineer across from a laptop with the AI bubble, a framed SolidWorks certificate propped on the table | "I have a SolidWorks cert and a dream." |
| 12 | Bridge (Kannada) | Mandya sugarcane fields at golden sunrise, dollu kunitha drummers mid-jump, a huge red and yellow Karnataka flag waving, the little robot riding on a bullock cart | ನಾನು ಕನ್ನಡಿಗ! |
| 13 | Final chorus | A glowing map line running from Mandya across a stylised globe, simulated robots circling the Earth like satellites, red and yellow streamers | "Mandya to the world" |
| 14 | Breakdown | Pure black frame split in half: left a green tick mark made of grid lines, right a red cross made of duct tape | "Sim says yes." / "Real says no." |
| 15 | Drop | Hundreds of simulation windows tiling the whole frame like a stadium crowd, each one with a robot doing a perfect lap, strobing magenta and cyan | GAZEBO! x3 |
| 16 | Outro | Back to the midnight room, the robot slumped with a red blinking battery icon above it, the engineer opening a second browser tab with a sly look | "Battery: 3%" then "Hey ChatGPT?" |

**Thumbnail:** `Split image: left a perfect glowing simulation grid with a tiny robot on a flawless green path, right the same robot upside down on a messy desk with duct tape and wires, neon magenta outline dividing the halves, dusk skyline behind` + style block. Add the title "IT WORKS IN GAZEBO" in a monospaced font yourself.

**Practical tips**

- Keep all text out of the generated images and add it in your editor. Image models garble words, and Kannada script especially.
- Make 2 or 3 variations of images 5, 9 and 15. The choruses repeat, so you need more frames there.
- Cut on the beat: at 128 BPM one bar is about 1.9 seconds, so hold each image for 2 or 4 bars.
