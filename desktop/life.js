// Your own life, on top of the business: needs, skills, evenings, a home, people and their stories.
// No drawing in here. Everything is kept in G.life so it saves with the game.
import * as S from './sim.js';
const { money, feed, cl, P, C, R } = S;
const G = () => S.G;
export const L = () => S.G.life;

export const SKILLS = {
  mow: ['Mowing', 'You mow faster and cleaner'],
  sales: ['Sales', 'People accept higher prices'],
  mech: ['Mechanics', 'More repair time at night'],
  lead: ['Leadership', 'Your people stay happier'],
};
export const HOMES = [
  { n: 'Rented room', c: 0, rent: 0, rest: 0, mood: 0, w: 9, d: 8, wall: '#c9c2b0', floor: '#8a6a48' },
  { n: 'Studio apartment', c: 2500, rent: 20, rest: 6, mood: 3, w: 12, d: 10, wall: '#cfdbe0', floor: '#a9845c' },
  { n: 'Little house', c: 18000, rent: 45, rest: 12, mood: 6, w: 15, d: 12, wall: '#e6dcc6', floor: '#96704a' },
  { n: 'House on the lake', c: 120000, rent: 90, rest: 18, mood: 12, w: 18, d: 14, wall: '#dfe8e2', floor: '#b58e62' },
];
export const FURN = {
  bed: ['Real bed', 320, 'Sleep gives 12 more energy'],
  kitchen: ['Kitchen', 650, 'Cooking works. It beats takeout'],
  desk: ['Desk and laptop', 480, 'Study builds skills twice as fast'],
  couch: ['Couch', 260, 'Relaxing lifts your mood more'],
  tv: ['Big TV', 700, 'Even better nights in'],
  bench: ['Workbench', 390, 'Tinkering builds Mechanics twice as fast'],
  weights: ['Weight set', 540, 'Work tires you less'],
  plant: ['House plants', 60, 'A little mood every day'],
};
export const PEOPLE = {
  mom: ['Mom', 'Worries you are not eating', 'Care packages when you stay close'],
  walt: ['Walt', 'Retired. Fixed mowers for 40 years', '30: sharpens your blade. 65: a gift'],
  jess: ['Jess', 'Runs the diner', '40: better diner pay and free meals'],
  priya: ['Priya', 'Sells houses all over town', '40: sends you leads'],
  marcus: ['Marcus', 'Your oldest friend, between jobs', '50: will work for you'],
  rick: ['Big Rick', 'Runs the other lawn company', 'Rivals can become other things'],
};

export function newLife() {
  return { energy: 90, mood: 65, skill: { mow: 1, sales: 1, mech: 1, lead: 1 }, xp: { mow: 0, sales: 0, mech: 0, lead: 0 }, home: 0, furn: {}, rel: { mom: 40, walt: 5, jess: 5, priya: 0, marcus: 25, rick: 0 }, seen: {}, seenDay: {}, slots: 0, last: '', wants: [], done: 0, custs: 0 };
}
export function ensure() { const g = G(); if (!g.life) { g.life = newLife(); fillWants(); morning(); } return g.life; }

export function gain(k, n) {
  const l = L(); if (l.skill[k] >= 10) return;
  l.xp[k] += n;
  while (l.skill[k] < 10 && l.xp[k] >= l.skill[k] * 10) { l.xp[k] -= l.skill[k] * 10; l.skill[k]++; feed(`You got better at ${SKILLS[k][0].toLowerCase()}: level ${l.skill[k]}.`, 'good'); }
}
const mood = n => { L().mood = cl(L().mood + n, 0, 100); };
const energy = n => { L().energy = cl(L().energy + n, 0, 100); };
const like = (k, n) => { L().rel[k] = cl(L().rel[k] + n, 0, 100); L().seenDay[k] = G().day; };

