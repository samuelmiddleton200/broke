// The business: no drawing in here, so it can be tested on its own.
export const R=(a,b)=>a+Math.random()*(b-a),RI=(a,b)=>Math.floor(R(a,b+1)),P=a=>a[Math.floor(Math.random()*a.length)],C=p=>Math.random()<p,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
export const $=x=>{const n=Math.abs(x);return(x<=-.5?'-':'')+'$'+(n>=1e6?(n/1e6).toFixed(2)+'M':Math.round(n).toLocaleString('en-US'))};
export const PX=112,PZ=74,RW=10,MAP=['MMSHHLL','MMMHHLL','MMCDHGL','MMDEHHL','IPHHHLL','FFFAHLL'],COLS=7,ROWS=6,W=COLS*PX,D=ROWS*PZ;
export const ZN={M:{n:'Mill Row',per:6,k:1,rich:.94,pick:.8},H:{n:'Maple Heights',per:5,k:1.35,rich:1.02,pick:1},L:{n:'Lakeside',per:3,k:1.5,rich:1.16,pick:1.3},F:{n:'Fox Run',per:5,k:1.3,rich:1.06,pick:1.05}};
export const BIG={S:{n:'Lincoln School',a:52000},C:{n:'Grace Church',a:26000},D:{n:'Main Street Shops',a:15000},E:{n:'Town Center Plaza',a:19000},G:{n:'Lakeside Country Club',a:118000},P:{n:'Miller Park',a:70000},A:{n:'Cedar Court Apartments',a:36000}};
const FIRST=['Dana','Marcus','Priya','Luis','Tess','Owen','Mei','Andre','Carla','Hank','Nora','Theo','Imani','Kyle','Rosa','Walt','June','Omar','Beth','Felix','Gwen','Ivan','Lena','Ravi','Cole','Jade','Pete','Sofia','Glen','Tariq','Wes','Yuki'];
const LAST=['Henderson','Park','Alvarez','Okafor','Dietz','Nguyen','Baker','Reed','Lowell','Pruitt','Santos','Kowalski','Whitfield','Shah','Morgan','Tate','Bishop','Cruz','Doyle','Ellis','Foley','Grant','Hughes','Ito','Jensen','Klein','Lopez','Mercer','Novak','Ortiz','Price','Quinn','Rossi','Singh','Turner','Vance','Walsh','Young','Boone','Carver'];
const HST=['Spruce St','Oak St','Birch St','Main St','Cedar St','Willow St','Lake Rd'];
export const MOW={push:{n:'Old push mower',r:105,c:60,life:1},self:{n:'Self-propelled 21"',r:150,c:420,life:1.3},w36:{n:'36" walk-behind',r:265,c:2400,life:2,tr:1},s48:{n:'48" stand-on',r:400,c:5800,life:2.4,tr:1,wide:1},z60:{n:'60" zero-turn',r:570,c:10500,life:2.6,tr:1,wide:1}};
export const VEH={foot:{n:'On foot',v:8,m:1,p:1,c:0},bike:{n:'Bike and trailer',v:16,m:1,p:1,c:180},pickup:{n:'Used pickup',v:29,m:2,p:2,c:2800,fuel:.028,truck:1},rig:{n:'Truck and trailer',v:27,m:4,p:3,c:8200,fuel:.04,truck:1},box:{n:'Box truck',v:29,m:6,p:4,c:19500,fuel:.05,truck:1}};
export const TOOLS={trim:{n:'String trimmer',c:140,x:'Clean edges. Customers notice'},blow:{n:'Leaf blower',c:170,x:'Clean driveways, and leaves take half the time'},snow:{n:'Snow blower',c:650,x:'Clears driveways 3 times faster than a shovel'},plow:{n:'Truck plow',c:3200,x:'Clears driveways 9 times faster. Needs a truck',truck:1}};
export const BASE=[{n:'Your garage',cap:2,c:0,rent:0},{n:'Small rented yard',cap:4,c:3500,rent:35},{n:'Company depot',cap:9,c:22000,rent:120}];
export const STAFF={mech:{n:'Mechanic',c:165,x:'Keeps every mower sharp and serviced'},disp:{n:'Dispatcher',c:190,x:'Rebuilds every route each morning so drives are short'},sales:{n:'Sales rep',c:175,x:'Quotes new leads for you at your price level'}};
export const SEA=['Spring','Summer','Fall','Winter'],SL=21,DOW=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],T0=480,T1=1080;
export let G=null,LOTS=[];
export const season=(d=G.day)=>Math.floor(d/SL)%4,dow=(d=G.day)=>d%7,year=()=>Math.floor(G.day/(SL*4))+1;
const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
export function buildLots(){LOTS=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const k=MAP[r][c],bx=c*PX+RW/2,bz=r*PZ+RW/2;
  if(BIG[k]){LOTS.push({id:LOTS.length,k,big:1,c,r,x:bx+(PX-RW)/2,z:bz,dz:1,w:PX-RW-4,d:PZ-RW-4,road:r,area:BIG[k].a,zone:k,street:HST[r]});continue}
  if(!ZN[k])continue;const n=ZN[k].per,w=96/n;for(const s of[0,1])for(let i=0;i<n;i++){const id=LOTS.length,q=hash(id,3),x=bx+3+w*(i+.5),road=r+s;const type=k=='M'?(q<.7?0:1):k=='L'?(q<.5?2:3):(q<.35?0:q<.8?1:3);const hw=[9,9.5,13,11][type]*(k=='M'?.95:1),hd=[8,8.5,9,9][type];
   const lot={id,k,c,r,x,z:s?bz+(PZ-RW)-2:bz+2,dz:s?-1:1,w:w-.8,d:29.5,road,type,hw,hd,hz:11+hash(id,5)*2.5,side:hash(id,7)<.5?-1:1,zone:k,num:100*(c+1)+i*4+(s?1:2),street:HST[road],fut:k=='F'};lot.area=Math.round(((lot.w*lot.d-hw*hd-32)*10.76*ZN[k].k*R1(id))/50)*50;LOTS.push(lot)}}
 return LOTS}
