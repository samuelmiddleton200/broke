"""Builds index.html: the new one-screen game, drawn with the original game's town kit and sign font."""
import io, re, subprocess, os
here = os.path.dirname(os.path.abspath(__file__))
old = subprocess.check_output(['git', '-C', here, 'show', '5afa3bd:index.html']).decode('utf8')
font = re.search(r'@font-face\{[^}]*\}', old).group(0)
kit = old[old.index('/* ---- drawing the town'):old.index('function drawHouse')]
kit += old[old.index('function drawHouse'):old.index('function forSign')]
kit += old[old.index('const WALLS='):old.index('function drawOwned')]
kit += old[old.index('function mower('):old.index('function drawLawn')]
kit += old[old.index('function truckAt'):old.index('/* plots sit')]
kit += old[old.index('/* plots sit'):old.index('function plotFor')]
kit += old[old.index('function filler'):old.index('let vb=null')]

TOWN = r"""
// ---- the town behind everything. Customers' houses are in colour; a pin shows who has been mowed.
const cl = (x, a, b) => Math.max(a, Math.min(b, x));
let drawn = '';
// the original 56 lots first (so saved games keep their houses), then rings of new streets around them
let PLOTS = null;
function plots() {
  if (PLOTS) return PLOTS;
  const far = []; for (let i = -6; i < PG + 6; i++) for (let j = -6; j < PG + 6; j++) if (i < 0 || j < 0 || i >= PG || j >= PG) far.push([i, j]);
  const d = a => Math.hypot(a[0] - 3.5, a[1] - 3.4); far.sort((a, b) => d(a) - d(b));
  return PLOTS = [...ORDER, ...far];
}
function town() {
  const m = el('map'), W = innerWidth, H = innerHeight;
  // one house can stand for several customers once the business is huge
  const each = Math.max(1, Math.ceil(G.homes / 390)), shown = Math.min(390, Math.ceil(G.homes / each));
  const doneN = G.homes ? Math.floor(G.mowed / G.homes * shown) : 0;
  const mowing = G.state === 'run' ? Math.min(out().reduce((a, n) => a + n, 0), 30, shown - doneN) : 0;
  const key = [W, H, season(), shown, doneN, mowing].join('|');
  if (key === drawn) return; drawn = key;
  const index = {}; plots().forEach((o, n) => index[o] = n);
  const zoom = Math.sqrt(Math.max(1, shown / 40)), edge = zoom > 1.2 ? 8 : 3;
  el('each').textContent = each > 1 ? `1 house = ${each} customers` : '';
  const N = pp(PG - 1) + 2; OX = OY = 0; let s = '', top = '';
  for (let k = -5; k <= 7; k++) { const r = k * 5 + 4; s += flat(r, -30, 1, N + 60, 'var(--way)') + flat(-30, r, N + 60, 1, 'var(--way)'); }
  const L = []; for (let i = -edge; i < PG + edge; i++) for (let j = -edge; j < PG + edge; j++) L.push([i, j]);
  L.sort((a, b) => a[0] + a[1] - b[0] - b[1] || a[0] - b[0]);
  for (const [i, j] of L) {
    OX = pp(i); OY = pp(j);
    const n = index[[i, j]] ?? -1, c = n >= 0 && n < shown ? { id: n + 1, done: n < doneN } : null;
    if (i === 3 && j === 3) { s += drawHouse(1, '#fff3d2', '#c4301d', { yard: 1 }); continue; }
    if (!c) { s += filler(Math.abs(i), Math.abs(j)); continue; }
    s += flat(.1, .1, 1.8, 1.8, c.done ? 'var(--grass2)' : '#5da845') + drawHouse(c.id % 2, WALLS[c.id % 5], ['#a5482f', '#3f5d7d', '#2f6a66'][c.id % 3], {});
    const here = n >= doneN && n < doneN + mowing;
    if (here) s += '<g class="mowing">' + mower(.45, 1.65, 0) + '</g>';
    const [x, y] = pt(1, 1, 62).split(',').map(Number);
    top += `<circle cx="${x}" cy="${y}" r="7" fill="${c.done ? '#00674a' : here ? '#fff' : '#ffc91f'}" stroke="#20262b" stroke-width="2"/>` + (c.done ? `<path d="M${x - 3} ${y}l2 3 4-6" fill="none" stroke="#fff" stroke-width="2"/>` : '');
  }
  OX = OY = 0;
  const w = Math.max(760, W * .62) * zoom, h = w * H / W, cy = 9 * TS;
  m.innerHTML = `<svg viewBox="${-w / 2} ${cy - h / 2} ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-label="Your town">${s}${top}</svg>`;
}
"""

