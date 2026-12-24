// The computer layout: menus around the town. All rules live in sim.js.
import * as S from './sim.js';
import * as V from './view.js';
import * as Life from './life.js';
import * as Home from './home.js';
const { $: $$, VEH, MOW, TOOLS, BASE, STAFF, SEA, DOW, ZN, BIG, money, feed } = S;

const KEY = 'broke-pc-v1';
const el = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const G = () => S.G;
let tab = 'today', sel = null, speed = 1, paused = false, modal = null, schedCrew = 0, schedDay = 0, acts = [], price = {}, where = 'town';

function save() { if (G().phase !== 'run') { try { localStorage.setItem(KEY, JSON.stringify(G())); } catch {} } }
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const pct = v => Math.round(v * 100) + '%';
const clock = m => { const h = Math.floor(m / 60), mm = String(Math.floor(m % 60)).padStart(2, '0'); return `${(h + 11) % 12 + 1}:${mm} ${h < 12 ? 'AM' : 'PM'}`; };
const WX = { sun: '☀', cloud: '☁', rain: '☂', snow: '❄' };
// a button that runs a function; the panel is redrawn after it
const btn = (label, fn, o = {}) => { acts.push(fn); return `<button data-a="${acts.length - 1}" class="${o.c || ''}" ${o.off ? 'disabled' : ''}>${label}</button>`; };
const crewName = c => c.id ? c.n : 'You';
const can = c => G().cash >= c;

// ---- the things he does by himself
// anyone who calls gets your price; he stops taking people when the week is full
function sell() {
  const g = G(); let n = 0;
  for (const l of S.leads()) {
    const booked = g.crews.reduce((a, c) => a + c.sched.reduce((x, ids) => x + (ids.length ? S.plan(c, ids).end - 480 : 0), 0), 0);
    const hands = g.people.filter(p => p.role === 'crew' && p.crew >= 0).length || 1;
    if (booked > hands * 6 * 230) break;
    const h = g.h[l.id]; if (S.quote(l.id, Math.round(S.fair(l) * g.level)) === 2) S.win(l.id, h.counter); n++;
  }
  return n;
}
// mow if there is grass to cut, otherwise go find some
function pickRole() {
  const g = G(), me = g.crews[0];
  const due = S.season() === 3 ? me.sched.flat().some(i => g.h[i].sn > 1.5) : [...me.late, ...(me.sched[S.dow()] || [])].some(i => g.h[i].st === 'cust' && g.h[i].g > 3.3);
  const rain = g.wx[0].k === 'rain' && !g.wetwork && S.season() < 3;
  g.role = 'mow';                                                   // (crewOK only counts you while you are on mowing)
  g.role = due && !rain && S.crewOK(me) ? 'mow' : g.cash < 30 ? 'diner' : 'fly';
  g.fly.you = true; g.fly.zone = S.custs().length > 28 ? (g.day % 2 ? 'H' : 'M') : 'M';
}
function upkeep() {
  for (const m of G().mowers) {
    const fix = k => { if (!S.fixM(m, k)) S.fixM(m, k, true); };
    if (m.broke || m.cond < .45) fix('svc'); if (m.sharp < .6) fix('sharp'); if (m.oil < .35) fix('oil');
  }
}

// ---- panels
function today() {
  const g = G(), me = g.crews[0], run = g.phase === 'run';
  const due = [...me.late, ...(me.sched[S.dow()] || [])].filter((x, i, a) => a.indexOf(x) === i && g.h[x].st === 'cust' && g.h[x].g > 3.3).length;
  let h = `<h2>Today</h2><p>${run ? 'He is on it.' : due ? `<b>${plural(due, 'lawn')}</b> to mow, then flyers.` : 'No lawns due, so he hands out flyers.'}</p>`;
  if (!S.crewOK(me)) h += `<p class="bad">${esc(S.whyNot(me))}. Check Equipment.</p>`;
  h += `<h3>Your prices</h3><div class="row">${[['Cheap', .9, 'More say yes'], ['Normal', 1, 'Fair'], ['Pricey', 1.15, 'Fewer say yes']].map(([n, v, x]) => btn(`${n}<small>${x}</small>`, () => { g.level = v; }, { c: g.level === v ? 'on' : '' })).join('')}</div>`;
  h += `<p class="mute">An average yard pays about ${$$((16 + 3500 * .0066) * g.level)} a cut. Callers sign up on their own.</p>`;
  if (g.last) h += `<h3>Yesterday</h3><p>${plural(g.last.cuts, 'job')} done, <b class="${sum(g.last.led) < 0 ? 'bad' : 'good'}">${$$(sum(g.last.led))}</b></p>`;
  return h;
}
const sum = led => Object.values(led).reduce((a, b) => a + b, 0);
function leadCard() { return '<p>Wants a mow, but your week is full. Get faster gear or a crew.</p>'; }

