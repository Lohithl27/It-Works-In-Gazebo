// Writes youtube/captions.srt from score.js: node video/tools/captions.js
const fs = require('fs'), path = require('path'), { LINES } = require('../score.js');
const f = (t) => { const ms = Math.round(t * 1000), p = (n, k = 2) => String(n).padStart(k, '0'); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
const out = LINES.map((l, i) => { const next = LINES[i + 1] ? LINES[i + 1].t0 - .02 : 174.76; return `${i + 1}\n${f(l.t0)} --> ${f(Math.min(Math.max(l.end, l.t0 + .8), next))}\n${l.w.map((w) => w[0]).join(' ')}\n`; });
fs.writeFileSync(path.join(__dirname, '../../youtube/captions.srt'), out.join('\n')); console.log(out.length, 'captions');