const R1=id=>.88+hash(id,11)*.26;
export const homeId=()=>LOTS.find(l=>l.c==1&&l.r==1&&l.dz==1&&!l.big).id;
export const basePos=()=>{if(G.base)return{x:0*PX+56,z:4*PZ,road:4};const l=LOTS[G.home];return{x:l.x,z:l.road*PZ,road:l.road}};
export const stopPos=l=>({x:l.x,z:l.road*PZ,road:l.road});
export const addr=l=>l.big?BIG[l.k].n:l.num+' '+l.street;
export function newGame(name){buildLots();const home=homeId();
 G={v:1,name:name||'Middleton Lawn Care',day:0,min:T0,phase:'plan',cash:120,loan:0,rep:50,uid:1,home,base:0,h:[],people:[],crews:[],mowers:[],pool:[],staff:{},fly:{zone:'M',you:true},evening:180,wx:[],feed:[],led:{},hist:[],worth:[],ev:[],bids:[],lic:false,overtime:false,auto:0,level:1,done:{},un:{},signs:0,qp:0,seen:{},role:'mow',stat:{cuts:0,earned:0}};
 for(const l of LOTS){const q=hash(l.id,17);G.h.push({g:l.big?4:R(2.6,8),sn:0,st:l.id==home?'home':l.big?'big':l.fut?'future':q<.34?'rival':'none',n:P(FIRST)+' '+P(LAST),price:0,s:70,w:0,day:-1,crew:-1,fd:-99,sign:0,p:0,cutd:-9,lead:0,no:-99,cuts:0,tm:0})}
 G.people.push({id:0,n:'You',you:1,spd:1,care:74,rel:1,wage:0,mood:80,xp:0,crew:0,role:'crew'});
 G.mowers.push({id:G.uid++,t:'push',sharp:.7,oil:.6,cond:.62,crew:0});
 G.crews.push(mkCrew(0,'You','foot','#ffc91f'));
 for(let i=0;i<7;i++)G.wx.push(mkWx(i));G.wx[0]={k:'sun',p:5};G.wx[1]={k:'sun',p:10};
 refreshPool();const nb=LOTS.filter(l=>l.k=='M'&&l.r==1&&l.c==1&&l.id!=home&&G.h[l.id].st=='none');const a=nb[0]||LOTS[home+1];Object.assign(G.h[a.id],{st:'none',g:7.4});mkLead(a.id,1);feed('Your neighbor '+G.h[a.id].n+' wants someone to mow. Give them a price.','lead',a.id);G.worth=[net()];
 return G}
export const load=g=>{buildLots();G=g;for(const c of G.crews)resetCrew(c);G.min=T0;G.phase='plan'};
const mkCrew=(id,n,veh,col)=>({id,n,veh,col,tools:{},wrap:0,sched:[[],[],[],[],[],[]],late:[],stops:[],i:0,st:'idle',x:0,z:0,dir:0,path:[],T:1,t:0,earn:0,hrs:0,done:0,avg:[]});
function mkWx(d){const s=Math.floor(d/SL)%4,p=[.2,.13,.18,.38][s],wet=C(p);return{k:wet?(s==3?'snow':'rain'):C(.3)?'cloud':'sun',p:wet?P([50,60,70,90]):P([0,5,10,20,30]),amt:R(2,6)}}
export function feed(t,k='',id){G.feed.unshift({t,k,id,d:G.day,m:G.min});if(G.feed.length>60)G.feed.pop();onFeed&&onFeed(G.feed[0])}
let onFeed=null,onMoney=null;export const hooks=(f,m)=>{onFeed=f;onMoney=m};
export function money(k,v,l){G.cash+=v;G.led[k]=(G.led[k]||0)+v;if(l&&onMoney)onMoney(v,l)}
/* customers */
export const fair=l=>l.big?45+l.area*.0062:16+l.area*.0066*ZN[l.zone].rich;
export const custs=()=>LOTS.filter(l=>G.h[l.id].st=='cust'),leads=()=>LOTS.filter(l=>G.h[l.id].st=='lead');
export function mkLead(id,easy){const h=G.h[id];h.was=h.st;h.st='lead';h.lead=G.day;h.w=fair(LOTS[id])*(easy?1.12:R(.86,1.24))*(.94+G.rep/900)}
export const quoteOdds=(id,p)=>{const f=fair(LOTS[id])*(.94+G.rep/900);return cl((f*1.24-p)/(f*.38),.01,.99)};
export function quote(id,p){const h=G.h[id];if(p<=h.w){win(id,p);return 1}if(p<=h.w*1.1){h.counter=Math.floor(h.w);return 2}h.st=h.was=='rival'?'rival':'none';h.no=G.day;feed(h.n+' said '+$(p)+' is too much.','bad',id);return 0}
export function win(id,p){const h=G.h[id],l=LOTS[id];h.st='cust';h.price=Math.round(p);h.s=68;h.counter=0;h.since=G.day;place(id);feed(h.n+' at '+addr(l)+' signed up for '+$(p)+' a cut.','good',id)}
function place(id){const l=LOTS[id];let best=null;for(const c of G.crews){if(c.id&&!crewOK(c))continue;for(let d=0;d<6;d++){const m=c.sched[d],load=m.reduce((a,i)=>a+estJob(c,i)+3,0),near=m.length?Math.min(...m.map(i=>dist(LOTS[i],l))):60;const e=estJob(c,id);if(load+e>540)continue;const sc=near/VEH[c.veh].v*2.2+load*.02+(c.id?0:5);if(!best||sc<best.sc)best={sc,c,d}}}
 if(!best){G.h[id].crew=-1;G.h[id].day=-1;return}best.c.sched[best.d].push(id);G.h[id].crew=best.c.id;G.h[id].day=best.d;best.c.sched[best.d]=order(best.c,best.c.sched[best.d]);
 if(G.h[id].g>5.5&&dow()<6&&best.d!=dow()&&best.c.id==0&&load0(best.c)<430&&!best.c.stops.includes(id)&&!best.c.late.includes(id))best.c.late.push(id),G.phase=='run'&&best.c.stops.push(id)}