// how you feel changes how you work
export function morning() {
  const l = L(), you = G().people[0];
  const tired = l.energy < 30 ? .72 : l.energy < 55 ? .88 : 1;
  const low = l.mood < 25 ? .9 : l.mood > 80 ? 1.06 : 1;
  you.spd = (.93 + .045 * l.skill.mow) * tired * low;
  you.care = cl(62 + l.skill.mow * 3 + (l.mood - 50) * .2 + (l.energy < 30 ? -14 : 0), 30, 99);
  G().evening = 90 + l.skill.mech * 30;
}

// called once when a work day ends, before the evening
export function afterWork() {
  const g = G(), l = L(), me = g.last.crews[0] || { hrs: 0, done: 0 };
  const hrs = g.role === 'mow' ? me.hrs : g.role === 'fly' ? 6 : g.role === 'diner' ? 6 : 4;
  const H = g.dayH || { mow: 0, fly: 0, diner: 0, study: 0, fix: 0 }, worked = H.mow + H.fly + H.diner + H.study + H.fix;
  energy((8 - worked) * (worked > 8 && l.furn.weights ? 1.1 : 1.7));
  if (H.mow) gain('mow', Math.min(8, me.hrs));
  if (H.fly) gain('sales', H.fly * .8);
  if (H.study) gain(['sales', 'lead', 'mech'].sort((a, b) => l.skill[a] - l.skill[b])[0], H.study * 2);
  if (H.fix) gain('mech', H.fix * 1.2);
  if (H.diner) { if (l.rel.jess >= 40) money('Diner tips', H.diner * 3); like('jess', H.diner * .25); }
  const n = S.custs().length; if (n > l.custs) gain('sales', (n - l.custs) * 4); l.custs = n;
  if (HOMES[l.home].rent) money('Home rent', -HOMES[l.home].rent);
  if (g.cash < 0) mood(-6);
  for (const p of g.people) if (!p.you) p.mood = cl(p.mood + (l.skill.lead - 2) * .15, 0, 100);
  // sales skill: new callers will pay a bit more
  for (const lot of S.leads()) { const h = g.h[lot.id]; if (!h.boost) { h.boost = 1; h.w *= 1 + (l.skill.sales - 1) * .018; } }
  for (const lot of S.LOTS) if (g.h[lot.id].st !== 'lead') g.h[lot.id].boost = 0;
  // friends do things for you
  if (l.rel.walt >= 30) { const m = g.mowers.find(m => m.crew === 0); if (m && m.sharp < .5) { m.sharp = 1; feed('Walt sharpened your blade while you were out.', 'good'); } }
  if (l.rel.priya >= 40 && g.day % (l.rel.priya >= 80 ? 2 : 4) === 0) { const o = S.LOTS.filter(o => !o.big && g.h[o.id].st === 'none'); if (o.length) { const a = P(o); S.mkLead(a.id, 1); feed(`Priya gave your number to ${g.h[a.id].n}.`, 'lead', a.id); } }
  if (l.rel.jess >= 40) energy(4);
  if (l.rel.mom >= 50 && C(.08)) { money('From Mom', 30); mood(4); feed('A care package from Mom, with $30 in it.', 'good'); }
  for (const k in l.rel) if (k !== 'rick' && g.day - (l.seenDay[k] ?? g.day) > 10) l.rel[k] = Math.max(0, l.rel[k] - .7);
  l.slots = 1; l.last = '';
}