function customers() {
  const g = G(), cs = S.custs().sort((a, b) => g.h[a.id].s - g.h[b.id].s), leads = S.leads();
  let h = `<h2>Customers</h2>`;
  if (leads.length) h += `<h3>Waiting, your week is full (${leads.length})</h3>` + leads.map(l => btn(`<b>${esc(g.h[l.id].n)}</b><small>${S.addr(l)}</small>`, () => open(l.id), { c: 'choice lead' })).join('');
  h += `<h3>${plural(cs.length, 'customer')}${cs.length ? `, ${$$(cs.reduce((a, l) => a + g.h[l.id].price, 0))} a round` : ''}</h3>`;
  h += cs.length ? cs.map(l => { const c = g.h[l.id]; return btn(`<b>${esc(c.n)}</b><small>${S.addr(l)} · ${$$(c.price)} · <span class="${c.s < 52 ? 'bad' : c.s > 75 ? 'good' : ''}">${Math.round(c.s)}% happy</span></small>`, () => open(l.id), { c: 'choice' }); }).join('') : '<p class="mute">Nobody yet. Flyers bring them in.</p>';
    return h;
}

function schedule() {
  const g = G(), c = g.crews.find(c => c.id === schedCrew) || g.crews[0]; schedCrew = c.id;
  let h = `<h2>Schedule</h2><div class="row">${g.crews.map(k => btn(`<i style="background:${k.col}"></i>${crewName(k)}`, () => { schedCrew = k.id; }, { c: k.id === c.id ? 'on' : '' })).join('')}</div>`;
  h += `<div class="row days">${[0, 1, 2, 3, 4, 5].map(d => btn(`${DOW[d]}<small>${c.sched[d].length}</small>`, () => { schedDay = d; }, { c: d === schedDay ? 'on' : '' })).join('')}</div>`;
  const ids = c.sched[schedDay], p = S.plan(c, ids);
  h += ids.length ? `<p class="mute">Done about <b class="${p.end > 1080 ? 'bad' : ''}">${clock(p.end)}</b> · ${$$(p.inc)} · ${Math.round(p.drive)} min driving</p>` : '<p class="mute">Nothing on this day. Click a customer’s house to put them here.</p>';
  h += ids.map((id, i) => `<div class="line"><span>${i + 1}. ${S.addr(S.LOTS[id])}<small>${$$(g.h[id].price)}</small></span>${btn('Show', () => open(id))}</div>`).join('');
  h += `<h3>Routes</h3>${btn('Re-route everyone', () => S.autoRoute(), { c: 'wide', off: g.phase === 'run' })}<p class="mute">Spreads all customers across crews and days with short drives.</p>`;
  return h;
}