const load0=c=>c.sched[dow()]?.reduce((a,i)=>a+estJob(c,i)+3,0)||0;
export function assign(id,crew,day){const h=G.h[id];unassign(id);if(crew<0)return;const c=G.crews.find(c=>c.id==crew);h.crew=crew;h.day=day;c.sched[day].push(id)}
export function unassign(id){for(const c of G.crews){c.sched=c.sched.map(a=>a.filter(i=>i!=id));c.late=c.late.filter(i=>i!=id)}G.h[id].crew=-1;G.h[id].day=-1}
export function drop(id,why){const h=G.h[id];unassign(id);for(const c of G.crews)if(c.st!='work'||c.stops[c.i]!=id)c.stops=c.stops.filter((x,i)=>x!=id||i<=c.i);if(h.sign){h.sign=0}h.st=LOTS[id].big?'big':why=='rival'?'rival':'none';h.no=G.day;h.price=0}
/* roads */
export function route(a,b){if(a.road==b.road)return[[a.x,a.z],[b.x,b.z]];let bi=0,bd=1e9;for(let i=0;i<=COLS;i++){const d=Math.abs(a.x-i*PX)+Math.abs(b.x-i*PX);if(d<bd)bd=d,bi=i}return[[a.x,a.z],[bi*PX,a.z],[bi*PX,b.z],[b.x,b.z]]}
export const plen=p=>{let s=0;for(let i=1;i<p.length;i++)s+=Math.abs(p[i][0]-p[i-1][0])+Math.abs(p[i][1]-p[i-1][1]);return s};
export const dist=(a,b)=>plen(route(stopPos(a),stopPos(b)));
export function order(c,ids){const left=[...ids],out=[];let cur=basePos();while(left.length){let bi=0,bd=1e9;left.forEach((id,i)=>{const d=plen(route(cur,stopPos(LOTS[id])));if(d<bd)bd=d,bi=i});const id=left.splice(bi,1)[0];out.push(id);cur=stopPos(LOTS[id])}
 const len=o=>{let s=0,p=basePos();for(const i of o){const q=stopPos(LOTS[i]);s+=plen(route(p,q));p=q}return s+plen(route(p,basePos()))};let L=len(out),imp=out.length<45,g=0;while(imp&&g++<12){imp=false;for(let i=0;i<out.length-1;i++)for(let j=i+1;j<out.length;j++){const t=[...out.slice(0,i),...out.slice(i,j+1).reverse(),...out.slice(j+1)],n=len(t);if(n<L-1){out.splice(0,out.length,...t);L=n;imp=true}}}return out}
/* crews */
export const members=c=>G.people.filter(p=>p.crew==c.id&&p.role=='crew'&&!p.out&&!(p.you&&G.role!='mow')),cm=c=>G.mowers.filter(m=>m.crew==c.id&&!m.broke&&(m.fuel??1)>0);
export const has=(c,k)=>c.tools[k]&&(c.tg?.[k]??1)>0;
export const crewOK=c=>members(c).length>0&&cm(c).length>0;
export const whyNot=c=>!G.people.some(p=>p.crew==c.id&&p.role=='crew')?'Needs a person':!members(c).length?(c.id?'Nobody showed up':'You are doing something else'):!cm(c).length?(G.mowers.some(m=>m.crew==c.id&&!m.broke)?'Out of gas':'Needs a working mower'):'';
const boss=()=>G.role=='boss'?1.08:1;
export function jobTime(c,id){const l=LOTS[id],h=G.h[id],m=members(c).map(p=>p.spd*(.9+Math.min(.18,p.xp/500))*boss()).sort((a,b)=>b-a),n=m.length;if(!n)return 999;
 if(season()==3){const r=c.tools.plow&&VEH[c.veh].truck?105:c.tools.snow?36:12*n;return 3+(l.big?l.area*.08:620)/r}
 const rs=cm(c).map(x=>{const M=MOW[x.t];return M.r*(.68+.32*x.sharp)*(M.wide&&l.area<4900?.4:1)}).sort((a,b)=>b-a);if(!rs.length)return 999;
 const thick=1+Math.max(0,h.g-5)*.16,wet=G.wx[0].k=='rain'?1.35:1,leaf=season()==2?(has(c,'blow')?1.12:1.32):1;const trim=(has(c,'trim')?.15:.07)*Math.sqrt(l.area)*(l.big?1.6:1)+(has(c,'blow')?2:0);let best=1e9;
 for(let k=1;k<=Math.min(n,rs.length);k++){let r=0;for(let i=0;i<k;i++)r+=rs[i]*m[i];const mow=l.area/r*thick*wet*leaf,o=n-k;best=Math.min(best,o?Math.max(mow,trim/o):mow+trim/n)}return best+3}
