// Broke: one screen, the clock runs, you manage a lawn business. Revenue comes in all week; bills land Friday at 6.
const HOUR = 5;                      // real seconds in one game hour
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const OPEN = 8, DAYLEN = 10, WEEK = 50, KEY = 'broke-run-v1';
const TOWNSIZE = 20000, WAGE = 15, MINPAY = 20, LIVING = 250, INSURE = 25;
const MOWERS = [
  { n: 'Push mower', c: 150, h: 2, gas: .35, wear: .9, fix: .6 },
  { n: 'Self-propelled', c: 700, h: 1.5, gas: .4, wear: .8, fix: 1 },
  { n: 'Riding mower', c: 4500, h: 1, gas: .8, wear: .6, fix: 4 },
  { n: 'Zero-turn', c: 12000, h: .7, gas: 1, wear: .5, fix: 9 },
];
const ADS = [0, 25, 50, 100, 200, 400, 800, 1500, 3000, 6000, 12000, 25000];
const SEASONS = [['Spring', 1.15], ['Summer', 1], ['Fall', .85], ['Winter', .4]];
const ECON = { Slow: .9, Steady: 1, Booming: 1.12 };

const el = id => document.getElementById(id);
const C = p => Math.random() < p;
const money = x => (x < -.5 ? '-$' : '$') + Math.round(Math.abs(x)).toLocaleString('en-US');

let G, speed = 1;
// the business is counted, not listed, so it can get very big
function fresh() {
  return {
    v: 2, week: 1, t: 0, state: 'start', cash: 200, debt: 0, price: 35, ads: 0, rep: 60, econ: 'Steady', gasPrice: 3.5, gas: 10,
    homes: 6, mowed: 0, hired: 0, part: 0, hrs: 0, mow: MOWERS.map((m, i) => ({ n: i ? 0 : 1, cond: i ? 100 : 80 })),
    wk: newWeek(), log: ['Six neighbors want their lawns cut this week.'],
  };
}
function newWeek() { return { rev: 0, cuts: 0, got: 0, fixes: 0 }; }
// a game saved before the town got big keeps everything it had
function upgrade(o) {
  if (!o || o.v === 2) return o;
  const g = { ...fresh(), week: o.week, t: o.t, state: o.state, cash: o.cash, debt: o.debt, price: o.price, rep: o.rep, econ: o.econ, gasPrice: o.gasPrice, gas: o.gas, log: o.log };
  g.ads = [...ADS].reverse().find(a => a <= o.fly) || 0;
  g.homes = o.cust.length; g.mowed = o.cust.filter(c => c.done).length; g.hired = o.crew.length - 1;
  g.mow = MOWERS.map((m, i) => { const mine = o.mowers.filter(x => x.t === i); return { n: mine.length, cond: mine.length ? mine.reduce((a, x) => a + x.cond, 0) / mine.length : 100 }; });
  g.wk = { ...newWeek(), rev: o.wk.rev, cuts: o.wk.cuts, got: o.wk.got, fixes: o.wk.fixes, wages: null };
  g.hrs = o.crew.filter(p => !p.you).reduce((a, p) => a + p.hrs, 0);
  if (g.state === 'pay') g.state = 'run', g.t = WEEK - .01;
  return g;
}