// ---- evenings: three blocks of time
export function actions() {
  const l = L(), g = G(), f = l.furn;
  const a = [
    { k: 'rest', n: f.tv ? 'Watch a movie' : f.couch ? 'Flop on the couch' : 'Lie down and scroll', x: '+energy, +mood', at: f.couch ? 'couch' : 'bed', run: () => { energy(14); mood(f.tv ? 11 : f.couch ? 8 : 4); } },
    { k: 'eat', n: f.kitchen ? 'Cook a real dinner · $8' : 'Get takeout · $14', x: f.kitchen ? '+energy, +mood' : '+energy', at: f.kitchen ? 'kitchen' : 'door', cost: f.kitchen ? 8 : 14, run: () => { energy(f.kitchen ? 18 : 10); mood(f.kitchen ? 5 : 2); } },
    { k: 'sales', n: 'Study sales', x: f.desk ? '++Sales' : '+Sales', at: f.desk ? 'desk' : 'bed', tire: 8, run: () => gain('sales', f.desk ? 10 : 5) },
    { k: 'lead', n: 'Read about running a business', x: f.desk ? '++Leadership' : '+Leadership', at: f.desk ? 'desk' : 'bed', tire: 8, run: () => gain('lead', f.desk ? 10 : 5) },
    { k: 'mech', n: 'Tinker with engines', x: f.bench ? '++Mechanics' : '+Mechanics', at: f.bench ? 'bench' : 'door', tire: 9, run: () => { gain('mech', f.bench ? 11 : 5); const m = g.mowers[0]; if (m) m.cond = Math.min(1, m.cond + .04); } },
    { k: 'mom', n: 'Call Mom', x: '+mood, closer to Mom', at: 'bed', run: () => { mood(6); like('mom', 7); } },
    { k: 'marcus', n: 'Hang out with Marcus · $10', x: '++mood, closer to Marcus', at: 'door', cost: 10, tire: 5, out: 1, run: () => { mood(12); like('marcus', 7); } },
    { k: 'walt', n: 'Sit on Walt’s porch', x: 'Closer to Walt, +Mechanics', at: 'door', tire: 4, out: 1, run: () => { mood(5); like('walt', 8); gain('mech', 3); } },
    { k: 'jess', n: 'Pie at the diner · $9', x: 'Closer to Jess', at: 'door', cost: 9, tire: 3, out: 1, run: () => { mood(7); energy(6); like('jess', 7); } },
    { k: 'sleep', n: 'Sleep early', x: '++energy', at: 'bed', run: () => { energy(22); } },
  ];
  if (S.custs().length >= 6 || l.rel.priya) a.push({ k: 'priya', n: 'Neighborhood meetup · $15', x: 'Closer to Priya, +Sales', at: 'door', cost: 15, tire: 8, out: 1, run: () => { like('priya', 9); gain('sales', 4); mood(3); } });
  return a;
}
export function doAction(k) {
  const l = L(), a = actions().find(a => a.k === k);
  if (!a || !l.slots || (a.cost && G().cash < a.cost)) return null;
  if (a.cost) money('Evenings', -a.cost);
  if (a.tire) energy(-a.tire);
  a.run(); a.run(); l.slots--; l.last = a.n.split(' ·')[0];
  checkWants();
  return a;
}
export function sleep() {
  const l = L(), h = HOMES[l.home];
  energy(14 + h.rest + (l.furn.bed ? 10 : 0));
  mood(h.mood * .5 + (l.furn.plant ? 1.5 : 0) + (62 - l.mood) * .22);
  l.slots = 0; morning(); checkWants();
}

export const canMove = () => HOMES[L().home + 1];
export function move() { const n = canMove(); if (!n || G().cash < n.c) return; money('Home', -n.c); L().home++; mood(20); feed(`You moved into: ${n.n}.`, 'good'); checkWants(); }
export function buy(k) { const [n, c] = FURN[k]; if (L().furn[k] || G().cash < c) return; money('Home', -c); L().furn[k] = 1; mood(6); feed(`New at home: ${n.toLowerCase()}.`, 'good'); checkWants(); }