export const estJob=(c,id)=>{const g=G.h[id].g;G.h[id].g=Math.min(g,6);const p=G.people.map(x=>x.out);G.people.forEach(x=>x.out=0);const r0=G.role;if(c.id==0)G.role='mow';const w=G.wx[0];G.wx[0]={k:'sun'};const t=jobTime(c,id);G.wx[0]=w;G.role=r0;G.people.forEach((x,i)=>x.out=p[i]);G.h[id].g=g;return t};
export function plan(c,ids){let t=T0,drive=0,cur=basePos(),inc=0;for(const id of ids){const q=stopPos(LOTS[id]),dd=plen(route(cur,q))/VEH[c.veh].v;drive+=dd;t+=dd+estJob(c,id);inc+=G.h[id].price;cur=q}const b=plen(route(cur,basePos()))/VEH[c.veh].v;return{end:t+b,drive:drive+b,inc,work:t+b-T0-drive-b}}
function resetCrew(c){const b=basePos();c.x=b.x;c.z=b.z;c.st='idle';c.stops=[];c.i=0;c.path=[];c.earn=0;c.done=0;c.back=0}
export function newCrew(veh){const v=VEH[veh];if(G.crews.length>=BASE[G.base].cap||G.cash<v.c)return null;money('Trucks and equipment',-v.c);const id=Math.max(...G.crews.map(c=>c.id))+1,c=mkCrew(id,'Crew '+id,veh,['#ffc91f','#ff7a59','#59b8ff','#b58bff','#5fd38a','#ff8fc7','#f2f2f2','#ffb14a','#8fe3e0'][id%9]);resetCrew(c);G.crews.push(c);return c}
export const fit=c=>{const v=VEH[c.veh];const ms=G.mowers.filter(m=>m.crew==c.id);ms.slice(v.m).forEach(m=>m.crew=-1);if(!v.truck)ms.forEach(m=>{if(MOW[m.t].tr)m.crew=-1});G.people.filter(p=>p.crew==c.id&&p.role=='crew').slice(v.p).forEach(p=>p.crew=-1)};
export const canTake=(c,t)=>G.mowers.filter(m=>m.crew==c.id).length<VEH[c.veh].m&&(!MOW[t].tr||VEH[c.veh].truck);
/* people */
export function refreshPool(){G.pool=G.pool.filter(()=>C(.55));while(G.pool.length<4){const s=R(.76,1.22),c=RI(42,95),r=R(.82,.99);G.pool.push({id:G.uid++,n:P(FIRST)+' '+P(LAST)[0]+'.',spd:s,care:c,rel:r,wage:Math.round(cl(5+s*6+c*.05+r*2+R(-1.8,1.8),12,23)*2)/2,mood:72,xp:RI(0,30),crew:-1,role:'crew'})}}
export function hire(id,crew){const p=G.pool.find(p=>p.id==id);G.pool=G.pool.filter(x=>x!==p);p.since=G.day;G.people.push(p);const c=G.crews.find(c=>c.id==crew)||G.crews.find(c=>G.people.filter(q=>q.crew==c.id&&q.role=='crew').length<VEH[c.veh].p);if(c)p.crew=c.id;return p}
/* flyers: a walker is anyone on flyer duty */
export let walkers=[];
function mkWalker(p,zone){const b=basePos(),v=p.you?Math.max(8,VEH[G.crews[0].veh].v):14;const homes=LOTS.filter(l=>l.zone==zone&&!l.big&&!['cust','lead','home','future'].includes(G.h[l.id].st));if(!homes.length)return null;
 const street={};homes.forEach(l=>(street[l.road+'_'+l.c]=street[l.road+'_'+l.c]||[]).push(l));let ks=Object.keys(street).sort((a,b)=>Math.min(...street[b].map(l=>G.day-G.h[l.id].fd>6?1:0))-Math.min(...street[a].map(l=>G.day-G.h[l.id].fd>6?1:0))||dist0(street[a][0])-dist0(street[b][0]));
 const list=[];let cur=b;while(ks.length){let bi=0,bd=1e9;ks.slice(0,6).forEach((k,i)=>{const d=plen(route(cur,stopPos(street[k][0])));if(d<bd)bd=d,bi=i});const k=ks.splice(bi,1)[0];const s=street[k].sort((a,b)=>a.x-b.x);if(Math.abs(s[0].x-cur.x)>Math.abs(s[s.length-1].x-cur.x))s.reverse();list.push(...s);cur=stopPos(s[s.length-1])}
 return{p,x:b.x,z:b.z,dir:0,v,list,i:0,st:'walk',path:route(b,stopPos(list[0])),far:1,t:0,n:0,got:0,end:p.you?(G.dayH?G.min+G.dayH.fly*60:T1):T1-60}}
const dist0=l=>plen(route(basePos(),stopPos(l)));
function flyerAt(w,l){const h=G.h[l.id];w.n++;const fresh=G.day-h.fd>6;h.fd=G.day;const near=LOTS.filter(o=>o.road==l.road&&o.c==l.c&&G.h[o.id].st=='cust'&&G.h[o.id].s>60).length;let p=.085*(fresh?1:.15)*(.4+G.rep/85)*(1+near*.22)*(h.st=='rival'?.45:1)*(G.day-h.no<14?.2:1)*(h.g>6.5?1.5:1)*(season()==3?.35:season()==0?1.25:1);if(C(p)){mkLead(l.id);w.got++;feed(h.n+' at '+addr(l)+' wants a mow.','lead',l.id)}}
/* one day */
export function startDay(){G.phase='run';G.min=T0;const s=season(),d=dow(),wet=G.wx[0].k=='rain';if(G.staff.disp&&d<6&&!G.pin)autoRoute(true);
 for(const p of G.people){p.out=0;if(!p.you&&d<6&&!C(p.rel+(p.mood-70)/900)){p.out=1;feed(p.n+' didn\'t show up today.','bad')}}
 for(const c of G.crews){resetCrew(c);let ids=[];if(d<6||c.id==0){if(s==3)ids=c.sched.flat().filter(i=>G.h[i].sn>1.5);else ids=[...c.late,...(c.sched[d]||[])].filter((x,i,a)=>a.indexOf(x)==i&&G.h[x].st=='cust'&&G.h[x].g>3.3)}
  c.late=[];if(wet&&s!=3&&!G.wetwork){c.late=ids;if(ids.length)feed(c.n+(c.id?'':', it\'s raining:')+' '+ids.length+' lawns pushed to tomorrow.','');ids=[]}
  if(ids.length&&!crewOK(c)){c.late=ids;if(!(G.dayH&&!c.id&&!G.dayH.mow))feed((c.id?c.n+' can\'t go out. ':'You aren\'t mowing. ')+whyNot(c)+'.','bad');ids=[]}
  c.stops=s==3||c.id&&c.late.length?order(c,ids):ids;c.nw=members(c);next(c)}
 walkers=[];for(const p of G.people)if(p.role=='fly'&&!p.out&&d<6){const w=mkWalker(p,p.zone||'M');if(w)walkers.push(w)}
 if(G.dayH){if(G.dayH.diner)money('Diner shift',13*G.dayH.diner);if(G.dayH.fly&&!G.crews[0].stops.length){const w=mkWalker(G.people[0],G.fly.zone);if(w)walkers.push(w)}}else if(G.role=='diner'){money('Diner shift',78)}if(G.role=='fly'){const w=mkWalker(G.people[0],G.fly.zone);if(w)walkers.push(w)}}
export const TANK=t=>t=='push'?840:t=='self'?720:600;
const limit=c=>c.id==0?(G.dayH?T0+G.dayH.mow*60:T1+90):G.overtime?T1+90:T1;
function next(c){const l=c.stops[c.i];if(l!==undefined){const q=stopPos(LOTS[l]),here={x:c.x,z:c.z,road:Math.round(c.z/PZ)},p=route(here,q),back=plen(route(q,basePos()))/VEH[c.veh].v,t=G.min+plen(p)/VEH[c.veh].v+jobTime(c,l)+back;if(t<=limit(c)||(c.i==0&&!c.done&&t<limit(c)+240)){c.path=p;c.st='drive';return}c.late.push(...c.stops.slice(c.i));feed((c.id?c.n:'You')+' ran out of time. '+(c.stops.length-c.i)+' lawns pushed to tomorrow.','bad');c.stops=c.stops.slice(0,c.i)}
 const h=basePos();if(Math.abs(c.x-h.x)+Math.abs(c.z-h.z)>1){c.path=route({x:c.x,z:c.z,road:Math.round(c.z/PZ)},h);c.st='home'}else{if(c.st!='idle')c.back=G.min;c.st='idle';after(c)}}