function equipment() {
  const g = G(), run = g.phase === 'run';
  let h = `<h2>Equipment</h2><p class="mute">${g.evening} minutes left tonight for your own repairs.</p>`;
  h += '<h3>Your mowers</h3>' + g.mowers.map(m => {
    const who = g.crews.find(c => c.id === m.crew);
    const bar = (n, v) => `<span class="stat">${n}<i><em style="width:${pct(v)};background:${v < .35 ? '#b92d1c' : '#00674a'}"></em></i></span>`;
    const fix = (k, label, cost, mins) => btn(`${label}<small>${$$(cost)} · ${mins}m</small>`, () => S.fixM(m, k), { off: g.evening < mins || g.cash < cost }) + btn(`Shop<small>${$$(cost * 2.2)}</small>`, () => S.fixM(m, k, true), { off: !can(cost * 2.2) });
    return `<div class="card"><b>${MOW[m.t].n}</b> ${m.broke ? '<span class="bad">BROKEN</span>' : ''}${bar('Blade', m.sharp)}${bar('Oil', m.oil)}${bar('Shape', m.cond)}<div class="grid2">${fix('sharp', 'Sharpen', 4, 20)}${fix('oil', 'Oil', 14, 30)}${fix('svc', m.broke ? 'Repair' : 'Service', Math.round(S.svc(m) * .55), 80)}</div>`
      + `<div class="row wrap">${g.crews.map(c => btn(crewName(c), () => { m.crew = c.id; }, { c: m.crew === c.id ? 'on' : '', off: run || (m.crew !== c.id && !S.canTake(c, m.t)) })).join('')}${btn('Shed', () => { m.crew = -1; }, { c: who ? '' : 'on', off: run })}</div>`
      + (g.mowers.length > 1 ? btn(`Sell for ${$$(S.mval(m))}`, () => { money('Trucks and equipment', S.mval(m)); g.mowers = g.mowers.filter(x => x !== m); }, { c: 'quiet', off: run }) : '') + '</div>';
  }).join('');
  h += '<h3>Buy a mower</h3>' + Object.entries(MOW).filter(([k]) => k !== 'push').map(([k, m]) => btn(`<b>${m.n} · ${$$(m.c)}</b><small>${(m.r / MOW.push.r).toFixed(1)}× as fast as your push mower${m.tr ? ' · needs a truck' : ''}</small>`, () => {
    money('Trucks and equipment', -m.c); const n = { id: g.uid++, t: k, sharp: 1, oil: 1, cond: 1, crew: -1 }; g.mowers.push(n);
    const c = g.crews.find(c => S.canTake(c, k)); if (c) n.crew = c.id;
  }, { c: 'choice', off: !can(m.c) || run })).join('');
  for (const c of g.crews) {
    h += `<h3><i style="background:${c.col}"></i>${crewName(c)}: ${VEH[c.veh].n}</h3><div class="row wrap">`;
    h += Object.entries(VEH).filter(([, v]) => v.c > VEH[c.veh].c).map(([k, v]) => { const cost = v.c - VEH[c.veh].c * .5; return btn(`${v.n}<small>${$$(cost)}</small>`, () => { money('Trucks and equipment', -cost); c.veh = k; }, { off: !can(cost) || run }); }).join('') + '</div><div class="row wrap">';
    h += Object.entries(TOOLS).map(([k, t]) => c.tools[k] ? `<span class="have">✓ ${t.n}</span>` : btn(`${t.n}<small>${$$(t.c)}</small>`, () => { money('Trucks and equipment', -t.c); c.tools[k] = 1; }, { off: !can(t.c) || (t.truck && !VEH[c.veh].truck) })).join('');
    h += (c.wrap ? '<span class="have">✓ Truck lettering</span>' : VEH[c.veh].truck ? btn('Truck lettering<small>$450 · neighbors notice</small>', () => { money('Flyers and ads', -450); c.wrap = 1; }, { off: !can(450) }) : '') + '</div>';
  }
  return h;
}

function crew() {
  const g = G(), run = g.phase === 'run', emp = g.people.filter(p => !p.you);
  let h = '<h2>Crew</h2>';
  if (!g.un.crew && !emp.length) return h + `<p class="mute">You can hire once there is more grass than one person can cut (13 customers). You have ${S.custs().length}.</p>`;
  const info = p => `Speed ${pct(p.spd)} · care ${Math.round(p.care)} · shows up ${pct(p.rel)}`;
  h += emp.length ? emp.map(p => `<div class="card"><b>${esc(p.n)}</b> $${p.wage}/hr<small>${info(p)} · <span class="${p.mood < 50 ? 'bad' : ''}">mood ${Math.round(p.mood)}</span></small><div class="row wrap">`
    + g.crews.map(c => btn(crewName(c), () => { p.role = 'crew'; p.crew = c.id; }, { c: p.role === 'crew' && p.crew === c.id ? 'on' : '', off: run || (p.crew !== c.id && g.people.filter(q => q.crew === c.id && q.role === 'crew').length >= VEH[c.veh].p) })).join('')
    + btn('Flyers', () => { p.role = 'fly'; p.crew = -1; p.zone = p.zone || 'M'; }, { c: p.role === 'fly' ? 'on' : '', off: run }) + '</div>'
    + (p.role === 'fly' ? `<div class="row wrap">${Object.entries(ZN).map(([k, z]) => btn(z.n, () => { p.zone = k; }, { c: p.zone === k ? 'on' : '' })).join('')}</div>` : '')
    + `<div class="row">${btn('Raise $1', () => { p.wage += 1; p.mood = Math.min(100, p.mood + 6); })}${btn('Let go', () => { g.people = g.people.filter(x => x !== p); }, { c: 'quiet', off: run })}</div></div>`).join('') : '<p class="mute">No employees yet.</p>';
  h += '<h3>Looking for work</h3>' + g.pool.map(p => `<div class="line"><span>${esc(p.n)} · $${p.wage}/hr<small>${info(p)}</small></span>${btn('Hire', () => { S.hire(p.id); }, { off: run })}</div>`).join('');
  h += `<h3>Another crew (${g.crews.length} of ${BASE[g.base].cap} spots)</h3>` + ['bike', 'pickup', 'rig', 'box'].map(k => btn(`<b>${VEH[k].n} · ${$$(VEH[k].c)}</b><small>Holds ${VEH[k].p} people, ${VEH[k].m} mowers</small>`, () => { S.newCrew(k); }, { c: 'choice', off: run || !can(VEH[k].c) || g.crews.length >= BASE[g.base].cap })).join('');
  if (g.crews.length >= BASE[g.base].cap) h += '<p class="mute">You need a bigger yard (Growth).</p>';
  return h;
}