// ---- wants: small things that feel good to get
const WANTS = {
  bed: ['Sleep in a real bed', () => L().furn.bed], kitchen: ['Cook at home', () => L().furn.kitchen], couch: ['Own a couch', () => L().furn.couch], desk: ['Get a desk', () => L().furn.desk], tv: ['A big TV', () => L().furn.tv], plant: ['Something green inside', () => L().furn.plant],
  apt: ['Get your own apartment', () => L().home >= 1], house: ['Own a little house', () => L().home >= 2], lake: ['Live on the lake', () => L().home >= 3],
  c5: ['Five customers', () => S.custs().length >= 5], c20: ['Twenty customers', () => S.custs().length >= 20], c50: ['Fifty customers', () => S.custs().length >= 50],
  cash1: ['Have $1,000 in your pocket', () => G().cash >= 1000], cash10: ['Have $10,000 in your pocket', () => G().cash >= 10000],
  mow4: ['Get good at mowing (level 4)', () => L().skill.mow >= 4], sales4: ['Get good at sales (level 4)', () => L().skill.sales >= 4],
  mom: ['Make Mom proud', () => L().rel.mom >= 70], walt: ['Become Walt’s friend', () => L().rel.walt >= 35], jess: ['Get to know Jess', () => L().rel.jess >= 45], marcus: ['Be there for Marcus', () => L().rel.marcus >= 55],
};
export const wantName = k => WANTS[k][0];
function fillWants() {
  const l = L(); const open = Object.keys(WANTS).filter(k => !l.seen['w' + k] && !l.wants.includes(k) && !WANTS[k][1]());
  while (l.wants.length < 3 && open.length) l.wants.push(open.splice(Math.floor(Math.random() * Math.min(6, open.length)), 1)[0]);
}
export function checkWants() {
  const l = L();
  for (const k of [...l.wants]) if (WANTS[k][1]()) { l.wants = l.wants.filter(x => x !== k); l.seen['w' + k] = 1; l.done++; mood(12); feed(`You got something you wanted: ${WANTS[k][0].toLowerCase()}.`, 'good'); }
  fillWants();
}