CSS = r"""
:root{--ink:#20262b;--mute:#566067;--line:#dde2dc;--sign:#00674a;--yel:#ffc91f;--bad:#b92d1c;--grass:#8fce66;--grass2:#82c25a;--way:#6d7780}
body.s1{--grass:#79be55;--grass2:#6cb14a}body.s2{--grass:#d3aa52;--grass2:#c69b45}body.s3{--grass:#eef4f7;--grass2:#e0e9ee;--way:#8a959e}
*{box-sizing:border-box}html,body{margin:0;height:100%;overflow:hidden}
body{font:15px/1.3 Sign,system-ui,sans-serif;color:var(--ink);background:var(--grass);font-variant-numeric:tabular-nums;user-select:none}
#map,#map svg{position:fixed;inset:0;width:100%;height:100%;display:block}
.mowing{animation:mow 1.2s ease-in-out infinite alternate}@keyframes mow{to{transform:translate(34px,-17px)}}
.panel{position:fixed;background:#fffffff2;border-radius:16px;box-shadow:0 8px 30px #0003;padding:14px 16px}
#top{position:fixed;top:12px;left:0;right:0;display:flex;justify-content:center;gap:10px}
.stat{background:#fff;border-radius:12px;padding:6px 16px 4px;min-width:130px;text-align:center;box-shadow:0 4px 14px #0002}.stat small{display:block;color:var(--mute);font-size:12px}.stat b{font-size:24px;line-height:1.15}
.stat.money{background:var(--sign);color:#fff}.stat.money small{color:#cfe8dd}.stat.clock{min-width:240px;background:var(--ink);color:#fff}.stat.clock small{color:#b9c3c9}
.speeds{display:flex;align-items:center;gap:4px;background:#fff;border-radius:12px;padding:6px;box-shadow:0 4px 14px #0002}.speeds button{width:46px;height:40px}.speeds .on{background:var(--ink);color:#fff}
#left{left:12px;top:80px;width:270px}#right{right:12px;top:80px;width:310px}
#mid{left:50%;top:80px;transform:translateX(-50%);width:390px;box-shadow:0 14px 60px #0006}
h1{font-size:44px;line-height:1;margin:2px 0 10px}h2{font-size:19px;margin:0 0 6px}h3{font-size:15px;margin:12px 0 4px;border-top:1px solid var(--line);padding-top:8px}p{margin:0 0 8px}ul{margin:0 0 8px;padding-left:18px}
.row{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:28px}.row small{display:block;color:var(--mute);font-size:12px;line-height:1.1}.row.big{font-size:19px;border-top:2px solid var(--ink);margin-top:6px;padding-top:4px}
.end{display:flex;align-items:center;gap:6px;flex:none}.note{color:var(--mute);font-size:13px;margin:0 0 4px}.bad{color:var(--bad)!important}.good{color:var(--sign)}
button{font:inherit;font-weight:700;border:0;border-radius:9px;background:#e8ece5;color:var(--ink);cursor:pointer;padding:5px 9px}button:disabled{opacity:.4;cursor:default}button:hover:not(:disabled){filter:brightness(.95)}
.step{display:flex;align-items:center;gap:4px}.step b{min-width:52px;text-align:center}.step button{width:32px;height:32px;font-size:20px;background:var(--ink);color:#fff;padding:0}
.wide{width:100%;margin-top:6px;padding:9px}.go{background:var(--yel);font-size:18px;padding:12px}.warn{background:var(--yel)}.mini{font-size:12px;padding:3px 7px}
.meter{display:inline-block;flex:1;min-width:64px;height:9px;background:#dfe4db;border-radius:5px;overflow:hidden}.meter i{display:block;height:100%}
.shop{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:8px}.shop button{text-align:left;padding:6px 8px;line-height:1.2}.shop b{display:block;font-size:13px}.shop small{display:block;font-weight:500;font-size:11px;color:var(--mute)}
#each{position:fixed;left:14px;bottom:12px;font-weight:700;background:#fffc;border-radius:8px;padding:3px 9px}#each:empty{display:none}
.four{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:4px;margin:4px 0}.four button{font-size:12px;padding:7px 2px}.mw{padding:2px 0}.mw .row{min-height:24px}.count{min-width:34px;text-align:right}
#feed{position:fixed;left:50%;bottom:12px;transform:translateX(-50%);display:flex;flex-direction:column;gap:4px;align-items:center;min-height:56px;justify-content:flex-end;width:520px;pointer-events:none}#feed div{background:#20262be6;color:#fff;border-radius:9px;padding:5px 12px;font-size:14px}#feed div+div{opacity:.65}
"""
game = io.open(os.path.join(here, 'game.js'), encoding='utf8').read()
html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Broke</title>
<style>
{font}
{CSS}</style>
</head>
<body>
<div id="map"></div>
<div id="top"></div>
<section class="panel" id="left"></section>
<section class="panel" id="right"></section>
<section class="panel" id="mid" hidden></section>
<div id="feed"></div>
<div id="each"></div>
<script>
{kit}
// the drawing kit asks about winter through these
const S = {{ get mode() {{ return 'week'; }} }};
{game}
{TOWN}
boot();
</script>
</body>
</html>
"""
html = html.replace('function render() {', "function render() {\n  document.body.className = 's' + season();", 1)
io.open(os.path.join(here, '..', 'index.html'), 'w', encoding='utf8', newline='\n').write(html)
print('built', len(html) // 1024, 'KB')