function move(o,v,dt){let d=v*dt;while(d>0&&o.path.length>1){const[a,b]=o.path,dx=b[0]-o.x,dz=b[1]-o.z,L=Math.abs(dx)+Math.abs(dz);if(L>.01)o.dir=Math.atan2(dx,dz);if(L<=d){o.x=b[0];o.z=b[1];d-=L;o.path.shift()}else{o.x+=Math.sign(dx)*Math.min(Math.abs(dx),d);o.z+=Math.sign(dz)*Math.min(Math.abs(dz),d);d=0}}return o.path.length<2?d/v:-1}
export function tick(dt){if(G.phase!='run')return;G.min+=dt;
 for(const c of G.crews){let t=dt,g=0;const V=VEH[c.veh];while(t>1e-6&&c.st!='idle'&&g++<9){if(c.st=='drive'||c.st=='home'){const x=c.x,z=c.z,l=move(c,V.fuel&&(c.vg??1)<=0?8:V.v,t);if(V.fuel)c.vg=Math.max(0,(c.vg??1)-(Math.abs(c.x-x)+Math.abs(c.z-z))/26000);if(l<0)t=0;else{t=l;if(c.st=='home'){c.st='idle';c.back=G.min-l;next2(c);if(c.st=='idle')after(c)}else{c.T=c.t=jobTime(c,c.stops[c.i]);c.st='work';G.h[c.stops[c.i]].p=.001}}}
   else if(c.st=='work'){const id=c.stops[c.i];if(c.t<=t){t-=c.t;finish(c,id);c.i++;next(c)}else{c.t-=t;t=0;G.h[id].p=1-c.t/c.T}}}}
 for(const w of walkers){let t=dt,g=0;while(t>1e-6&&w.st!='done'&&g++<40){if(w.st=='walk'||w.st=='home'){const l=move(w,w.far?w.v*(w.p.you?1:1.6):9,t);if(l<0)t=0;else{t=l;if(w.st=='home')w.st='done';else{w.st='door';w.t=1.1}}}else{if(w.t>t){w.t-=t;t=0}else{t-=w.t;flyerAt(w,w.list[w.i]);w.i++;w.far=0;const b=basePos();if(w.i>=w.list.length||G.min>w.end-plen(route({x:w.x,z:w.z,road:Math.round(w.z/PZ)},b))/w.v){w.st='home';w.far=1;w.path=route({x:w.x,z:w.z,road:Math.round(w.z/PZ)},b)}else{w.st='walk';w.path=route({x:w.x,z:w.z,road:Math.round(w.z/PZ)},stopPos(w.list[w.i]))}}}}}
 if(allDone())endDay()}
function after(c){if(c.id||G.role!='mow'||!G.fly.you||!c.done||G.min>T1-90||walkers.some(w=>w.p.you))return;const w=mkWalker(G.people[0],G.fly.zone);if(w)walkers.push(w)}
const next2=c=>{if(c.stops[c.i]!==undefined&&G.min<T1)next(c)};
export const allDone=()=>G.crews.every(c=>c.st=='idle')&&walkers.every(w=>w.st=='done');
export function addToday(id){const c=G.crews[0];if(c.stops.slice(c.i).includes(id)||c.late.includes(id))return;if(G.phase=='run'){c.stops.push(id);if(c.st=='idle'&&crewOK(c))next(c)}else c.late.push(id)}
function finish(c,id){const l=LOTS[id],h=G.h[id],ps=c.nw.length?c.nw:members(c),ms=cm(c),winter=season()==3;const T=c.T;let q;const care=ps.reduce((a,p)=>a+p.care+Math.min(10,p.xp/14),0)/Math.max(1,ps.length)*(G.role=='boss'?1.06:1);
 if(winter){q=74+care*.12;h.sn=0}else{const sh=ms.reduce((a,m)=>a+m.sharp,0)/Math.max(1,ms.length);q=care*.52+sh*18+(has(c,'trim')?15:0)+(has(c,'blow')?8:0)+7-(h.g>8?6:0)-(G.wx[0].k=='rain'?22:0);h.g=2.5}
 h.p=0;h.cutd=G.day;h.q=Math.round(cl(q,5,100));h.cuts++;h.tm=T;const exp=62*ZNP(l);h.s=cl(h.s+(h.q-exp)*.2+(h.s<60?1:0),0,100);const pay=winter?h.price*.75:h.price;money(l.big?'Contracts':winter?'Snow':'Mowing',pay,l);c.earn+=pay;c.done++;G.stat.cuts++;G.stat.earned+=pay;
 for(const p of ps){p.xp+=T/60}
 for(const k of['trim','blow'])if(has(c,k)){c.tg=c.tg||{};c.tg[k]=Math.max(0,(c.tg[k]??1)-T/960);if(!c.tg[k])feed((k=='trim'?'The trimmer':'The blower')+' is out of gas.','bad')}
 if(!winter)for(const m of ms){const life=MOW[m.t].life;m.sharp=Math.max(0,m.sharp-T/ps.length*Math.min(ps.length,1)/1100/Math.sqrt(life));m.oil=Math.max(0,m.oil-T/2600/life);m.cond=Math.max(0,m.cond-T/9000/life*(m.oil<.2?4:1));m.fuel=Math.max(0,(m.fuel??1)-T/TANK(m.t));if(C(Math.max(0,.4-m.cond)*.16+(m.oil<.05?.03:0))){m.broke=1;feed(MOW[m.t].n+' broke down with '+(c.id?c.n:'you')+'.','bad');}if(!m.fuel)feed(MOW[m.t].n+' is out of gas.','bad');if(!crewOK(c)){c.late.push(...c.stops.slice(c.i+1));c.stops=c.stops.slice(0,c.i+1)}}
 if(C(.0035+(100-care)*.00012)){const x=P([['A rock went through a window',RI(90,240)],['Hit a sprinkler head',RI(30,70)],['Ran over a flower bed',RI(40,110)]]);money('Damage',-x[1]);h.s-=9;feed(x[0]+' at '+addr(l)+': '+$(-x[1])+'.','bad',id)}
 if(h.s>76&&!winter&&C(.028)){const n=LOTS.filter(o=>o.road==l.road&&Math.abs(o.x-l.x)<90&&!o.big&&['none','rival'].includes(G.h[o.id].st)&&G.day-G.h[o.id].no>10);if(n.length){const o=P(n);mkLead(o.id);feed(h.n+' told '+G.h[o.id].n+' about you.','lead',o.id)}}}