// ---- stories. Each happens once, when its moment comes. o = [button, small print, what happens, cost]
const STORY = [
  { k: 'walt1', when: l => G().day >= 2, t: 'The man next door', x: 'An old man watches you yank the starter cord for the fifth time. “Name’s Walt. You’re flooding it.”', o: [['Ask him to show you', 'You make a friend and learn something', () => { like('walt', 15); gain('mech', 8); }], ['“I’ve got it.”', 'You do not have it', () => { mood(-4); like('walt', 3); }]] },
  { k: 'marcus1', when: () => G().day >= 4, t: 'Marcus is at the door', x: '“I got let go. Can I borrow sixty bucks till next month?”', o: [['Lend it', '$60. He will remember', () => { money('Friends', -60); like('marcus', 25); L().seen.lent = 1; }, 60], ['Buy him dinner instead', '$15', () => { money('Friends', -15); like('marcus', 9); }, 15], ['Say you can’t', 'You are called Broke for a reason', () => { like('marcus', -10); mood(-5); }]] },
  { k: 'jess1', when: l => l.rel.jess >= 18, t: 'Jess slides a plate over', x: '“You look like you mow lawns and eat crackers. The patch out back of the diner is yours if you want it. I pay in meals.”', o: [['Deal', 'Better energy and a friend', () => { like('jess', 18); energy(20); }], ['Ask for cash', '$80 once', () => { money('Mowing', 80); like('jess', -4); }]] },
  { k: 'rick1', when: () => S.custs().length >= 8, t: 'Big Rick pulls up', x: 'His truck idles at the curb. “Cute little mower. Word of advice: this side of town is mine.”', o: [['“Then keep up.”', 'Feels great. He will remember', () => { mood(10); like('rick', -20); L().seen.war = 1; }], ['Shake his hand', 'Keep it friendly', () => { like('rick', 12); }]] },
  { k: 'mom1', when: () => G().day >= 12, t: 'Mom calls', x: '“Your cousin got a job at a bank. A nice one. Are you sure about the grass?”', o: [['“I’m building something.”', 'Say it out loud', () => { mood(8); like('mom', 8); }], ['Ask her for a loan', '$200, and a little pride', () => { money('From Mom', 200); mood(-6); like('mom', -5); }]] },
  { k: 'marcus2', when: l => l.rel.marcus >= 50 && S.custs().length >= 10, t: 'Marcus wants in', x: '“I’m serious. Put me on a mower. I will show up.”', o: [['Hire him', 'He is loyal and cheap. He appears in Crew', () => { const g = G(); g.un.crew = 1; g.pool.unshift({ id: g.uid++, n: 'Marcus', spd: 1.12, care: 82, rel: .99, wage: 12, mood: 92, xp: 40, crew: -1, role: 'crew' }); const p = g.pool[0]; S.hire(p.id); like('marcus', 10); }], ['Not yet', 'He gets it, mostly', () => like('marcus', -6)]] },
  { k: 'walt2', when: l => l.rel.walt >= 65, t: 'Walt opens his garage', x: 'Under a tarp: a self-propelled mower, spotless. “My knees are done with it.”', o: [['Take it', 'A free mower', () => { const g = G(); g.mowers.push({ id: g.uid++, t: 'self', sharp: 1, oil: 1, cond: 1, crew: -1 }); mood(15); feed('Walt’s mower is in your shed. Put it to work in Equipment.', 'good'); }], ['Pay him for it', '$150. He is touched', () => { money('Trucks and equipment', -150); const g = G(); g.mowers.push({ id: g.uid++, t: 'self', sharp: 1, oil: 1, cond: 1, crew: -1 }); like('walt', 20); }, 150]] },
  { k: 'jess2', when: l => l.rel.jess >= 60, t: 'Closing time', x: 'Jess flips the sign. “My landlord is selling the building. I might lose the diner.”', o: [['Put in $500', 'She will not forget it', () => { money('Friends', -500); like('jess', 30); L().seen.investor = 1; }, 500], ['Help her make a plan', '+Leadership', () => { gain('lead', 12); like('jess', 10); }]] },
  { k: 'jess3', when: l => l.seen.investor && G().day - l.seen.investor_day >= 30, t: 'The diner made it', x: 'Jess hands you an envelope. “Your share of a very good month. And there is more where that came from.”', o: [['Smile', '+$900', () => { money('Diner share', 900); mood(15); }]] },
  { k: 'priya1', when: l => l.rel.priya >= 25, t: 'Priya has an idea', x: '“I list twelve houses a month and every lawn looks like a hayfield. Cut my listings?”', o: [['Yes', 'Cash now and she gets to like you', () => { money('Mowing', 240); like('priya', 18); energy(-10); }], ['Too busy', '', () => like('priya', -5)]] },
  { k: 'rick2', when: () => S.custs().length >= 30, t: 'Big Rick is at your door', x: 'No truck noise this time. “My best man quit and my knees are shot. You ever think about buying me out? Not today. Someday.”', o: [['Hear him out', 'Rivals can become other things', () => { like('rick', 30); gain('lead', 10); }], ['“Someday I won’t need to.”', '', () => { mood(8); like('rick', -10); }]] },
  { k: 'burn', when: l => l.energy < 18, again: 14, t: 'You can barely stand', x: 'Too many long days in a row. Your hands shake on the handle.', o: [['Take the night and the morning', 'Rest properly', () => { energy(55); L().slots = 0; }], ['Push through', 'It costs you', () => { mood(-14); }]] },
];
export function story() {
  const l = L(), g = G();
  return STORY.find(s => (s.again ? g.day - (l.seen[s.k + '_day'] ?? -99) >= s.again : !l.seen[s.k]) && s.when(l));
}
export function choose(s, i) {
  const l = L(), o = s.o[i];
  l.seen[s.k] = 1; l.seen[s.k + '_day'] = G().day; if (s.k === 'jess2' && i === 0) l.seen.investor_day = G().day;
  o[2](); checkWants();
}
