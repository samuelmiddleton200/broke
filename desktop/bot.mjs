import * as S from './sim.js';
const {VEH,MOW,TOOLS,LOTS:_}=S;
export function play(days,o={}){S.newGame();const log=[];const G=()=>S.G;
 for(let d=0;d<days;d++){const g=G();g.phase='plan';
  let guard=0;while(g.ev.length&&guard++<9){const e=S.evt(g.ev[0]);g.ev.shift();if(e){const q=e.o[0];if(g.pass||e.t.includes('used mower')){e.o[e.o.length-1][2]()}else q[2]()}}
  for(const l of S.leads()){const h=g.h[l.id],p=Math.round(S.fair(l)*(o.price||1));if(!o.greedy&&S.custs().length>(g.people.filter(p=>p.role=='crew').length*42))continue;if(S.quote(l.id,p)==2)S.win(l.id,h.counter)}
  const n=S.custs().length,me=g.crews[0];
  // maintenance
  for(const m of g.mowers){if(m.broke||m.cond<.42)S.fixM(m,'svc',g.evening<80);if(m.sharp<.6)S.fixM(m,'sharp',g.evening<20);if(m.oil<.35)S.fixM(m,'oil',g.evening<30)}
  const buy=(c,k)=>{if(!c.tools[k]&&g.cash>TOOLS[k].c+60){S.money('Trucks and equipment',-TOOLS[k].c);c.tools[k]=1}};
  if(n>=3)for(const c of g.crews){buy(c,'trim');if(n>8)buy(c,'blow');if(n>10&&S.season()>=2){buy(c,'snow')}}
  const upV=(c,v)=>{if(g.cash>VEH[v].c-VEH[c.veh].c*.5+250){S.money('Trucks and equipment',-(VEH[v].c-VEH[c.veh].c*.5));c.veh=v}};
  if(me.veh=='foot')upV(me,'bike');else if(me.veh=='bike')upV(me,'pickup');
  const mow=(c,t)=>{if(g.cash>MOW[t].c+250&&S.canTake(c,t)){S.money('Trucks and equipment',-MOW[t].c);g.mowers.push({id:g.uid++,t,sharp:1,oil:1,cond:1,crew:c.id});return 1}};
  if(!g.mowers.some(m=>m.crew==0&&m.t!='push')){if(g.cash>MOW.self.c+260){if(VEH[me.veh].m<2)g.mowers.forEach(m=>{if(m.t=='push')m.crew=-1});mow(me,'self')}}
  if(VEH[me.veh].truck&&!g.mowers.some(m=>m.crew==0&&m.t=='w36')&&g.cash>2700){const x=g.mowers.find(m=>m.crew==0&&m.t=='push');if(x)x.crew=-1;mow(me,'w36')}
  if(!o.solo&&g.un.crew){for(const c of g.crews){const w=Math.max(...c.sched.map(a=>S.plan(c,a).end));const mem=g.people.filter(p=>p.crew==c.id&&p.role=='crew').length;if(w>940&&mem<VEH[c.veh].p&&g.cash>600){const p=g.pool.slice().sort((a,b)=>b.spd*b.rel*b.care/b.wage-a.spd*a.rel*a.care/a.wage)[0];S.hire(p.id,c.id)}}
   const full=g.crews.every(c=>c.sched.reduce((a,x)=>a+S.plan(c,x).end-480,0)>2300);if(full&&g.cash>VEH.pickup.c+MOW.w36.c+1200){if(g.crews.length>=S.BASE[g.base].cap&&S.BASE[g.base+1]&&g.cash>S.BASE[g.base+1].c+6500){S.money('Trucks and equipment',-S.BASE[g.base+1].c);g.base++}const c=S.newCrew(g.cash>16000?'rig':'pickup');if(c){mow(c,'w36');for(let i=0;i<2&&g.pool.length;i++)S.hire(g.pool[0].id,c.id);S.autoRoute()}}
   if(g.un.crew&&n>16&&g.crews.length>1&&!g.people.some(p=>p.role=='fly')&&g.cash>900&&g.pool.length){const p=S.hire(g.pool.slice().sort((a,b)=>a.wage-b.wage)[0].id,-1);p.role='fly';p.crew=-1}
   for(const p of g.people)if(p.role=='fly')p.zone=['M','H','L'][d%3]}
  if(!g.lic&&g.un.con&&g.cash>1500){S.money('Trucks and equipment',-600);g.lic=true}
  if(g.lic)for(const b of g.bids)b.my=Math.round(S.fair(S.LOTS[b.id])*.98);
  if(g.un.staff&&g.cash>4000){g.staff.mech=1;if(n>55)g.staff.disp=1}
  if(d%5==0&&n>4)S.autoRoute();
  const load=S.season()==3?(S.custs().some(l=>g.h[l.id].sn>1.5)?9:0):(me.sched[S.dow()]||[]).length+me.late.length;const rain=g.wx[0].k=='rain'&&S.season()<3;g.role=rain?(g.cash<3000?'diner':'fly'):load>=(o.lt??1)&&S.cm(me).length?'mow':g.cash<30?'diner':'fly';g.fly.zone=n>28?(d%2?'H':'M'):'M';
  S.startDay();let t=0;while(g.phase=='run'&&t++<900)S.tick(1);if(g.phase=='run')throw Error('stuck '+JSON.stringify(g.crews.map(c=>[c.st,c.i,c.stops.length,c.t])));S.goal();
  if(!isFinite(g.cash)||!isFinite(S.net()))throw Error('nan');
  if([3,7,14,21,42,63,84,126,168,252].includes(d+1))log.push({d:d+1,c:S.custs().length,cash:Math.round(g.cash),net:Math.round(S.net()),crews:g.crews.length,ppl:g.people.length,rep:Math.round(g.rep),prof:Math.round(g.hist.slice(-7).reduce((a,x)=>a+Object.entries(x.l).filter(([k])=>k!='Trucks and equipment').reduce((p,[,v])=>p+v,0),0)/7)})}return log}
if(process.argv[1].endsWith('bot.mjs')){for(const[k,o,n]of[['normal',{},14],['solo',{solo:1},10],['cheap',{price:.85},8],['pricey',{price:1.15},8]]){const rs=[];for(let i=0;i<n;i++)rs.push(play(252,o));console.log(k);rs[0].forEach((x,i)=>{const med=q=>{const a=rs.map(r=>r[i][q]).sort((a,b)=>a-b);return a[a.length>>1]};console.log(' day',x.d,'cust',med('c'),'cash',med('cash'),'net',med('net'),'crews',med('crews'),'ppl',med('ppl'),'rep',med('rep'),'$/day',med('prof'))})}}
