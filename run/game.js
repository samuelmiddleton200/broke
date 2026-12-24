// Broke: one screen, the clock runs, you manage a lawn business. Revenue comes in all week; bills land Friday at 6.
const HOUR = 5;                      // real seconds in one game hour
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const OPEN = 8, DAYLEN = 10, WEEK = 50, KEY = 'broke-run-v1';
const MAXHOMES = 250;
const WAGE = 15, MINPAY = 20, LIVING = 250, FLYSTEP = 25;
const MOWERS = [
  { n: 'Push mower', c: 150, h: 2, gas: .35, wear: .9, fix: .6 },
  { n: 'Self-propelled', c: 700, h: 1.5, gas: .4, wear: .8, fix: 1 },
  { n: 'Riding mower', c: 4500, h: 1, gas: .8, wear: .6, fix: 4 },
  { n: 'Zero-turn', c: 12000, h: .7, gas: 1, wear: .5, fix: 9 },
];
const NAMES = ['Dana', 'Marcus', 'Priya', 'Luis', 'Tess', 'Owen', 'Mei', 'Andre', 'Carla', 'Hank', 'Nora', 'Theo'];
const SEASONS = [['Spring', 1.15], ['Summer', 1], ['Fall', .85], ['Winter', .4]];
const ECON = { Slow: .9, Steady: 1, Booming: 1.12 };

const el = id => document.getElementById(id);
const C = p => Math.random() < p;
const money = x => (x < -.5 ? '-$' : '$') + Math.round(Math.abs(x)).toLocaleString('en-US');

let G, speed = 1;
function fresh() {
  return {
    week: 1, t: 0, state: 'start', cash: 200, debt: 0, price: 35, fly: 0, rep: 60, econ: 'Steady', gasPrice: 3.5, gas: 10, uid: 10,
    cust: [1, 2, 3, 4, 5, 6].map(id => ({ id, pl: id - 1, done: false })),
    crew: [{ n: 'You', you: true, job: null, hrs: 0, cut: 0, m: 1 }],
    mowers: [{ id: 1, t: 0, cond: 80 }],
    wk: newWeek(), log: ['Six neighbors want their lawns cut this week.'],
  };
}
function newWeek() { return { rev: 0, cuts: 0, got: 0, fixes: 0, gasUsed: 0 }; }

const season = () => Math.floor((G.week - 1) / 12) % 4;
const market = () => Math.round(35 * ECON[G.econ]);
const tank = () => 10 + 5 * (G.mowers.length - 1);
const mowerOf = p => G.mowers.find(m => m.id === p.m);
const say = s => { G.log.unshift(s); G.log.length = Math.min(G.log.length, 5); };
const pace = m => MOWERS[m.t].h * (m.cond < 35 ? 1.5 : 1);
const capacity = () => Math.floor(G.crew.reduce((a, p) => { const m = mowerOf(p); return a + (m && m.cond > 0 ? WEEK / pace(m) : 0); }, 0));
const paidHours = p => p.you ? 0 : Math.max(MINPAY, Math.round(p.hrs));

// best mowers go to whoever is already working
function assign() {
  const best = [...G.mowers].sort((a, b) => (b.cond > 0) - (a.cond > 0) || b.t - a.t);
  G.crew.forEach((p, i) => p.m = best[i] ? best[i].id : null);
}
function freePlot() { const used = new Set(G.cust.map(c => c.pl)); for (let i = 0; i < MAXHOMES; i++) if (!used.has(i)) return i; return null; }
function newCustomer(how) {
  const pl = freePlot(); if (pl === null) return;
  G.cust.push({ id: G.uid++, pl, done: false }); G.wk.got++; say(how);
}
const appeal = () => Math.pow(market() / G.price, 2.5) * (.5 + G.rep / 100) * ECON[G.econ] * SEASONS[season()][1];