const ZNP=l=>l.big?1.08:ZN[l.zone].pick;
export function endDay(){for(const w of walkers)if(w.n)feed((w.p.you?'You':w.p.n)+' knocked on '+w.n+' doors and '+w.got+' wanted a mow.','');
 const L=G.led,d=dow();for(const c of G.crews){if(c.st!='idle'){c.late.push(...c.stops.slice(c.i));for(const i of c.stops)G.h[i].p=0}const hrs=c.back?(c.back-T0)/60:0;c.hrs=hrs;if(c.done)c.avg.push(c.earn/Math.max(1,hrs)),c.avg=c.avg.slice(-6);for(const p of c.nw||[])if(!p.you&&d<6){const paid=c.done?Math.max(3,hrs):3,ot=Math.max(0,paid-9);money('Wages',-(paid+ot*.5)*p.wage*1.08);p.mood=cl(p.mood+(ot>.5?-1.5:.4)+(p.wage<12.5+p.spd*3.5+p.xp/60?-.7:.3),0,100)}}
 for(const p of G.people)if(p.role=='fly'&&!p.out&&d<6)money('Wages',-9*p.wage*1.08);
 for(const k in G.staff)if(G.staff[k]&&d<6)money('Office staff',-STAFF[k].c);
 money('Living costs',-(G.day<10?25:40));if(BASE[G.base].rent)money('Yard rent',-BASE[G.base].rent);const tr=G.crews.filter(c=>VEH[c.veh].truck).length;if(tr)money('Insurance',-tr*7);if(G.lic)money('Insurance',-6);if(G.loan)money('Loan interest',-G.loan*.0008);
 if(G.cash<0)money('Overdraft fees',-Math.max(4,-G.cash*.012));
 const op=Object.entries(L).filter(([k])=>!['Trucks and equipment','Loan'].includes(k)).reduce((a,[,v])=>a+v,0);G.qp+=op;if((G.day+1)%SL==0){if(G.qp>800){const t=(G.qp-800)*.2;money('Taxes',-t);feed('Season taxes: '+$(-t)+'.','bad')}G.qp=0}
 const s=season(),wx=G.wx[0];LOTS.forEach((l,i)=>{const h=G.h[i];if(h.st=='future')return;if(s==3){if(wx.k=='snow'&&!(h.cutd==G.day))h.sn+=wx.amt;if(h.sn>1.5&&h.st=='cust')h.s-=2.5;h.sn=Math.max(0,h.sn-.8);h.g+=(3-h.g)*.1}else{h.sn=0;h.g+=[.55,.46,.34][s]*(wx.k=='rain'?1.7:1)*(.85+hash(i,29)*.3)*(l.big?.8:1);if(h.st=='cust'){if(h.g>7.6)h.s-=2.5;if(h.g>9.5)h.s-=4}else if(h.g>(h.st=='rival'?6.6:8.4)&&C(.3)){h.g=2.8;h.cutd=G.day}}
  if(h.st=='cust'){h.s=cl(h.s,0,100);if(h.price>fair(l)*1.3)h.s-=.4;if(h.sign&&C(.012)){const n=LOTS.filter(o=>o.road==l.road&&o.c==l.c&&G.h[o.id].st=='none');if(n.length){const o=P(n);mkLead(o.id);feed(G.h[o.id].n+' saw your yard sign.','lead',o.id)}}
   if(h.con&&--h.con<=0){feed('Your contract at '+addr(l)+' ended. Bid again to keep it.','bad',i);drop(i);return}
   if(h.s<30&&C(.3)){feed(h.n+' at '+addr(l)+' fired you.','bad',i);drop(i);G.rep=Math.max(5,G.rep-1.5)}else if(h.s<52&&C(.02)){feed(h.n+' switched to Big Rick\'s Lawn.','bad',i);drop(i,'rival')}}
  if(h.st=='lead'&&G.day-h.lead>6){h.st=h.was=='rival'?'rival':'none';h.no=G.day}});
 const cs=custs();if(cs.length){const a=cs.reduce((x,l)=>x+G.h[l.id].s,0)/cs.length;G.rep=cl(G.rep+(a-G.rep)*.05,5,100)}
 for(const c of G.crews){c.late=[...new Set(c.late)].filter(i=>G.h[i].st=='cust');if(c.wrap&&c.done&&C(.16)){const n=LOTS.filter(o=>!o.big&&G.h[o.id].st=='none'&&c.stops.some(i=>LOTS[i].road==o.road&&Math.abs(LOTS[i].x-o.x)<120));if(n.length){const o=P(n);mkLead(o.id);feed(G.h[o.id].n+' saw your truck go by.','lead',o.id)}}}
 if(G.staff.mech)for(const m of G.mowers){if(m.sharp<.75)money('Repairs',-6),m.sharp=1;if(m.oil<.5)money('Repairs',-16),m.oil=1;if(m.broke||m.cond<.5)money('Repairs',-svc(m)*.7),m.broke=0,m.cond=.95}
 if(G.staff.sales)for(const l of leads()){const h=G.h[l.id],p=Math.round(fair(l)*G.level);if(quote(l.id,p)==2)win(l.id,h.counter)}
 for(const p of G.people)if(!p.you&&p.mood<38&&C(.12)){feed(p.n+' quit.','bad');G.people=G.people.filter(x=>x!==p)}
 G.hist.push({d:G.day,l:{...L},n:net()});if(G.hist.length>200)G.hist.shift();G.last={led:{...L},day:G.day,cuts:G.crews.reduce((a,c)=>a+c.done,0),crews:G.crews.map(c=>({n:c.n,done:c.done,earn:c.earn,hrs:c.hrs}))};G.led={};G.day++;G.min=T0;G.evening=180;G.phase='report';G.wx.shift();G.wx.push(mkWx(G.day+6));refreshPool();G.gas=cl((G.gas||1)+R(-.04,.04),.75,1.6);
 for(const c of G.crews)resetCrew(c);walkers=[];
 if(G.day%SL==0){const n=SEA[season()];feed(n+' is here.','');if(season()==0||season()==2){let k=0;LOTS.forEach((l,i)=>{if(G.h[i].st=='future'&&k<14){k++;G.h[i].st='none';G.h[i].g=5;G.h[i].built=G.day}});if(k)feed(k+' new homes were finished in Fox Run.','lead')}}
 bidsDay();events();unlock();G.worth.push(net());if(G.worth.length>600)G.worth.shift()}