function contracts() {
  const g = G(); let h = '<h2>Contracts</h2>';
  if (!g.un.con && !g.bids.length) return h + `<p class="mute">Schools, churches and shops start taking bids at 26 customers. You have ${S.custs().length}.</p>`;
  if (!g.lic) return h + `<p>You need a business license to bid. It adds $6 a day insurance.</p>${btn('Get the license · $600', () => { money('Trucks and equipment', -600); g.lic = true; }, { c: 'go wide', off: !can(600) })}`;
  h += g.bids.length ? g.bids.map(b => { const l = S.LOTS[b.id], f = S.fair(l), p = b.my || Math.round(f / 5) * 5, step = Math.max(5, Math.round(f * .03 / 5) * 5);
    return `<div class="card"><b>${BIG[l.k].n}</b><small>Closes in ${plural(b.d, 'day')} · usual rate about ${$$(f)} a visit · 42 days</small><div class="stepper">${btn('−', () => { b.my = p - step; })}<b>${$$(p)}</b>${btn('+', () => { b.my = p + step; })}</div>`
      + `<div class="row">${btn(b.my ? '✓ Bid is in' : 'Submit this bid', () => { b.my = p; }, { c: b.my ? 'on' : 'go' })}${btn('Show', () => open(b.id))}</div></div>`; }).join('') : '<p class="mute">Nothing open right now. Bids appear from spring to fall.</p>';
  return h;
}

function growth() {
  const g = G(), next = BASE[g.base + 1];
  let h = `<h2>Growth</h2><h3>Your yard: ${BASE[g.base].n}</h3><p class="mute">Room for ${BASE[g.base].cap} crews.</p>`;
  if (next) h += btn(`<b>${next.n} · ${$$(next.c)}</b><small>${next.cap} crews · ${$$(next.rent)} a day rent</small>`, () => { money('Trucks and equipment', -next.c); g.base++; }, { c: 'choice', off: !can(next.c) || g.phase === 'run' });
  h += '<h3>Office staff</h3>' + (g.un.staff ? Object.entries(STAFF).map(([k, s]) => btn(`<b>${g.staff[k] ? '✓ ' : ''}${s.n} · ${$$(s.c)} a day</b><small>${s.x}</small>`, () => { g.staff[k] = g.staff[k] ? 0 : 1; }, { c: 'choice' + (g.staff[k] ? ' on' : '') })).join('') : '<p class="mute">You can hire office staff at 40 customers.</p>');
  h += `<h3>Goals</h3>` + S.GOALS.map(([t], i) => `<div class="goalrow ${g.done[i] ? 'done' : ''}">${g.done[i] ? '✓' : '○'} ${t}</div>`).join('');
  return h;
}

function bank() {
  const g = G(), led = g.last ? g.last.led : {};
  let h = `<h2>Money</h2><p class="big">${$$(S.net())}</p><p class="mute">What the business is worth. Goal: $1,000,000.</p>`;
  const w = g.worth, lo = Math.min(...w), hi = Math.max(...w, lo + 100);
  h += `<svg viewBox="0 0 300 90" class="chart"><polyline points="${w.map((v, i) => `${w.length > 1 ? i / (w.length - 1) * 300 : 0},${86 - (v - lo) / (hi - lo) * 80}`).join(' ')}"/></svg>`;
  h += '<h3>Yesterday</h3>' + (Object.keys(led).length ? Object.entries(led).map(([k, v]) => `<div class="line"><span>${k}</span><b class="${v < 0 ? 'bad' : 'good'}">${$$(v)}</b></div>`).join('') : '<p class="mute">Nothing yet.</p>');
  const room = S.credit();
  h += `<h3>Bank</h3><p>Loan: <b>${$$(g.loan)}</b> · can still borrow ${$$(room)}</p><div class="row">${btn('Borrow $500', () => { g.loan += 500; money('Loan', 500); }, { off: room < 500 })}${btn('Pay $500', () => { const v = Math.min(500, g.loan); g.loan -= v; money('Loan', -v); }, { off: !g.loan || g.cash < Math.min(500, g.loan) })}</div>`;
  h += `<h3>Start over</h3>${btn('New game', () => { modal = 'sure'; }, { c: 'quiet' })}`;
  return h;
}

const meter = (n, v, color) => `<span class="stat">${n}<i><em style="width:${Math.max(0, Math.min(100, v))}%;background:${color}"></em></i></span>`;
const needs = () => { const l = Life.L(); return meter('Energy', l.energy, l.energy < 30 ? '#b92d1c' : '#e59a1f') + meter('Mood', l.mood, l.mood < 30 ? '#b92d1c' : '#2f6fb5'); };