// one slice of working time, in game hours
function work(dt) {
  for (const p of G.crew) {
    const m = mowerOf(p);
    if (p.job && !G.cust.some(c => c.id === p.job.id)) p.job = null;
    if (!p.job) {
      const next = G.cust.find(c => !c.done && !G.crew.some(q => q.job && q.job.id === c.id));
      if (next && m && m.cond > 0 && G.gas >= MOWERS[m.t].gas) {
        G.gas -= MOWERS[m.t].gas; G.wk.gasUsed += MOWERS[m.t].gas; p.job = { id: next.id, left: pace(m), pl: next.pl };
      } else {
        if (p.you && !next && C(dt * .12 * appeal())) { p.hrs += dt; newCustomer('You knocked on a door and they said yes.'); }
        continue;
      }
    }
    if (!m || m.cond <= 0) continue;
    p.hrs += dt; p.job.left -= dt;
    if (p.job.left <= 0) {
      const c = G.cust.find(c => c.id === p.job.id);
      c.done = true; G.cash += G.price; G.wk.rev += G.price; G.wk.cuts++; p.cut++;
      m.cond = Math.max(0, m.cond - MOWERS[m.t].wear); if (m.cond === 0) say(`Your ${MOWERS[m.t].n.toLowerCase()} broke down.`);
      p.job = null;
    }
  }
  if (C(dt * (2 + G.fly / 12) / WEEK * appeal())) newCustomer(G.fly ? 'A flyer brought in a new customer.' : 'A neighbor asked you to mow too.');
}
let warnedGas = false;
function advance(hours) {
  while (hours > 0 && G.state === 'run') {
    const dt = Math.min(.1, hours, WEEK - G.t); hours -= dt;
    work(dt); G.t += dt;
    if (!warnedGas && G.gas < .35 && G.cust.some(c => !c.done)) { warnedGas = true; say('Out of gas. Mowing has stopped.'); }
    if (G.t >= WEEK - 1e-6) endWeek();
  }
}
function endWeek() {
  G.state = 'pay'; G.t = WEEK; G.crew.forEach(p => p.job = null);
  const w = G.wk;
  w.wages = G.crew.map(p => ({ n: p.n, you: p.you, hrs: Math.round(p.hrs), cut: p.cut, pay: paidHours(p) * WAGE, paid: paidHours(p) }));
  w.missed = G.cust.filter(c => !c.done).length;
  const before = G.cust.length, high = Math.max(0, G.price / market() - 1);
  G.cust = G.cust.filter(c => !((!c.done && C(.35)) || C(.02 + high * .35)));
  w.lost = before - G.cust.length;
  G.rep = Math.max(5, Math.min(100, G.rep + (w.missed ? -Math.min(15, w.missed * 2) : 4)));
  save();
}
const bills = () => {
  const wages = G.wk.wages.reduce((a, p) => a + p.pay, 0);
  return { wages, fly: G.fly, live: LIVING, fix: G.wk.fixes, interest: Math.round(G.debt * .05), back: G.debt };
};
const total = () => Object.values(bills()).reduce((a, b) => a + b, 0);
const gasCost = () => Math.round((tank() - G.gas) * G.gasPrice);
function pay() {
  const due = total(); G.cash -= due; G.debt = 0;
  if (G.cash < 0) { G.debt = Math.round(-G.cash); G.cash = 0; say(`You couldn't cover it all. ${money(G.debt)} is owed next week, plus 5%.`); }
  if (G.debt > 1500) { G.state = 'broke'; save(); return; }
  G.week++; G.t = 0; G.state = 'run'; G.wk = newWeek(); warnedGas = false;
  G.cust.forEach(c => c.done = false); G.crew.forEach(p => { p.hrs = 0; p.cut = 0; p.job = null; });
  G.gasPrice = Math.round(Math.max(2.8, Math.min(5, G.gasPrice + (Math.random() - .5) * .5)) * 100) / 100;
  if (C(.2)) { const k = Object.keys(ECON)[Math.floor(Math.random() * 3)]; if (k !== G.econ) { G.econ = k; say(`The economy is ${k.toLowerCase()} now. Going rate: ${money(market())}.`); } }
  assign(); save();
}

// ---- what you can do ----
const spend = x => { if (G.cash < x) return false; G.cash -= x; return true; };
const ACT = {
  price: d => G.price = Math.max(15, Math.min(90, G.price + d)),
  fly: d => G.fly = Math.max(0, Math.min(300, G.fly + d)),
  hire: () => { const n = NAMES.find(n => !G.crew.some(p => p.n === n)); if (n && G.crew.length < 6) { G.crew.push({ n, job: null, hrs: 0, cut: 0, m: null }); assign(); say(`${n} starts at ${money(WAGE)} an hour.`); } },
  fire: n => { G.crew = G.crew.filter(p => p.you || p.n !== n); assign(); },
  buy: t => { if (G.mowers.length < 8 && spend(MOWERS[t].c)) { G.mowers.push({ id: G.uid++, t, cond: 100 }); assign(); } },
  sell: id => { if (G.mowers.length > 1) { const m = G.mowers.find(m => m.id === id); G.cash += Math.round(MOWERS[m.t].c * .5 * m.cond / 100); G.mowers = G.mowers.filter(x => x !== m); G.gas = Math.min(G.gas, tank()); assign(); } },
  fix: id => { const m = G.mowers.find(m => m.id === id), c = Math.round((100 - m.cond) * MOWERS[m.t].fix); if (G.state === 'pay') G.wk.fixes += c; else if (!spend(c)) return; m.cond = 100; assign(); },
  gas: () => { if (spend(gasCost())) { G.gas = tank(); warnedGas = false; } },
  start: () => { G.state = 'run'; },
  pay, again: () => { G = fresh(); }, speed: s => speed = s,
};

