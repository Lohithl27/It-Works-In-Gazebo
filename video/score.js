// Timeline: every cut and every sung word. 120 BPM exactly, 1 beat = 0.5 s, 1 bar = 2 s, downbeat at 0.
(function (root) {
  const FPS = +((typeof process !== 'undefined' && process.env && process.env.FPS) || 30), DURATION = 174.76;
  // [start, scene, transition into it]
  const CUTS = [[0, 'open'], [3.75, 'room', 'none'], [15.5, 'launch', 'punch'], [20, 'map', 'zig'], [23.75, 'slam', 'punch'], [27.5, 'corner', 'punch'],
    [31.5, 'vibe', 'zig'], [35.25, 'tree', 'punch'], [40, 'sim1', 'flash'], [44.25, 'table', 'zig'], [47, 'works1', 'flash'], [48.5, 'beauty', 'punch'],
    [51.75, 'plug', 'zig'], [56, 'neon', 'punch'], [64, 'parade', 'zig'], [71, 'cad', 'punch'], [76.25, 'idcard', 'zig'], [79.5, 'phone', 'punch'],
    [83.5, 'wires', 'zig'], [86, 'tape', 'punch'], [88, 'build', 'punch'], [93, 'comic', 'punch'], [96, 'mazeSim', 'flash'], [100.25, 'mazeReal', 'zig'],
    [103, 'works2', 'flash'], [104.5, 'replay', 'zig'], [107.5, 'plug2', 'punch'], [111.75, 'proud', 'zig'], [115.5, 'crowd', 'punch'], [120, 'cctv', 'punch'],
    [128, 'mandya', 'flash'], [136, 'globe', 'zig'], [142, 'works3', 'flash'], [144, 'duo', 'punch'], [149.5, 'verdict', 'punch'], [153.5, 'chant', 'punch'],
    [156, 'drop', 'flash'], [164, 'decay', 'zig'], [169.25, 'outro', 'punch']];
  // who = whose voice it is in the song (checked by pitch): m = male, you · a = female, the AI bubble · g = gang. big: drawn by the scene, so no caption bar.
  const L = (who, words, o = {}) => { const w = words.split('|').map((s) => { const i = s.lastIndexOf('@'); return [s.slice(0, i), +s.slice(i + 1)]; }); return { who, w, t0: w[0][1], end: o.end, big: !!o.big }; };
  const LINES = [
    L('m', 'Hey@4.05|Claude?@4.3|Can@5.2|you@5.35|debug@5.52|my@5.98|robot?@6.2', { end: 6.85, big: 1 }),
    L('a', 'Is@7.5|it@7.75|the@7.86|real@8.04|one@8.25|or@8.5|the@8.76|simulated@8.94|one?@9.55', { end: 10.3, big: 1 }),
    L('a', 'Define@10.75|"real."@11.18', { end: 12.05, big: 1 }),
    L('m', 'Launch@16|file@16.4|at@16.95|midnight,@17.1|Bengaluru\'s@18|asleep@19', { end: 19.8 }),
    L('m', 'Nav2@20|got@20.85|a@21.3|map@21.5|and@21.85|a@22.25|plan@22.5|to@22.85|keep@23.1', { end: 23.7 }),
    L('m', 'SLAM@23.9|says@24.35|I\'m@24.72|here,@25.1|the@25.6|wheel@25.92|says@26.5|no@26.95', { end: 27.5 }),
    L('m', 'The@27.55|robot\'s@27.96|in@28.66|the@28.85|corner@28.98|with@29.3|nowhere@29.94|to@30.7|go@30.9', { end: 31.45 }),
    L('a', 'Your@31.55|odometry\'s@31.8|drifting,@32.7|but@33.65|your@33.9|vibe@34.1|is@34.5|on@34.65|point@34.85', { end: 35.3 }),
    L('a', 'I\'d@35.4|fix@35.65|the@35.95|transform@36.1|tree,@36.8|but@37.3|I@37.45|don\'t@37.68|wanna@37.92|disappoint@38.25', { end: 39.6 }),
    L('g', 'Look@40|at@40.4|it@40.74|go,@41.05|in@41.4|Gazebo@41.6', { end: 42.45 }),
    L('g', 'Perfect@42.5|little@42.9|path,@43.1|in@43.4|Gazebo@43.55', { end: 44.2 }),
    L('m', 'Put@44.25|it@44.45|on@44.64|the@44.82|table@45|and@45.4|it@45.72|spins@45.98|in@46.35|place@46.55', { end: 47 }),
    L('g', 'But@47|it@47.12|works@47.25|in@47.55|Gazebo!@47.7', { end: 48.5, big: 1 }),
    L('g', 'Flawless,@48.55|brilliant,@49.1|never@49.7|seen@49.88|a@50.2|thing@50.45|so@50.72|smooth@51', { end: 51.7 }),
    L('g', 'Please@51.8|don\'t@52.15|plug@52.55|it@52.86|in,@53.08|that\'s@53.5|the@53.95|only@54.15|proof@54.7', { end: 56 }),
    L('m', 'An@76.15|MTech,@76.4|a@77|part-time@77.12|job,@77.5|a@77.9|brand@78.03|called@78.2|RinoScientist@78.38', { end: 79.5 }),
    L('m', 'Posting@80|"just@80.65|shipped"@80.95|while@81.36|the@81.75|wiring\'s@82|still@82.5|taped@82.9', { end: 83.6 }),
    L('m', 'Director@83.75|of@84.52|Jumper@84.7|Wires@85.28', { end: 86, big: 1 }),
    L('m', 'Senior@86|Duct@86.45|Tape@86.78|Architect@87', { end: 88, big: 1 }),
    L('g', 'Click!@93.1|Build!@94.1|Launch!@94.9', { end: 96, big: 1 }),
    L('g', 'Look@96|at@96.35|it@96.74|go,@97.05|in@97.45|Gazebo@97.65', { end: 98.35 }),
    L('g', 'Micromouse@98.4|solved@98.95|the@99.2|maze,@99.35|in@99.6|Gazebo@99.7', { end: 100.2 }),
    L('m', 'The@100.25|real@100.4|one@100.6|hit@100.8|the@101|wall@101.12|at@101.5|the@101.75|very@101.96|first@102.15|turn@102.5', { end: 103 }),
    L('g', 'But@103|it@103.12|works@103.25|in@103.55|Gazebo!@103.7', { end: 104.4, big: 1 }),
    L('m', 'The@104.6|real@104.75|one@105|hit@105.2|the@105.4|wall@105.62|at@105.9|the@106.1|very@106.28|first@106.64|turn@106.94', { end: 107.6 }),
    L('g', 'Please@107.7|don\'t@108.2|plug@108.6|it@108.9|in,@109.1|that\'s@109.55|the@110.06|only@110.2|proof@110.6', { end: 111.7 }),
    L('g', 'Flawless,@111.9|brilliant,@113|you@113.65|should@113.85|be@114.05|so@114.32|proud@115', { end: 115.6 }),
    L('g', 'Say@115.8|it@116.2|a@116.5|little@116.72|louder@116.9|for@117.3|the@117.8|lab@117.98|crowd@118.3', { end: 119.8 }),
    L('a', 'What@120.77|are@120.88|your@121.04|qualifications?@121.16', { end: 122 }),
    L('a', 'I@123.17|have@123.38|a@123.56|SolidWorks@123.68|cert@124.3|and@124.62|a@124.77|dream.@124.88', { end: 125.3 }),
    L('a', 'And@125.55|where@125.72|are@125.88|you@126|from?@126.22', { end: 126.6 }),
    L('m', 'ನಾನು@126.7|ಕನ್ನಡಿಗ@127.1', { end: 127.95 }),
    L('g', 'ನಾನು@128|ಕನ್ನಡಿಗ!@128.7', { end: 131.4, big: 1 }),
    L('g', 'ಮಂಡ್ಯ@131.5|ಅಂದ್ರೆ@132.6|ಇಂಡಿಯಾ@133.1', { end: 133.8, big: 1 }),
    L('g', 'ಇಂಡಿಯಾ@133.9|ಅಂದ್ರೆ@134.7|ಮಂಡ್ಯ@135.2', { end: 136, big: 1 }),
    L('g', 'Mandya@136.1|to@137.1|the@137.4|world,@137.6', { end: 138.1 }),
    L('g', 'now@138.2|the@138.6|whole@139|world@139.9|knows@141', { end: 142.1 }),
    L('g', 'It@142.25|works@142.5|in@143.1|Gazebo!@143.35', { end: 144.3, big: 1 }),
    L('m', 'Sim@149.75|says@150.12|yes.@150.35', { end: 151, big: 1 }), L('m', 'Real@151.1|says@151.4|no.@151.7', { end: 153, big: 1 }),
    L('g', 'Gazebo!@153.8|Gazebo!@154.7|Gazebo!@155.6', { end: 157, big: 1 }),
    L('m', 'Your@169.84|battery@170.08|is@170.43|at@170.7|3%.@170.86', { end: 171.8, big: 1 }),
    L('a', 'Hey@173.22|ChatGPT?@173.58', { end: 174.4, big: 1 }),
  ];
  const S = { FPS, DURATION, CUTS, LINES, FORMAT: '16:9' };
  if (typeof module !== 'undefined') module.exports = S; root.SCORE = S;
})(globalThis);