function evening() {
  const l = Life.L(), acts = Life.actions(), busy = !l.slots;
  const pick = (k, label, small) => { const a = acts.find(a => a.k === k); return a ? btn(`<b>${label}</b><small>${small}</small>`, () => { if (Life.doAction(k)) { where = 'home'; Home.goTo(a.at); setTimeout(() => { if (G().phase === 'report') { bed(); render(); save(); } }, 1800); } }, { c: 'choice', off: busy || (a.cost && !can(a.cost)) }) : ''; };
  let h = `<h2>Evening</h2>${needs()}<p>${busy ? `${l.last}...` : 'One thing tonight?'}</p>`;
  h += pick('rest', 'Rest', 'Energy and mood');
  h += pick(['sales', 'mech', 'lead'].sort((a, b) => l.skill[a] - l.skill[b])[0], 'Study', 'Raises your weakest skill');
  h += `<h3>See someone</h3><div class="row wrap">${[['mom', 'Mom'], ['marcus', 'Marcus'], ['walt', 'Walt'], ['jess', 'Jess'], ['priya', 'Priya']].map(([k, n]) => { const a = acts.find(a => a.k === k); return a ? btn(n + (a.cost ? `<small>$${a.cost}</small>` : ''), () => { if (Life.doAction(k)) { where = 'home'; Home.goTo(a.at); setTimeout(() => { if (G().phase === 'report') { bed(); render(); save(); } }, 1800); } }, { off: busy || (a.cost && !can(a.cost)) }) : ''; }).join('')}</div>`;
  return h + btn('Just go to bed ▶', bed, { c: 'go wide', off: busy });
}
function bed() { Life.sleep(); G().phase = 'plan'; where = 'town'; tab = 'today'; nextStory(); }

function life() {
  const l = Life.L(), next = Life.canMove();
  let h = `<h2>You</h2>${needs()}<h3>Wants</h3>${l.wants.map(k => `<div class="goalrow">★ ${Life.wantName(k)}</div>`).join('') || '<p class="mute">Nothing. Enjoy it.</p>'}`;
  h += '<h3>Skills</h3>' + Object.entries(Life.SKILLS).map(([k, [n, x]]) => `<div class="card"><b>${n} ${l.skill[k]}</b><small>${x}</small>${meter('', l.skill[k] >= 10 ? 100 : l.xp[k] / (l.skill[k] * 10) * 100, '#00674a')}</div>`).join('');
  h += '<h3>People</h3>' + Object.entries(Life.PEOPLE).filter(([k]) => l.rel[k] || k === 'mom').map(([k, [n, x, perk]]) => `<div class="card"><b>${n}</b><small>${x}</small>${meter('', Math.max(0, l.rel[k]), '#c9577a')}<small>${perk}</small></div>`).join('');
  h += `<h3>Home: ${Life.HOMES[l.home].n}</h3>${btn(where === 'home' ? 'Look at the town' : 'Look inside', () => { where = where === 'home' ? 'town' : 'home'; }, { c: 'wide' })}`;
  if (next) h += btn(`<b>Move: ${next.n} · ${$$(next.c)}</b><small>${$$(next.rent)} a day · better sleep and mood</small>`, () => { Life.move(); where = 'home'; }, { c: 'choice', off: !can(next.c) });
  h += Object.entries(Life.FURN).map(([k, [n, c, x]]) => l.furn[k] ? `<div class="goalrow done">✓ ${n}</div>` : btn(`<b>${n} · ${$$(c)}</b><small>${x}</small>`, () => { Life.buy(k); where = 'home'; }, { c: 'choice', off: !can(c) })).join('');
  return h;
}

const TABS = [['today', 'Today', today], ['life', 'You', life], ['customers', 'Customers', customers], ['schedule', 'Schedule', schedule], ['equipment', 'Equipment', equipment], ['crew', 'Crew', crew], ['contracts', 'Contracts', contracts], ['growth', 'Growth', growth], ['bank', 'Money', bank]];