// ---- the screen ----
const btn = (a, v, label, o = {}) => `<button class="${o.c || ''}" data-a="${a}" data-v="${v ?? ''}"${o.off ? ' disabled' : ''}>${label}</button>`;
const bar = (v, low) => `<span class="meter"><i style="width:${Math.max(0, Math.min(100, v))}%;background:${v < low ? '#c43a2b' : '#00674a'}"></i></span>`;
const step = (name, value, a, d) => `<div class="row"><span>${name}</span><span class="step">${btn(a, -d, '−')}<b>${value}</b>${btn(a, d, '+')}</span></div>`;

function clock() {
  const t = Math.min(G.t, WEEK - .001), d = Math.floor(t / DAYLEN), h = OPEN + Math.floor(t - d * DAYLEN);
  return G.state === 'pay' || G.state === 'broke' ? ['Friday', '6 PM'] : [DAYS[d], `${(h + 11) % 12 + 1} ${h < 12 ? 'AM' : 'PM'}`];
}
function topBar() {
  const [d, h] = clock(), run = G.state === 'run';
  return `<div class="stat money"><small>Cash</small><b>${money(G.cash)}</b></div>
    <div class="stat clock"><small>Week ${G.week} · ${SEASONS[season()][0]}</small><b>${d} ${h}</b></div>
    <div class="stat"><small>Earned this week</small><b>${money(G.wk.rev)}</b></div>
    <div class="speeds">${[[0, '❚❚'], [1, '▶'], [3, '▶▶▶']].map(([v, l]) => btn('speed', v, l, { c: run && speed === v ? 'on' : '', off: !run })).join('')}</div>`;
}
function business() {
  const waiting = G.cust.filter(c => !c.done).length, cap = capacity();
  return `<h2>Business</h2>
    ${step('Price per lawn', money(G.price), 'price', 1)}
    <p class="note ${G.price > market() * 1.1 ? 'bad' : ''}">Going rate ${money(market())}. The economy is ${G.econ.toLowerCase()}.</p>
    ${step('Flyers a week', money(G.fly), 'fly', FLYSTEP)}
    <div class="row"><span>Reputation</span>${bar(G.rep, 40)}</div>
    <h3>This week</h3>
    <div class="row"><span>Customers</span><b>${G.cust.length}</b></div>
    <div class="row"><span>Mowed</span><b>${G.cust.length - waiting}</b></div>
    <div class="row"><span>Still waiting</span><b>${waiting}</b></div>
    <div class="row"><span>You can handle</span><b class="${cap < G.cust.length ? 'bad' : ''}">${cap} a week</b></div>`;
}
function team() {
  const full = tank();
  return `<h2>Workers</h2>${G.crew.map(p => { const m = mowerOf(p); return `<div class="row"><span><b>${p.n}</b><small class="${!m || m.cond <= 0 ? 'bad' : ''}">${!m ? 'No mower' : m.cond <= 0 ? 'Mower broken' : p.job ? 'Mowing' : G.state === 'run' && p.you ? 'Knocking on doors' : 'Waiting'}</small></span><span class="end"><b>${Math.round(p.hrs)} hr</b>${p.you ? '' : btn('fire', p.n, '✕', { c: 'mini' })}</span></div>`; }).join('')}
    ${btn('hire', '', `Hire a worker · ${money(WAGE)}/hr`, { c: 'wide', off: G.crew.length >= 6 })}
    <h3>Gas</h3>
    <div class="row">${bar(G.gas / full * 100, 30)}<b>${G.gas.toFixed(0)} of ${full} gal</b></div>
    ${btn('gas', '', gasCost() ? `Buy gas · ${money(gasCost())}` : 'Tank is full', { c: 'wide' + (G.gas < full * .3 ? ' warn' : ''), off: !gasCost() || G.cash < gasCost() })}
    <h3>Mowers</h3>${G.mowers.map(m => { const c = Math.round((100 - m.cond) * MOWERS[m.t].fix); return `<div class="row"><span>${MOWERS[m.t].n}</span><span class="end">${bar(m.cond, 35)}${btn('fix', m.id, c ? `Fix ${money(c)}` : 'Good', { c: 'mini', off: !c || (G.state !== 'pay' && G.cash < c) })}${G.mowers.length > 1 ? btn('sell', m.id, 'Sell', { c: 'mini' }) : ''}</span></div>`; }).join('')}
    <div class="shop">${MOWERS.map((m, i) => btn('buy', i, `<b>${m.n}</b><small>${money(m.c)} · ${m.h} hr a lawn</small>`, { off: G.cash < m.c })).join('')}</div>`;
}
function needs() {
  const w = G.wk, list = [], cap = capacity();
  if (G.gas < Math.min(tank(), G.cust.length * .35)) list.push(`Gas is low. Buy gas or mowing will stop.`);
  G.mowers.forEach(m => { if (m.cond < 35) list.push(`${MOWERS[m.t].n} ${m.cond <= 0 ? 'is broken' : 'is worn and slow'}. Fix it.`); });
  if (w.missed) list.push(`${w.missed} lawns didn't get mowed.`);
  if (cap < G.cust.length) list.push(`${G.cust.length} customers but you can only handle ${cap}. Hire or get a faster mower.`);
  if (G.crew.length > G.mowers.length) list.push('A worker has no mower.');
  if (G.price > market() * 1.1) list.push('Your price is well above the going rate. People may leave.');
  if (G.cash < total()) list.push(`You're ${money(total() - G.cash)} short on this week's bills.`);
  return list;
}
function payday() {
  const w = G.wk, b = bills(), list = needs();
  const line = (n, v) => v ? `<div class="row"><span>${n}</span><b>${money(v)}</b></div>` : '';
  return `<h2>Week ${G.week} is done</h2>
    <p class="note">${w.cuts} lawns mowed. ${w.got} new customers, ${w.lost} left.</p>
    <div class="row big"><span>Earned</span><b class="good">${money(w.rev)}</b></div>
    <h3>Who worked</h3>${w.wages.map(p => `<div class="row"><span>${p.n}<small>${p.hrs} hr, ${p.cut} lawns</small></span><b>${p.you ? 'You' : money(p.pay)}</b></div>`).join('')}
    <h3>Bills</h3>${line('Wages', b.wages)}${line('Flyers', b.fly)}${line('Your rent and food', b.live)}${line('Repairs', b.fix)}${line('Owed from before', b.back)}${line('Interest', b.interest)}
    <div class="row big"><span>Total</span><b>${money(total())}</b></div>
    ${list.length ? `<h3 class="bad">Needs attention</h3><ul>${list.map(x => `<li>${x}</li>`).join('')}</ul>` : '<p class="good">Everything looks good.</p>'}
    ${btn('pay', '', `Pay ${money(total())} and start week ${G.week + 1}`, { c: 'wide go' })}`;
}
function middle() {
  if (G.state === 'pay') return payday();
  if (G.state === 'start') return `<h1>Broke</h1><p>You mow lawns Monday to Friday, 8 to 6. Money comes in as each lawn gets done. Friday evening you pay the bills.</p><p>Set your price, hire people, buy mowers and keep the tank full.</p>${btn('start', '', 'Start the week', { c: 'wide go' })}`;
  if (G.state === 'broke') return `<h2>You went broke</h2><p>You owed ${money(G.debt)} in week ${G.week}.</p>${btn('again', '', 'Start over', { c: 'wide go' })}`;
  return '';
}