/* contracts */
export const conArea=l=>l.area;
function bidsDay(){G.bids=G.bids.filter(b=>{if(--b.d>0)return true;const l=LOTS[b.id];if(!b.my){feed('Bidding closed at '+addr(l)+'.','');return false}const eff=b.my*(1-(G.rep-50)/500),r=Math.min(...b.riv);if(eff<=r){const h=G.h[b.id];h.st='cust';h.n=BIG[l.k].n;h.price=b.my;h.s=70;h.con=42;h.since=G.day;h.g=Math.max(5,h.g);place(b.id);feed('You won '+addr(l)+' at '+$(b.my)+' a visit!','good',b.id)}else{feed('You lost '+addr(l)+'. The winning bid was '+$(r)+'.','bad',b.id);G.h[b.id].no=G.day}return false});
 if(G.un.con&&season()<3&&G.bids.length<2&&C(.16)){const o=LOTS.filter(l=>l.big&&G.h[l.id].st=='big'&&!G.bids.some(b=>b.id==l.id)&&G.day-G.h[l.id].no>12&&(l.area<45000||custs().length>45));if(o.length){const l=P(o),f=fair(l);G.bids.push({id:l.id,d:4,my:0,riv:[f*R(.82,1.2),f*R(.88,1.25)]});feed(addr(l)+' is taking bids.','lead',l.id)}}}
/* equipment */
export const svc=m=>Math.round(25+MOW[m.t].c*.11*(m.broke?1.6:1));
export const mval=m=>MOW[m.t].c*(.25+.4*m.cond);
export function fixM(m,k,shop){const T={sharp:20,oil:30,svc:80}[k],c={sharp:4,oil:14,svc:svc(m)*.55}[k]*(shop?2.2:1);if(!shop&&G.evening<T||G.cash<c)return false;if(!shop)G.evening-=T;money('Repairs',-c);if(k=='sharp')m.sharp=1;else if(k=='oil')m.oil=1;else{m.cond=.97;m.broke=0}return true}
export const net=()=>G.cash-G.loan+G.mowers.reduce((a,m)=>a+mval(m),0)+G.crews.reduce((a,c)=>a+VEH[c.veh].c*.6+Object.keys(c.tools).filter(k=>c.tools[k]).reduce((x,k)=>x+TOOLS[k].c*.5,0),0)+custs().reduce((a,l)=>a+G.h[l.id].price*(G.h[l.id].con?4:12),0);
export const credit=()=>Math.max(0,Math.round((500+custs().length*160)/100)*100-G.loan);
/* the dispatcher: sweep the map and fill each crew-day evenly */
export function autoRoute(quiet){const cs=G.crews.filter(c=>G.people.some(p=>p.crew==c.id&&p.role=='crew')&&G.mowers.some(m=>m.crew==c.id)&&!(c.id==0&&G.role!='mow'));if(!cs.length)return;const bins=[];for(const c of cs){c.late=[];c.sched=[[],[],[],[],[],[]]}
 const all=custs().map(l=>l.id).sort((a,b)=>{const p=LOTS[a],q=LOTS[b],ca=Math.floor(p.c/2),cb=Math.floor(q.c/2);return ca-cb||(ca%2?q.road-p.road:p.road-q.road)||(p.road%2?q.x-p.x:p.x-q.x)});
 const cost=c=>all.reduce((a,i)=>a+estJob(c,i)+5,0)||1,rate=cs.map(c=>1/cost(c)),tot=rate.reduce((a,b)=>a+b,0);let k=0;cs.forEach((c,ci)=>{for(let d=0;d<6;d++)bins.push({c,d,q:rate[ci]/tot/6})});
 const m=all.map(i=>estJob(cs[0],i)+5),sum=m.reduce((a,b)=>a+b,0);let acc=0,lim=bins[0].q*sum;all.forEach((id,i)=>{while(acc+m[i]*.5>lim&&k<bins.length-1){k++;lim+=bins[k].q*sum}acc+=m[i];const b=bins[k];b.c.sched[b.d].push(id);G.h[id].crew=b.c.id;G.h[id].day=b.d});
 const t=dow();for(const c of cs){for(let d=0;d<6;d++)c.sched[d]=order(c,c.sched[d]);for(let d=0;d<6;d++)if(d!=t)for(const i of c.sched[d]){const wait=(d-t+7)%7;if(G.h[i].g+wait*.5>8.6&&c.late.length<4)c.late.push(i)}}}
/* unlocks and goals */
function unlock(){const n=custs().length,u=G.un;const on=(k,c,t,x)=>{if(!u[k]&&c){u[k]=1;G.ev.push({k:'tell',t,x})}};
 on('shop',G.stat.cuts>=2,'You can afford to get better','Open Equipment on the left. A trimmer makes customers happier, a bike gets you around faster, and a better mower saves time on every lawn.');
 on('crew',n>=13,'There is more grass than you can cut','You can hire people now, in Crew on the left. Put someone in your own truck, or buy another truck and start a second crew. Two people on one lawn is fast, because one mows while the other trims.');
 on('con',n>=26,'The big properties noticed you','Schools, churches, and shops take bids. You need a business license to bid, in Contracts on the left. Bid too high and you lose. Bid too low and you are stuck with it.');
 on('staff',n>=40,'This is a real company now','You can hire a mechanic, a dispatcher, and a sales rep, in Growth on the left. They take over the jobs you are tired of.')}