// ---- the card for the house you clicked
function card() {
  const g = G(), l = S.LOTS[sel], h = g.h[sel];
  let x = `<div class="head"><b>${S.addr(l)}</b>${btn('✕', () => { sel = null; })}</div>`;
  if (!l.big) x += `<p class="mute">${esc(h.n)} · ${ZN[l.zone].n} · ${l.area.toLocaleString('en-US')} sq ft</p>`;
  if (sel === g.home) return x + '<p>Your rented room.</p>';
  if (h.st === 'future') return x + '<p>Still being built.</p>';
  if (h.st === 'lead') return x + leadCard(sel);
  if (h.st === 'cust') {
    x += `<p><b>${$$(h.price)}</b> a cut · <span class="${h.s < 52 ? 'bad' : h.s > 75 ? 'good' : ''}">${Math.round(h.s)}% happy</span>${h.q ? ` · last job ${h.q}/100` : ''}</p><p class="mute">Grass ${h.g > 7.6 ? '<span class="bad">way too long</span>' : h.g > 5 ? 'ready to cut' : 'still short'}</p>`;
    x += `<p>Who and which day</p><div class="row wrap">${g.crews.map(c => btn(crewName(c), () => S.assign(sel, c.id, h.day < 0 ? S.dow() % 6 : h.day), { c: h.crew === c.id ? 'on' : '' })).join('')}</div>`;
    x += `<div class="row days">${[0, 1, 2, 3, 4, 5].map(d => btn(DOW[d], () => S.assign(sel, h.crew < 0 ? 0 : h.crew, d), { c: h.day === d ? 'on' : '' })).join('')}</div>`;
    x += btn('Mow it today', () => S.addToday(sel), { c: 'wide', off: g.crews[0].stops.includes(sel) || g.crews[0].late.includes(sel) });
    x += `<div class="row">${btn('Raise $2', () => { h.price += 2; h.s -= 6; })}${btn('Cut $2', () => { h.price = Math.max(5, h.price - 2); h.s = Math.min(100, h.s + 4); })}</div>`;
    x += (h.sign ? '<p class="mute">✓ Your sign is in the yard.</p>' : btn('Put a yard sign here · $12', () => { money('Flyers and ads', -12); h.sign = 1; }, { off: !can(12) }));
    return x + btn('Drop this customer', () => S.drop(sel), { c: 'quiet' });
  }
  if (g.bids.some(b => b.id === sel)) return x + '<p>Taking bids now.</p>' + btn('Go to Contracts', () => { tab = 'contracts'; }, { c: 'go wide' });
  if (l.big) return x + '<p class="mute">A big contract. They ask for bids now and then.</p>';
  return x + `<p>${h.st === 'rival' ? 'Mows with <b class="bad">Big Rick’s Lawn</b>. Flyers work half as well here.' : 'No lawn service. Flyers might get them to call.'}</p>`;
}
function open(id) { sel = id; V.look(id); V.select(id); }

// ---- popups
function popup() {
  const g = G();
  if (modal === 'intro') return `<div class="sign"><h1>Broke</h1><p>Millionaire · 10 years</p></div><p>You have a rented room, an old push mower and a little cash. Turn it into a million dollars.</p><p>Your neighbor is your first customer. He mows and hands out flyers on his own. Press <b>Start the day</b>.</p><p>Your evenings are yours: rest, learn, see people, fix up your place.</p><p class="mute">Drag to move · scroll to zoom · right-drag or Q/E to turn · Space starts the day and pauses · 1, 2, 3 speed</p><label>Company name <input id="name" maxlength="28" value="My Lawn Co."></label>${btn('Start day 1', () => { g.name = (el('name').value || 'My Lawn Co.').trim(); modal = null; }, { c: 'go wide' })}`;
  if (modal === 'sure') return `<h2>Start over?</h2><p>This erases your business.</p><div class="row">${btn('Keep playing', () => { modal = null; })}${btn('Erase and start over', () => { fresh(); }, { c: 'danger' })}</div>`;
  if (modal === 'report') {
    const led = g.last.led, total = sum(led), news = g.feed.filter(f => f.d >= g.last.day).slice(0, 9);
    return `<h2>${DOW[g.last.day % 7]}, day ${g.last.day + 1}</h2><p class="big ${total < 0 ? 'bad' : 'good'}">${total >= 0 ? '+' : ''}${$$(total)}</p>`
      + Object.entries(led).map(([k, v]) => `<div class="line"><span>${k}</span><b class="${v < 0 ? 'bad' : 'good'}">${$$(v)}</b></div>`).join('')
      + (news.length ? '<h3>What happened</h3>' + news.map(f => `<div class="news ${f.k}">${esc(f.t)}</div>`).join('') : '')
      + btn('Head home for the evening', () => { modal = null; where = 'home'; }, { c: 'go wide' });
  }
  if (modal === 'event') {
    const e = S.evt(g.ev[0]);
    if (!e) { g.ev.shift(); modal = null; nextEvent(); return modal ? popup() : ''; }
    return `<h2>${esc(e.t)}</h2><p>${esc(e.x)}</p>` + e.o.map(([label, sub, fn, cost]) => btn(`<b>${esc(label)}</b><small>${esc(sub || '')}</small>`, () => { fn(); g.ev.shift(); modal = null; nextStory(); }, { c: 'choice', off: cost && !can(cost) })).join('');
  }
  if (modal === 'story') {
    const s = Life.story(); if (!s) { modal = null; return ''; }
    return `<h2>${s.t}</h2><p>${s.x}</p>` + s.o.map(([label, sub, , cost], i) => btn(`<b>${label}</b><small>${sub}</small>`, () => { Life.choose(s, i); modal = null; nextStory(); }, { c: 'choice', off: cost && !can(cost) })).join('');
  }
  return '';
}
function nextEvent() { if (G().ev.length) modal = 'event'; }
// one story a morning at most, after the business news
function nextStory() { nextEvent(); const l = Life.L(); if (!modal && l.told !== G().day && Life.story()) { l.told = G().day; modal = 'story'; } }