const shown = {};
function put(id, html) { if (shown[id] !== html) { shown[id] = html; el(id).innerHTML = html; } }
// nothing scrolls: a panel that is too tall for the window is scaled down
function fit() {
  for (const id of ['left', 'right', 'mid']) {
    const e = el(id), room = innerHeight - el('top').offsetHeight - el('feed').offsetHeight - 36;
    e.style.zoom = 1; const h = e.offsetHeight; if (h > room) e.style.zoom = Math.max(.5, room / h);
  }
}
function render() {
  put('top', topBar()); put('left', business()); put('right', team()); put('mid', middle());
  put('feed', G.log.slice(0, 2).map(x => `<div>${x}</div>`).join(''));
  el('mid').hidden = !middle();
  fit(); town();
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) {} }

document.addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const v = b.dataset.v; ACT[b.dataset.a](b.dataset.a === 'fire' ? v : +v); save(); render();
});
document.addEventListener('keydown', e => { if (e.code === 'Space' && G.state === 'run') { e.preventDefault(); speed = speed ? 0 : 1; render(); } });
addEventListener('resize', () => { drawn = ''; render(); });

let last = null, since = 0, saved = 0;
function loop(now) {
  const dt = last === null ? 0 : Math.min(.5, (now - last) / 1000); last = now;
  if (G.state === 'run' && speed) { advance(dt * speed / HOUR); since += dt; saved += dt; if (since > .25 || G.state !== 'run') { since = 0; render(); } if (saved > 5) { saved = 0; save(); } }
  requestAnimationFrame(loop);
}
function boot() {
  try { G = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  G = G || fresh(); render(); requestAnimationFrame(loop);
  document.fonts.ready.then(render);
}