export const GOALS=[['Sign your first customer',()=>custs().length>=1],['Mow your first lawn',()=>G.stat.cuts>=1],['Get 5 customers',()=>custs().length>=5],['Buy a string trimmer',()=>G.crews.some(c=>c.tools.trim)],['Get 12 customers',()=>custs().length>=12],['Buy a truck',()=>G.crews.some(c=>VEH[c.veh].truck)],['Hire your first employee',()=>G.people.length>1],['Get 30 customers',()=>custs().length>=30],['Run two crews',()=>G.crews.filter(c=>c.id&&crewOK(c)).length>=1],['Win a contract',()=>custs().some(l=>l.big)],['Get 60 customers',()=>custs().length>=60],['Run a full day without mowing yourself',()=>G.role!='mow'&&G.crews.some(c=>c.id&&c.avg.length>0)],['Be worth $100,000',()=>net()>=1e5],['Get 120 customers',()=>custs().length>=120],['Mow half the town',()=>custs().length>=LOTS.filter(l=>!l.big&&G.h[l.id].st!='future').length/2],['Win the Country Club',()=>custs().some(l=>l.k=='G')],['Be worth $500,000',()=>net()>=5e5],['Be worth $1,000,000',()=>net()>=1e6]];
export function goal(){for(let i=0;i<GOALS.length;i++)if(!G.done[i]){if(GOALS[i][1]()){G.done[i]=1;feed('Goal done: '+GOALS[i][0]+'.','good')}else return{t:GOALS[i][0],i}}return null}
/* things that happen */
function events(){if(G.ev.length||G.day<5||!C(.13))return;const o=[],cs=custs(),emp=G.people.filter(p=>!p.you);
 if(emp.length){const p=P(emp);if(G.day-(p.asked||p.since)>18)o.push({k:'raise',id:p.id})}
 if(cs.length>8){o.push({k:'party',id:P(cs).id});o.push({k:'price',id:P(cs).id})}
 if(cs.length>14&&!G.war)o.push({k:'war'});if(G.day>10)o.push({k:'used',m:P(['self','w36','w36','s48']),q:R(.35,.6),c:R(.3,.8)});if(emp.length>1)o.push({k:'heat'});
 if(o.length){const e=P(o);if(e.k=='heat'&&season()!=1)return;G.ev.push(e)}}
export function evt(e){const h=e.id!==undefined&&G.h[e.id],l=e.id!==undefined&&LOTS[e.id],p=G.people.find(p=>p.id==e.id),no=()=>{};switch(e.k){
 case'tell':return{t:e.t,x:e.x,o:[['Got it','',no]]};
 case'raise':return p&&{t:p.n+' wants a raise',x:'They make $'+p.wage+' an hour and want $2 more. Speed '+Math.round(p.spd*100)+', care '+Math.round(p.care)+', shows up '+Math.round(p.rel*100)+'% of the time.',o:[['Give it to them','They will be a lot happier',()=>{p.wage+=2;p.mood=cl(p.mood+18,0,100);p.asked=G.day}],['Give them $1','They will live with it',()=>{p.wage+=1;p.mood+=3;p.asked=G.day}],['Say no','They might start looking for another job',()=>{p.mood-=16;p.asked=G.day}]]};
 case'party':return h&&h.st=='cust'&&{t:h.n+' is having a party',x:'They want '+addr(l)+' cut today, whatever day it is on. They will pay double.',o:[['We\'ll be there','Goes on your route today',()=>{h.g=Math.max(h.g,4);addToday(e.id);money('Mowing',h.price,l);h.s=cl(h.s+5,0,100)}],['Can\'t make it','They will be a little annoyed',()=>{h.s-=6}]]};
 case'price':return h&&h.st=='cust'&&{t:h.n+' found a cheaper quote',x:'Big Rick\'s offered to mow '+addr(l)+' for '+$(h.price*.85)+'. You charge '+$(h.price)+'. They are '+Math.round(h.s)+'% happy with you.',o:[['Match it','New price is '+$(h.price*.85),()=>{h.price=Math.round(h.price*.85);h.s+=6}],['Tell them why you are worth it','Works better the happier they are',()=>{if(C(cl(h.s/95,.1,.95))){feed(h.n+' is staying.','good',e.id)}else{feed(h.n+' switched to Big Rick\'s Lawn.','bad',e.id);drop(e.id,'rival')}}]]};
 case'war':return{t:'Big Rick\'s cut prices all over town',x:'He is running a spring special and going after your customers.',o:[['Drop everyone 8% for good','Nobody leaves',()=>{custs().forEach(l=>{if(!l.big)G.h[l.id].price=Math.round(G.h[l.id].price*.92)});G.war=1}],['Send everyone a thank-you gift','$6 a customer. Most people stay',()=>{money('Flyers and ads',-6*custs().length);custs().forEach(l=>G.h[l.id].s=cl(G.h[l.id].s+4,0,100));hit(.02)}],['Ignore him','Unhappy customers will probably leave',()=>hit(.09)]]};
 case'used':{const c=Math.round(MOW[e.m].c*e.q/10)*10;return{t:'Someone is selling a used mower',x:'It is a '+MOW[e.m].n+' for '+$(c)+'. New ones are '+$(MOW[e.m].c)+'. It looks '+(e.c>.6?'pretty clean':e.c>.42?'used but fine':'rough')+(MOW[e.m].tr?'. You need a truck to haul it.':'.'),o:[['Buy it','',()=>{money('Trucks and equipment',-c);G.mowers.push({id:G.uid++,t:e.m,sharp:R(.2,.7),oil:R(.1,.6),cond:e.c*R(.8,1.1),crew:-1});feed('Bought it. Put it on a truck in Equipment.','good')},c],['Pass','',no]]}}
 case'heat':return{t:'It\'s dangerously hot today',x:'Your crew is asking to start slow and take breaks.',o:[['Take it easy','They appreciate it. Buy everyone water, $8 each',()=>{const e=G.people.filter(p=>!p.you);money('Wages',-8*e.length);e.forEach(p=>p.mood=cl(p.mood+7,0,100))}],['Push through','They will remember this',()=>{G.people.forEach(p=>{if(!p.you)p.mood-=11})}]]}}return null}
function hit(k){G.war=1;for(const l of custs())if(!l.big&&C(k*(1.6-G.h[l.id].s/80))){feed(G.h[l.id].n+' switched to Big Rick\'s Lawn.','bad',l.id);drop(l.id,'rival')}}