// ---- drawing the screen
function render() {
  acts = [];
  const night = G().phase === 'report' && modal !== 'report';
  const g = G(), leads = S.leads().length, bids = g.bids.filter(b => !b.my).length;
  const u = g.un, shown = { equipment: u.shop, schedule: u.crew, crew: u.crew, contracts: u.con || g.bids.length, growth: S.custs().length >= 10 };
  if (shown[tab] !== undefined && !shown[tab]) tab = 'today';
  el('nav').innerHTML = TABS.filter(([k]) => shown[k] === undefined || shown[k]).map(([k, n]) => btn(`${n}${k === 'contracts' && bids ? `<em>${bids}</em>` : ''}`, () => { tab = k; }, { c: tab === k ? 'on' : '' })).join('');
  const p = el('panel'), top = p.scrollTop, was = p.dataset.tab;
  const show = night ? 'evening' : tab; p.innerHTML = night ? evening() : TABS.find(t => t[0] === tab)[2](); p.dataset.tab = show; p.scrollTop = was === show ? top : 0;
  el('right').style.display = where === 'home' ? 'none' : ''; el('goal').style.display = where === 'home' ? 'none' : ''; el('floats').hidden = where === 'home';
  const c = el('card'); c.hidden = sel == null; if (sel != null) c.innerHTML = card(); V.select(sel);
  const m = popup(); el('modal').hidden = !m; el('modalbox').innerHTML = m;
  const goal = S.goal(); el('goal').innerHTML = goal ? `<span>Goal</span>${goal.t}` : '<span>Goal</span>All done';
  hud(); feedList(); V.dirty();
}
let lastHud = '';
function hud() {
  const g = G(), run = g.phase === 'run';
  const h = `<div class="cash"><b class="${g.cash < 0 ? 'bad' : ''}">${$$(g.cash)}</b><span>Cash</span></div><div><b>${g.phase === 'report' ? 'Evening' : `${DOW[S.dow()]} ${clock(g.min)}`}</b><span>${SEA[S.season()]} · day ${g.day + 1} · year ${S.year()}</span></div>`
    + `<div><b>${S.custs().length}</b><span>Customers</span></div><div><b>${Math.round(g.rep)}</b><span>Reputation</span></div>`
    + `<div class="wx">${g.wx.map((w, i) => `<span class="${w.k}">${i ? DOW[(S.dow() + i) % 7] : 'Today'}<b>${WX[w.k]}</b>${w.p}%</span>`).join('')}</div>`;
  if (h !== lastHud) { el('hud').innerHTML = lastHud = h; }
  const night = g.phase === 'report';
  const bar = `${run}|${paused}|${speed}|${night}|${where}`;
  if (el('controls').dataset.k !== bar) {
    el('controls').dataset.k = bar;
    el('controls').innerHTML = `<button data-c="where">${where === 'home' ? 'See the town' : 'Go inside'}</button>` + (night ? '' : run ? `<button data-c="pause">${paused ? '▶ Resume' : '❚❚ Pause'}</button>${[1, 3, 10].map((s, i) => `<button data-c="s${s}" class="${speed === s ? 'on' : ''}">${s}×<small>${i + 1}</small></button>`).join('')}<button data-c="skip">Finish day ⏭</button>` : '<button data-c="go" class="go">Start the day ▶<small>Space</small></button>');
  }
}
let lastFeed = '';
function feedList() {
  const g = G(), h = g.feed.slice(0, 14).map((f, i) => `<button class="news ${f.k}" data-f="${i}">${esc(f.t)}<small>Day ${f.d + 1}</small></button>`).join('');
  if (h !== lastFeed) el('feed').innerHTML = lastFeed = h;
}

// ---- running the day
function begin() { if (G().phase !== 'plan' || modal) return; save(); paused = false; where = 'town'; Life.morning(); sell(); pickRole(); S.startDay(); if (G().phase === 'report') done(); else render(); }
function done() { upkeep(); sell(); Life.afterWork(); Life.checkWants(); modal = 'report'; S.goal(); render(); save(); }
function step(mins) { while (mins > 0 && G().phase === 'run') { const d = Math.min(1, mins); S.tick(d); mins -= d; if (S.leads().length) sell(); } if (G().phase === 'report') { done(); return true; } return false; }
function control(c) {
  if (c === 'where') { where = where === 'home' ? 'town' : 'home'; render(); return; }
  if (c === 'go') begin(); else if (c === 'pause') paused = !paused; else if (c === 'skip') step(3000); else speed = +c.slice(1);
  hud();
}