const season = () => Math.floor((G.week - 1) / 12) % 4;
const market = () => Math.round(35 * ECON[G.econ]);
const owned = () => G.mow.reduce((a, m) => a + m.n, 0);
const tank = () => Math.ceil(G.mow.reduce((a, m, i) => a + m.n * WEEK / MOWERS[i].h * MOWERS[i].gas * 1.15, 0));
const say = s => { G.log.unshift(s); G.log.length = Math.min(G.log.length, 5); };
const n0 = x => Math.round(x).toLocaleString('en-US');
const pace = i => MOWERS[i].h * (G.mow[i].cond < 35 ? 1.5 : 1);
// best working mowers go out first: how many of each are being pushed right now
function out() {
  let people = 1 + G.hired; const use = [0, 0, 0, 0];
  for (let i = 3; i >= 0; i--) if (G.mow[i].cond > 0) { use[i] = Math.min(people, G.mow[i].n); people -= use[i]; }
  return use;
}
const rate = () => out().reduce((a, n, i) => a + n / pace(i), 0);                  // lawns an hour
const capacity = () => Math.floor(rate() * WEEK);
const appeal = () => Math.pow(market() / G.price, 2.5) * (.5 + G.rep / 100) * ECON[G.econ] * SEASONS[season()][1] * Math.max(0, 1 - G.homes / TOWNSIZE);
const whole = x => Math.floor(x) + (C(x - Math.floor(x)) ? 1 : 0);
function gain(k, how) { k = Math.min(k, TOWNSIZE - G.homes); if (k <= 0) return; G.homes += k; G.wk.got += k; if (how) say(how); }

let warnedGas = false, lastSaid = 0;
// one slice of working time, in game hours
function work(dt) {
  const use = out(), total = rate(), waiting = G.homes - G.mowed, workers = use.reduce((a, n) => a + n, 0);
  if (total && waiting > 0) {
    const perLawn = use.reduce((a, n, i) => a + n / pace(i) * MOWERS[i].gas, 0) / total;
    const can = Math.min(total * dt, waiting, G.gas / perLawn);
    G.gas = Math.max(0, G.gas - can * perLawn); G.part += can;
    G.hrs += Math.max(0, workers - 1) * dt * (can / (total * dt));                 // only hired hours cost money
    use.forEach((n, i) => { if (n) G.mow[i].cond = Math.max(0, G.mow[i].cond - MOWERS[i].wear * (can * (n / pace(i)) / total) / G.mow[i].n); });
    const done = Math.min(Math.floor(G.part + 1e-9), G.homes - G.mowed);
    if (done > 0) { G.part -= done; G.mowed += done; G.cash += done * G.price; G.wk.rev += done * G.price; G.wk.cuts += done; gain(whole(done * .09 * appeal()), C(.15) ? 'Word is getting around.' : ''); }
  } else if (C(dt * .12 * appeal())) gain(1, 'You knocked on a door and they said yes.');
  const ads = (2 + Math.pow(G.ads, .92) / 10) / WEEK * appeal() * dt;
  gain(whole(ads), G.ads && G.t - lastSaid > 8 ? (lastSaid = G.t, 'Your ads are bringing people in.') : '');
}
function advance(hours) {
  while (hours > 0 && G.state === 'run') {
    const dt = Math.min(.25, hours, WEEK - G.t); hours -= dt;
    work(dt); G.t += dt;
    if (!warnedGas && G.gas < .35 && G.homes > G.mowed) { warnedGas = true; say('Out of gas. Mowing has stopped.'); }
    if (G.t >= WEEK - 1e-6) endWeek();
  }
}
function endWeek() {
  G.state = 'pay'; G.t = WEEK; const w = G.wk;
  w.hrs = Math.max(G.hrs, G.hired * MINPAY); w.wages = Math.round(w.hrs * WAGE);
  w.missed = G.homes - G.mowed;
  const high = Math.max(0, G.price / market() - 1);
  w.lost = Math.min(G.homes, whole(w.missed * .35 + G.homes * (.02 + high * .35)));
  const share = G.homes ? w.missed / G.homes : 0;
  G.homes -= w.lost; G.mowed = Math.min(G.mowed, G.homes);
  G.rep = Math.max(5, Math.min(100, G.rep + (share > .02 ? -Math.ceil(share * 15) : 4)));
  save();
}
const bills = () => ({ wages: G.wk.wages, ins: G.hired * INSURE, ads: G.ads, live: LIVING, fix: G.wk.fixes, interest: Math.round(G.debt * .05), back: G.debt });
const total = () => Object.values(bills()).reduce((a, b) => a + b, 0);
const gasCost = () => Math.round(Math.max(0, tank() - G.gas) * G.gasPrice);
function pay() {
  const due = total(); G.cash -= due; G.debt = 0;
  if (G.cash < 0) { G.debt = Math.round(-G.cash); G.cash = 0; say(`You couldn't cover it all. ${money(G.debt)} is owed next week, plus 5%.`); }
  if (G.debt > 1500 + G.homes * 20) { G.state = 'broke'; save(); return; }
  G.week++; G.t = 0; G.state = 'run'; G.wk = newWeek(); G.mowed = 0; G.part = 0; G.hrs = 0; warnedGas = false; lastSaid = 0;
  G.gasPrice = Math.round(Math.max(2.8, Math.min(5, G.gasPrice + (Math.random() - .5) * .5)) * 100) / 100;
  if (C(.2)) { const k = Object.keys(ECON)[Math.floor(Math.random() * 3)]; if (k !== G.econ) { G.econ = k; say(`The economy is ${k.toLowerCase()} now. Going rate: ${money(market())}.`); } }
  save();
}