function floatMoney(v, l) {
  const p = V.screenOf(l); if (!p) return;
  const d = document.createElement('div'); d.className = 'float' + (v < 0 ? ' bad' : ''); d.textContent = (v > 0 ? '+' : '') + $$(v); d.style.left = p.x + 'px'; d.style.top = p.y + 'px';
  el('floats').appendChild(d); setTimeout(() => d.remove(), 1400);
}

function fresh() {
  S.newGame('My Lawn Co.'); Life.ensure(); V.reset(); sel = null; tab = 'today'; where = 'town'; price = {}; modal = 'intro';
  const l = S.leads()[0]; sell(); if (l) { V.cam.x = l.x; V.cam.z = l.z; V.cam.dist = 210; }
}

function boot() {
  V.init(el('view'));
  S.hooks(() => {}, floatMoney);
  let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (saved && saved.v === 1) { const night = saved.phase === 'report'; S.load(saved); Life.ensure(); if (night) { G().phase = 'report'; where = 'home'; } const l = S.LOTS[saved.home]; V.cam.x = l.x + 60; V.cam.z = l.z + 30; } else fresh();

  document.addEventListener('click', e => {
    const a = e.target.closest('[data-a]'), c = e.target.closest('[data-c]'), f = e.target.closest('[data-f]');
    if (a && !a.disabled) { const fn = acts[+a.dataset.a]; if (fn) { fn(); render(); save(); } }
    else if (c) control(c.dataset.c);
    else if (f) { const n = G().feed[+f.dataset.f]; if (n && n.id != null && S.LOTS[n.id]) { open(n.id); render(); } }
  });
  const view = el('view'); let down = null;
  view.addEventListener('contextmenu', e => e.preventDefault());
  view.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, moved: 0, turn: e.button === 2 }; view.setPointerCapture(e.pointerId); });
  view.addEventListener('pointermove', e => {
    if (!down) { view.style.cursor = V.pick(e.clientX, e.clientY) != null ? 'pointer' : 'grab'; return; }
    down.moved += Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y);
    if (down.turn) { V.cam.yaw -= (e.clientX - down.x) * .006; V.cam.pitch = Math.max(.45, Math.min(1.45, V.cam.pitch + (e.clientY - down.y) * .004)); }
    else V.drag(down.x, down.y, e.clientX, e.clientY);
    down.x = e.clientX; down.y = e.clientY;
  });
  view.addEventListener('pointerup', e => { if (down && down.moved < 6 && !down.turn) { sel = V.pick(e.clientX, e.clientY); render(); } down = null; });
  view.addEventListener('wheel', e => { e.preventDefault(); V.cam.dist *= Math.exp(e.deltaY * .001); }, { passive: false });
  const keys = new Set();
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    const k = e.key.toLowerCase(); keys.add(k);
    if (k === ' ') { e.preventDefault(); if (!modal) control(G().phase === 'run' ? 'pause' : 'go'); }
    else if (k === '1' || k === '2' || k === '3') control('s' + [1, 3, 10][+k - 1]);
    else if (k === 'escape') { sel = null; if (modal === 'sure') modal = null; render(); }
  });
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  addEventListener('blur', () => keys.clear());

  let last = performance.now(), redraw = 0;
  const loop = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const g = G(), run = g.phase === 'run';
    const move = dt * V.cam.dist * .9, sin = Math.sin(V.cam.yaw), cos = Math.cos(V.cam.yaw);
    const fwd = (keys.has('w') || keys.has('arrowup')) - (keys.has('s') || keys.has('arrowdown')), side = (keys.has('d') || keys.has('arrowright')) - (keys.has('a') || keys.has('arrowleft'));
    V.cam.x += (side * cos - fwd * sin) * move; V.cam.z += (-side * sin - fwd * cos) * move;
    V.cam.yaw += ((keys.has('e') ? 1 : 0) - (keys.has('q') ? 1 : 0)) * dt * 1.4;
    if (run && !paused && !modal) { const n = g.feed.length, top = g.feed[0]; if (!step(dt * 7 * speed)) { if (g.feed[0] !== top || g.feed.length !== n) render(); else if ((redraw -= dt) <= 0) { redraw = .2; hud(); } } }
    if (where === 'home') Home.frame(dt, now / 1000); else V.frame(dt, now / 1000, run && !paused);
    requestAnimationFrame(loop);
  };
  render(); requestAnimationFrame(loop);
  window.broke = { S, V, Life, render, control };
}
boot();