// ---- what you can do ----
const fixCost = i => Math.round((100 - G.mow[i].cond) * MOWERS[i].fix * G.mow[i].n);
const ACT = {
  price: d => G.price = Math.max(15, Math.min(90, G.price + d)),
  ads: d => G.ads = ADS[Math.max(0, Math.min(ADS.length - 1, ADS.indexOf(G.ads) + d))],
  hire: k => { G.hired = Math.max(0, G.hired + k); },
  buy: v => { const [i, k] = String(v).split(':').map(Number), m = G.mow[i], c = MOWERS[i].c * k; if (G.cash < c) return; G.cash -= c; m.cond = (m.cond * m.n + 100 * k) / (m.n + k); m.n += k; },
  sell: i => { const m = G.mow[i]; if (!m.n || owned() < 2) return; m.n--; G.cash += Math.round(MOWERS[i].c * .5 * m.cond / 100); G.gas = Math.min(G.gas, tank()); },
  fix: i => { const c = fixCost(i); if (G.state === 'pay') G.wk.fixes += c; else if (G.cash < c) return; else G.cash -= c; G.mow[i].cond = 100; },
  gas: () => { const c = gasCost(); if (G.cash < c) return; G.cash -= c; G.gas = tank(); warnedGas = false; },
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
  const waiting = G.homes - G.mowed, cap = capacity();
  return `<h2>Business</h2>
    ${step('Price per lawn', money(G.price), 'price', 1)}
    <p class="note ${G.price > market() * 1.1 ? 'bad' : ''}">Going rate ${money(market())}. The economy is ${G.econ.toLowerCase()}.</p>
    ${step('Ads a week', money(G.ads), 'ads', 1)}
    <div class="row"><span>Reputation</span>${bar(G.rep, 40)}</div>
    <h3>This week</h3>
    <div class="row"><span>Customers</span><b>${n0(G.homes)}</b></div>
    <div class="row"><span>Mowed</span><b>${n0(G.mowed)}</b></div>
    <div class="row"><span>Still waiting</span><b>${n0(waiting)}</b></div>
    <div class="row"><span>You can handle</span><b class="${cap < G.homes ? 'bad' : ''}">${n0(cap)} a week</b></div>
    <h3>The town</h3>
    <div class="row">${bar(G.homes / TOWNSIZE * 100, 0)}<b>${(G.homes / TOWNSIZE * 100).toFixed(1)}%</b></div>
    <p class="note">${n0(G.homes)} of ${n0(TOWNSIZE)} homes are yours.</p>`;
}
function team() {
  const full = tank(), use = out(), busy = use.reduce((a, n) => a + n, 0), people = 1 + G.hired;
  return `<h2>Workers</h2>
    <div class="row"><span>You and ${n0(G.hired)} hired<small class="${busy < people ? 'bad' : ''}">${busy < people ? n0(people - busy) + ' have no mower' : 'Everyone has a mower'}</small></span><b>${n0(G.hrs)} hr</b></div>
    <div class="four">${[[-10, 'Let 10 go'], [-1, 'Let 1 go'], [1, 'Hire 1'], [10, 'Hire 10']].map(([k, l]) => btn('hire', k, l, { off: k < 0 && !G.hired })).join('')}</div>
    <p class="note">${money(WAGE)} an hour, plus ${money(INSURE)} insurance each a week.</p>
    <h3>Gas</h3>
    <div class="row">${bar(G.gas / full * 100, 30)}<b>${n0(G.gas)} of ${n0(full)} gal</b></div>
    ${btn('gas', '', gasCost() ? `Buy gas · ${money(gasCost())}` : 'Tank is full', { c: 'wide' + (G.gas < full * .3 ? ' warn' : ''), off: !gasCost() || G.cash < gasCost() })}
    <h3>Mowers</h3>${MOWERS.map((s, i) => { const m = G.mow[i], c = fixCost(i); return `<div class="mw"><div class="row"><span><b>${s.n}</b><small>${money(s.c)} · ${s.h} hr a lawn</small></span><span class="end"><b class="count">${n0(m.n)}</b>${btn('buy', i + ':1', '+1', { c: 'mini', off: G.cash < s.c })}${btn('buy', i + ':10', '+10', { c: 'mini', off: G.cash < s.c * 10 })}</span></div>${m.n ? `<div class="row">${bar(m.cond, 35)}${btn('fix', i, c ? `Fix ${money(c)}` : 'Good', { c: 'mini', off: !c || (G.state !== 'pay' && G.cash < c) })}${btn('sell', i, 'Sell 1', { c: 'mini', off: owned() < 2 })}</div>` : ''}</div>`; }).join('')}`;
}
function needs() {
  const w = G.wk, list = [], cap = capacity(), short = 1 + G.hired - owned();
  if (G.gas < Math.min(tank() * .8, G.homes * .35)) list.push('Gas is low. Buy gas or mowing will stop.');
  MOWERS.forEach((s, i) => { const m = G.mow[i]; if (m.n && m.cond < 35) list.push(`${s.n}s are ${m.cond <= 0 ? 'broken' : 'worn and slow'}. Fix them.`); });
  if (w.missed) list.push(`${n0(w.missed)} lawns didn't get mowed.`);
  if (cap < G.homes) list.push(`${n0(G.homes)} customers but you can only handle ${n0(cap)}. Hire or get faster mowers.`);
  if (short > 0) list.push(`${n0(short)} ${short === 1 ? 'worker has' : 'workers have'} no mower.`);
  if (G.price > market() * 1.1) list.push('Your price is well above the going rate. People may leave.');
  if (G.cash < total()) list.push(`You're ${money(total() - G.cash)} short on this week's bills.`);
  return list;
}
function payday() {
  const w = G.wk, b = bills(), list = needs(), profit = w.rev - total();
  const line = (n, v) => v ? `<div class="row"><span>${n}</span><b>${money(v)}</b></div>` : '';
  return `<h2>Week ${G.week} is done</h2>
    <p class="note">${n0(w.cuts)} lawns mowed. ${n0(w.got)} new customers, ${n0(w.lost)} left.</p>
    <div class="row big"><span>Earned</span><b class="good">${money(w.rev)}</b></div>
    ${G.hired ? `<div class="row"><span>Your ${n0(G.hired)} workers<small>${n0(w.hrs)} hours at ${money(WAGE)}</small></span><b></b></div>` : ''}
    <h3>Bills</h3>${line('Wages', b.wages)}${line('Insurance', b.ins)}${line('Ads', b.ads)}${line('Your rent and food', b.live)}${line('Repairs', b.fix)}${line('Owed from before', b.back)}${line('Interest', b.interest)}
    <div class="row big"><span>Total</span><b>${money(total())}</b></div>
    <div class="row"><span>Profit, before gas and mowers</span><b class="${profit < 0 ? 'bad' : 'good'}">${money(profit)}</b></div>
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
  const v = b.dataset.v; ACT[b.dataset.a](b.dataset.a === 'buy' ? v : +v); save(); render();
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
  G = upgrade(G) || fresh(); render(); requestAnimationFrame(loop);
  document.fonts.ready.then(render);
}
