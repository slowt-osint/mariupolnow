{
'use strict';
/* Mariupol footage map: a read-only map of dated footage. Nothing here can change the data. */
const $=i=>document.getElementById(i), KX=75900, KY=111200; // metres per degree at this latitude
const h=(t,a={},...k)=>{const e=document.createElement(t);for(const[n,v]of Object.entries(a))n.startsWith('on')?e.addEventListener(n.slice(2),v):n==='class'?e.className=v:n in e&&n!=='list'?e[n]=v:e.setAttribute(n,v);e.append(...k.filter(x=>x!=null&&x!==false));return e};
const dist=(a,b)=>Math.hypot((a[0]-b[0])*KX,(a[1]-b[1])*KY);
const len=p=>{let s=0;for(let i=1;i<p.length;i++)s+=dist(p[i-1],p[i]);return s};
const r5=v=>Math.round(v*1e5)/1e5, fmt=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const CERT={ok:'Confirmed',high:'High certainty',medium:'Medium certainty',low:'Low certainty'}, STAT={damaged:'Damaged',destroyed:'Destroyed',removed:'Removed',new:'New building'};
const TURN={forward:0,right:90,back:180,left:270};
let names=[],edges=[],posts=[],bld=[],marks=new Map(),bIx=new Map(),map,ready=false;
let lang=store.get('lang','all'),mode='posts',filter='all',sel=null,bSel=null,video=null,now=0;

// the damaged and destroyed buildings part: set to true to bring it back (build.py then adds its data again)
const BUILDINGS=false;

/* ---------- loading ---------- */
const files={base:264,names:175,labels:100,streets:2000,buildings:5133,posts:60,markers:4,landmarks:348};if(!BUILDINGS)delete files.markers;let got=0;const total=Object.values(files).reduce((a,b)=>a+b)*1000;
async function load(f){const r=await fetch('data/'+f+'.json');if(!r.ok)throw Error(f);const rd=r.body.getReader(),parts=[];for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;$('wait').querySelector('s').style.width=Math.min(100,got/total*100)+'%'}return JSON.parse(await new Blob(parts).text())}
const undelta=f=>{const o=[];let x=0,y=0;for(let i=0;i<f.length;i+=2){x+=f[i];y+=f[i+1];o.push([r5(37+x/1e5),r5(47+y/1e5)])}return o};
const abs=f=>{const o=[];for(let i=0;i<f.length;i+=2)o.push([37+f[i]/1e5,47+f[i+1]/1e5]);return o};
const FC=f=>({type:'FeatureCollection',features:f}), F=(type,coordinates,properties={},id)=>({type:'Feature',id,properties,geometry:{type,coordinates}});

/* ---------- street names ---------- */
const nameOf=(i,l=lang)=>{const n=names[i];if(!n)return'';return l==='uk'?n[0]||n[1]:l==='ru'?n[1]||n[0]:l==='en'?n[2]||n[0]||n[1]:[n[0],n[1],n[2]].filter(Boolean).join(' · ')};
const shortName=i=>nameOf(i,lang==='all'?'en':lang);

/* ---------- the nearest street to a point ---------- */
const grid=new Map(),G=200/1e5,cell=(x,y)=>Math.floor((x-37)/G)+','+Math.floor((y-47)/G);
function buildGrid(){edges.forEach((e,i)=>{if(e.c>12)return;const p=e.p,seen=new Set;for(let k=1;k<p.length;k++){const n=Math.max(1,Math.ceil(dist(p[k-1],p[k])/120));for(let j=0;j<=n;j++)seen.add(cell(p[k-1][0]+(p[k][0]-p[k-1][0])*j/n,p[k-1][1]+(p[k][1]-p[k-1][1])*j/n))}
  for(const c of seen)(grid.get(c)||grid.set(c,[]).get(c)).push(i)})}
function snap(pt,named){let best=null;const gx=Math.floor((pt[0]-37)/G),gy=Math.floor((pt[1]-47)/G);
  for(let x=gx-1;x<=gx+1;x++)for(let y=gy-1;y<=gy+1;y++)for(const i of grid.get(x+','+y)||[]){const e=edges[i],p=e.p;if(named&&e.n<0)continue;for(let k=1;k<p.length;k++){const a=p[k-1],b=p[k],dx=(b[0]-a[0])*KX,dy=(b[1]-a[1])*KY,L=dx*dx+dy*dy;const u=L?Math.max(0,Math.min(1,((pt[0]-a[0])*KX*dx+(pt[1]-a[1])*KY*dy)/L)):0,q=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],d=dist(q,pt)+(e.c>=6&&!named?4:0);if(!best||d<best.d)best={d,i,k,q}}}
  return best}

/* ---------- buildings, house numbers and streets, cut into map tiles on request ---------- */
// The map asks for the tiles it shows and drops old ones, so it never holds the whole city. Each tile is written here as a small vector tile (MVT).
const TZ=15,EXT=8192,PAD=256,tileB=new Map,tileS=new Map;
const wx=x=>(x+180)/360,wy=y=>.5-Math.log(Math.tan(Math.PI/4+y*Math.PI/360))/(2*Math.PI);
function cover(m,i,x0,y0,x1,y1){const n=2**TZ,e=PAD/EXT;for(let x=Math.floor(x0*n-e);x<=Math.floor(x1*n+e);x++)for(let y=Math.floor(y0*n-e);y<=Math.floor(y1*n+e);y++){const k=x*65536+y,l=m.get(k);if(!l)m.set(k,[i]);else if(l[l.length-1]!==i)l.push(i)}}
function buildTiles(){bld.forEach((b,i)=>{let x0=9,y0=9,x1=0,y1=0;for(const p of b.r){const x=wx(p[0]),y=wy(p[1]);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}cover(tileB,i,x0,y0,x1,y1)});
  edges.forEach((e,i)=>{for(let k=1;k<e.p.length;k++){const a=e.p[k-1],b=e.p[k],ax=wx(a[0]),bx=wx(b[0]),ay=wy(a[1]),by=wy(b[1]);cover(tileS,i,Math.min(ax,bx),Math.min(ay,by),Math.max(ax,bx),Math.max(ay,by))}})}
const inTile=(m,z,x,y)=>{if(z>=TZ)return m.get(x*65536+y)||[];const n=2**(TZ-z),s=new Set;for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(const k of m.get((x*n+i)*65536+y*n+j)||[])s.add(k);return s};
class Pbf{constructor(){this.b=new Uint8Array(1024);this.n=0}
  room(k){if(this.n+k>this.b.length){const o=this.b;this.b=new Uint8Array(Math.max(o.length*2,this.n+k));this.b.set(o)}}
  v(x){this.room(5);while(x>127){this.b[this.n++]=x&127|128;x>>>=7}this.b[this.n++]=x;return this}
  bytes(tag,u){this.v(tag<<3|2).v(u.length);this.room(u.length);this.b.set(u,this.n);this.n+=u.length;return this}
  num(tag,x){return this.v(tag<<3).v(x)}
  get out(){return this.b.subarray(0,this.n)}}
const pack=l=>{const p=new Pbf;for(const x of l)p.v(x);return p.out},zig=x=>x<0?-x*2-1:x*2,utf=new TextEncoder;
/* parts: lists of [x,y] in tile units */
function geo(parts,type){const o=[];let cx=0,cy=0;for(const p of parts){const n=type===3?p.length-1:p.length;o.push(1<<3|1,zig(p[0][0]-cx),zig(p[0][1]-cy));[cx,cy]=p[0];if(n>1){o.push(n-1<<3|2);for(let i=1;i<n;i++){o.push(zig(p[i][0]-cx),zig(p[i][1]-cy));[cx,cy]=p[i]}}if(type===3)o.push(15)}return pack(o)}
const LO=-PAD,HI=EXT+PAD;
function cutLine(l){const o=[];let c=null;for(let i=1;i<l.length;i++){const[ax,ay]=l[i-1],[bx,by]=l[i],dx=bx-ax,dy=by-ay;let t0=0,t1=1;for(const[p,q]of[[-dx,ax-LO],[dx,HI-ax],[-dy,ay-LO],[dy,HI-ay]]){if(!p){if(q<0)t0=2}else{const t=q/p;if(p<0)t0=Math.max(t0,t);else t1=Math.min(t1,t)}}
    if(t0>t1){c=null;continue}const a=[ax+dx*t0,ay+dy*t0],b=[ax+dx*t1,ay+dy*t1];if(!c||t0>0)o.push(c=[a]);c.push(b);if(t1<1)c=null}return o}
function cutRing(r){for(const[k,lim,s]of[[0,LO,1],[0,HI,-1],[1,LO,1],[1,HI,-1]]){if(r.every(p=>(p[k]-lim)*s>=0))continue;const o=[];for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i],ia=(a[k]-lim)*s>=0,ib=(b[k]-lim)*s>=0;if(ia!==ib){const t=(lim-a[k])/(b[k]-a[k]);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}if(ib)o.push(b)}if(o.length<3)return null;o.push(o[0]);r=o}return r}
const whole=l=>{const o=[];for(const p of l){const q=[Math.round(p[0]),Math.round(p[1])],z=o[o.length-1];if(!z||z[0]!==q[0]||z[1]!==q[1])o.push(q)}return o};
function cityTile(z,x,y){const n=2**z,at=p=>[(wx(p[0])*n-x)*EXT,(wy(p[1])*n-y)*EXT],tile=new Pbf;
  const layer=(name,type,key,items)=>{const L=new Pbf,vals=new Map,fs=new Pbf;for(const[id,val,parts]of items){const f=new Pbf;f.num(1,id);if(key){if(!vals.has(val))vals.set(val,vals.size);f.bytes(2,pack([0,vals.get(val)]))}f.num(3,type).bytes(4,geo(parts,type));fs.bytes(2,f.out)}if(!fs.n)return;
    L.num(15,2).bytes(1,utf.encode(name));L.room(fs.n);L.b.set(fs.out,L.n);L.n+=fs.n;if(key)L.bytes(3,utf.encode(key));for(const v of vals.keys()){const q=new Pbf;typeof v==='number'?q.num(5,v):q.bytes(1,utf.encode(v));L.bytes(4,q.out)}L.num(5,EXT);tile.bytes(3,L.out)};
  const S=[];for(const i of inTile(tileS,z,x,y)){const e=edges[i];if(z<14&&e.c>5&&e.c<13)continue;const l=cutLine(e.p.map(at)).map(whole).filter(q=>q.length>1);if(l.length)S.push([i,e.c,l])}layer('streets',2,'c',S);
  if(z>=13){const B=[],N=[];for(const i of inTile(tileB,z,x,y)){const b=bld[i],r0=b.r.map(at),r=cutRing(r0),q=r&&whole(r);if(q&&q.length>3)B.push([i,0,[q]]);if(b.h&&z===TZ){const m=whole([mid(r0)]);if(m[0][0]>=0&&m[0][0]<EXT&&m[0][1]>=0&&m[0][1]<EXT)N.push([i,b.h,[m]])}}layer('bld',3,'',B);layer('hn',1,'h',N)}
  return tile.b.slice(0,tile.n).buffer}


/* ---------- where the camera is at second t ---------- */
const posAt=(v,t)=>{const s=v.stops;if(v.kind!=='route'||s.length<2)return{p:v.kind==='route'?s[0].slice(1,3):v.at,b:v.heading??null};let i=0;while(i<s.length-2&&t>=s[i+1][0])i++;const f=Math.max(0,Math.min(1,(t-s[i][0])/((s[i+1][0]-s[i][0])||1))),l=v.legs[i]||[s[i].slice(1,3),s[i+1].slice(1,3)];let D=len(l)*f;
  for(let k=1;k<l.length;k++){const d=dist(l[k-1],l[k]);if(D<=d||k===l.length-1){const u=d?Math.min(1,D/d):0,a=l[k-1],b=l[k];return{p:[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],b:(Math.atan2((b[0]-a[0])*KX,(b[1]-a[1])*KY)*180/Math.PI+TURN[v.look]+360)%360}}D-=d}return{p:l[0],b:null}};
const cone=(p,b)=>{const c=[p];for(let a=-30;a<=30;a+=5){const r=(b+a)*Math.PI/180;c.push([p[0]+Math.sin(r)*75/KX,p[1]+Math.cos(r)*75/KY])}c.push(p);return[c]};

/* ---------- map ---------- */
const dark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme:dark)').matches};
// the light blue of Street View on Google Maps, always with a white border
const BLUE={move:'#45bdea',still:'#1577b8',photo:'#45bdea',edge:'#0f7fae'};
// the camera direction is one tint lighter than its marker
const TINT={move:'#93daf6',still:'#62a9dc',photo:'#93daf6'};
const pal=()=>dark()?{land:'#152832',sea:'#0b3a4d',green:'#1c3a33',ind:'#1b2d38',b:'#3a505c',bl:'#4d6673',road:'#2b4350',big:'#4a6472',rail:'#5a6f7a',txt:'#dfeaee',halo:'#10212b',c:{high:'#4cc78c',medium:'#f0b03f',low:'#ff8088'},rem:'#c4cad3'}:{land:'#edf0ee',sea:'#a9cddc',green:'#d3e3cd',ind:'#e2e2df',b:'#c9ced0',bl:'#adb5b9',road:'#ffffff',big:'#fbe3a6',rail:'#98a4a9',txt:'#1b3a48',halo:'#ffffff',c:{high:'#13774b',medium:'#c17c00',low:'#c02b3c'},rem:'#4a4f57'};
const certCol=c=>['match',['get','cert'],'ok',BLUE.move,'high',c.c.high,'medium',c.c.medium,c.c.low], statCol=c=>['match',['get','s'],'damaged','#e8971e','destroyed','#c9283a','new','#1f78d1',c.rem];
// what kind of footage a post holds; a post with several files counts as the first of these that it has
const DOT='M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18Z';
const TYPE={move:'Video, driving or walking',still:'Video, standing in one place',photo:'Photo'}, SHAPE={look:'M12 21 3 6A17.5 17.5 0 0 1 21 6Z',move:DOT,still:DOT,photo:DOT+'M12 8.4a3.6 3.6 0 1 0 0 7.2a3.6 3.6 0 1 0 0-7.2Z'};
const isVid=m=>!!(m.dur||m.video||m.big), lenOf=m=>m.dur||m.len||0;
const typeOf=m=>isVid(m)?m.move?'move':'still':'photo', kindOf=p=>Object.keys(TYPE).find(t=>p.media.some(m=>typeOf(m)===t));
const icon=(t,cert)=>{const S=64,x=Object.assign(document.createElement('canvas'),{width:S,height:S}).getContext('2d'),c=pal(),p=new Path2D(SHAPE[t]),disc=new Path2D(DOT);x.scale(S/24,S/24);
  x.strokeStyle='rgba(16,48,63,.45)';x.lineWidth=5.6;x.stroke(disc);x.strokeStyle='#fff';x.lineWidth=4.4;x.stroke(disc);x.fillStyle='#fff';x.fill(disc);
  if(cert==='ok'){x.fillStyle=BLUE[t];x.fill(p,'evenodd')}else{x.strokeStyle=c.c[cert];x.lineWidth=2.5;x.stroke(disc)}return x.getImageData(0,0,S,S)};
// the camera direction: a fan from the marker towards what the camera sees
const fan=t=>{const S=96,x=Object.assign(document.createElement('canvas'),{width:S,height:S}).getContext('2d');x.lineJoin='round';x.beginPath();x.moveTo(48,48);x.arc(48,48,42,-Math.PI*2/3,-Math.PI/3);x.closePath();x.strokeStyle='rgba(16,48,63,.55)';x.lineWidth=10;x.stroke();x.strokeStyle='#fff';x.lineWidth=6;x.stroke();x.fillStyle=TINT[t];x.fill();return x.getImageData(0,0,S,S)};
const sign=t=>{const N='http://www.w3.org/2000/svg',s=document.createElementNS(N,'svg'),add=(d,c)=>{const p=document.createElementNS(N,'path');p.setAttribute('d',d);p.setAttribute('fill-rule','evenodd');if(c)p.setAttribute('class',c);s.append(p)};s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class','sign '+t);s.setAttribute('aria-hidden','true');if(t!=='look')add(DOT,'rim');add(SHAPE[t]);return s};
const label=()=>lang==='all'?['get','all']:['get',lang];
function style(){const c=pal(),src=d=>({type:'geojson',data:d||FC([])}),W=(a,b)=>['interpolate',['exponential',1.6],['zoom'],11,a,18,b],any=['match',['get','c'],[0,1],3,[2,3],2,[4,5],1.2,.5];
  return{version:8,sources:{base:src(D.base),city:{type:'vector',tiles:['city://{z}/{x}/{y}'],minzoom:10,maxzoom:TZ,bounds:[37.2,46.9,37.95,47.35]},labels:{...src(D.labels),maxzoom:13,tolerance:.1},land:src(D.land),hi:src(),marks:src(),dots:src(),all:src(),lines:src(),route:src(),cone:src(),draft:src()},layers:[
  {id:'bg',type:'background',paint:{'background-color':c.land}},
  {id:'ind',type:'fill',source:'base',filter:['==',['get','k'],'industrial'],paint:{'fill-color':c.ind}},
  {id:'green',type:'fill',source:'base',filter:['==',['get','k'],'green'],paint:{'fill-color':c.green}},
  {id:'sea',type:'fill',source:'base',filter:['==',['get','k'],'water'],paint:{'fill-color':c.sea}},
  {id:'stream',type:'line',source:'base',filter:['==',['get','k'],'stream'],paint:{'line-color':c.sea,'line-width':1.5}},
  {id:'path',type:'line',source:'city','source-layer':'streets',minzoom:15.5,filter:['in',['get','c'],['literal',[7,8,9,10,11,12]]],paint:{'line-color':c.rail,'line-width':1,'line-dasharray':[3,2],'line-opacity':.6}},
  {id:'rail',type:'line',source:'city','source-layer':'streets',filter:['>=',['get','c'],13],paint:{'line-color':c.rail,'line-width':1.2}},
  {id:'svc',type:'line',source:'city','source-layer':'streets',minzoom:14.5,filter:['==',['get','c'],6],paint:{'line-color':c.road,'line-width':W(.5,8)}},
  {id:'road',type:'line',source:'city','source-layer':'streets',filter:['in',['get','c'],['literal',[4,5]]],layout:{'line-cap':'round'},paint:{'line-color':c.road,'line-width':W(.7,16)}},
  {id:'big',type:'line',source:'city','source-layer':'streets',filter:['<=',['get','c'],3],layout:{'line-cap':'round'},paint:{'line-color':c.big,'line-width':W(1.8,26)}},
  {id:'hi',type:'line',source:'hi',layout:{'line-cap':'round'},paint:{'line-color':'#ffd23f','line-width':W(5,30),'line-opacity':.65}},
  {id:'bld',type:'fill',source:'city','source-layer':'bld',minzoom:13,paint:{'fill-color':c.b,'fill-outline-color':c.bl}},
  {id:'mark',type:'fill',source:'marks',filter:['==',['get','sel'],0],paint:{'fill-color':['case',['==',['get','s'],'removed'],c.land,statCol(c)],'fill-opacity':.85}},
  {id:'markl',type:'line',source:'marks',filter:['all',['==',['get','sel'],0],['!=',['get','s'],'removed']],paint:{'line-color':statCol(c),'line-width':1.5}},
  {id:'markd',type:'line',source:'marks',filter:['==',['get','s'],'removed'],paint:{'line-color':c.rem,'line-width':2,'line-dasharray':[2,1.5]}},
  {id:'marks',type:'line',source:'marks',filter:['==',['get','sel'],1],paint:{'line-color':'#ffd23f','line-width':4}},
  {id:'linesc',type:'line',source:'lines',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#fff','line-width':['interpolate',['linear'],['zoom'],11,3.5,16,8]}},
  {id:'lines',type:'line',source:'lines',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':certCol(c),'line-width':['interpolate',['linear'],['zoom'],11,2,16,5]}},
  {id:'cone',type:'fill',source:'cone',paint:{'fill-color':['get','c'],'fill-opacity':.6}},
  {id:'conel',type:'line',source:'cone',layout:{'line-join':'round'},paint:{'line-color':BLUE.edge,'line-width':1.5}},
  {id:'routec',type:'line',source:'route',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#fff','line-width':10}},
  {id:'route',type:'line',source:'route',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':BLUE.move,'line-width':6}},
  {id:'arrow',type:'symbol',source:'route',layout:{'symbol-placement':'line','symbol-spacing':70,'text-field':'>','text-size':16,'text-keep-upright':false,'text-allow-overlap':true},paint:{'text-color':'#fff','text-halo-color':BLUE.edge,'text-halo-width':2}},
  {id:'names',type:'symbol',source:'labels',minzoom:13,filter:['any',['<=',['get','r'],3],['>=',['zoom'],15]],layout:{'symbol-placement':'line','symbol-sort-key':['get','r'],'text-field':label(),'text-size':['interpolate',['linear'],['zoom'],13,11,18,15],'symbol-spacing':360,'text-padding':6,'text-max-angle':35},paint:{'text-color':c.txt,'text-halo-color':c.halo,'text-halo-width':2}},
  {id:'land',type:'symbol',source:'land',minzoom:15.2,layout:{'text-field':['get','n'],'text-size':12,'text-max-width':9},paint:{'text-color':c.txt,'text-opacity':.75,'text-halo-color':c.halo,'text-halo-width':1.5}},
  {id:'hn',type:'symbol',source:'city','source-layer':'hn',minzoom:16.3,layout:{'text-field':['get','h'],'text-size':['interpolate',['linear'],['zoom'],16.3,10,19,14],'text-padding':1},paint:{'text-color':c.txt,'text-halo-color':c.halo,'text-halo-width':1.4}},
  {id:'dots',type:'symbol',source:'dots',minzoom:15.5,layout:{'text-field':['format',...[0,1,2,3].flatMap(i=>[['case',['has','m'+i],'\u25cf',''],{'text-color':['match',['coalesce',['get','m'+i],''],'damaged','#e8971e','destroyed','#c9283a','new','#1f78d1',c.rem]}])],'text-size':20,'text-allow-overlap':true},paint:{'text-halo-color':c.halo,'text-halo-width':2.5}},
  {id:'look',type:'symbol',source:'all',filter:['has','b'],layout:{'icon-image':['concat','look-',['get','t']],'icon-size':['interpolate',['linear'],['zoom'],11,.24,16,.44],'icon-rotate':['get','b'],'icon-rotation-alignment':'map','icon-allow-overlap':true,'icon-ignore-placement':true}},
  {id:'all',type:'symbol',source:'all',layout:{'icon-image':['get','icon'],'icon-size':['interpolate',['linear'],['zoom'],11,.18,16,.28],'icon-allow-overlap':true,'icon-ignore-placement':true}}
  ]}}
let D={},pins=[],nowPin=null;

/* ---------- satellite images ---------- */
// set this to false to take the satellite views off the site
const SATELLITE=true;
const ESRI='Esri, Maxar, Earthstar Geographics, and the GIS User Community', BASES={map:{t:'Map'},s2021:{t:'Satellite 2021',s:'before the invasion',rel:48232,max:17},s2022:{t:'Satellite 2022',s:'29 March or 31 July',rel:57965,max:18}};
let base='map',satDates=null;
// the image dates differ from place to place: this finds the one in the middle of the map
const inside=(p,rs)=>{let c=false;for(const r of rs)for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
// the image date and the credit stand in the top bar, or on the map where the bar has no room
function satLabel(){const box=$('sat');box.hidden=base==='map';if(box.hidden)return;const c=map.getCenter(),d=satDates?.[base.slice(1)].filter(([,r])=>inside([c.lng,c.lat],r)).map(x=>x[0]).sort().pop();
  box.replaceChildren(h('b',{},d?'Image taken '+new Date(Date.UTC(d/1e4|0,(d/100|0)%100-1,d%100)).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}):BASES[base].t),h('small',{},'Source: '+ESRI))}
function satStyle(){if(base!=='map'&&!map.getSource('at-'+base))map.addSource('at-'+base,{type:'raster',tileSize:256,maxzoom:BASES[base].max,bounds:[37.3,46.98,37.85,47.25],tiles:[`https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/${BASES[base].rel}/{z}/{y}/{x}`]});
  for(const b of['s2021','s2022']){if(b===base&&!map.getLayer('at-'+b))map.addLayer({id:'at-'+b,type:'raster',source:'at-'+b},'hi');if(map.getLayer('at-'+b))map.setLayoutProperty('at-'+b,'visibility',b===base?'visible':'none')}
  const on=base!=='map',c=pal();for(const l of['ind','green','sea','stream','path','rail','svc','road','big'])map.setLayoutProperty(l,'visibility',on?'none':'visible');map.setPaintProperty('bld','fill-opacity',on?0:1);
  for(const l of['names','land','hn']){map.setPaintProperty(l,'text-color',on?'#fff':c.txt);map.setPaintProperty(l,'text-halo-color',on?'#10212b':c.halo)}map.setPaintProperty('land','text-opacity',on?1:.75)}
async function setBase(b){base=b;satStyle();satLabel();if(b!=='map'&&!satDates){try{satDates=await(await fetch('satdates.json')).json()}catch{}satLabel()}}
const baseSwitch={onAdd(){const menu=h('div',{class:'bases',role:'group','aria-label':'Background map',hidden:true}),show=o=>{menu.hidden=!o;b.setAttribute('aria-expanded',o)},b=h('button',{type:'button',title:'Background map','aria-label':'Background map','aria-expanded':'false',onclick:()=>show(menu.hidden)});
    b.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2.5 8.5 12 14l9.5-5.5Z"/><path d="m3.5 13 8.5 5 8.5-5"/></svg>';
    for(const[k,v]of Object.entries(BASES)){const o=h('button',{type:'button','aria-pressed':String(k===base),onclick(){menu.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===o));setBase(k);show(false)}},h('b',{},v.t),v.s?h('small',{},v.s):'');menu.append(o)}
    map.on('click',()=>show(false));this.el=h('div',{class:'maplibregl-ctrl maplibregl-ctrl-group layers'},b,menu);this.el.addEventListener('keydown',e=>{if(e.key==='Escape'){show(false);b.focus()}});return this.el},onRemove(){this.el.remove()}};

const mid=r=>{let a=1/0,b=1/0,c=-1/0,d=-1/0;for(const p of r){a=Math.min(a,p[0]);c=Math.max(c,p[0]);b=Math.min(b,p[1]);d=Math.max(d,p[1])}return[(a+c)/2,(b+d)/2]};
const addr=b=>b?.h?`${typeof b.st==='number'?shortName(b.st):b.st||''} ${b.h}`.trim():'';
const ring=id=>{const x=bld[bIx.get(id)];return x?x.r:[]};
const set=(s,f)=>map.getSource(s)?.setData(FC(f));
const last=l=>l[l.length-1].s, shown=p=>filter==='all'||p.ok, certOf=p=>p.ok?'ok':p.cert;
function draw(){if(!ready)return;const others=posts.filter(p=>shown(p)&&p!==sel);
  set('all',others.map(p=>{const b=posAt(p,0).b;return F('Point',p.at,{id:p.id,icon:kindOf(p)+'-'+certOf(p),t:kindOf(p),...b==null?{}:{b}})}));
  set('lines',others.filter(p=>p.legs.length).map(p=>F('LineString',p.legs.flat(),{id:p.id,cert:certOf(p)})));
  set('marks',[...marks].map(([id,l])=>F('Polygon',[ring(id)],{id,s:last(l),sel:0})).concat(mode==='bld'&&bSel&&bIx.has(bSel)?[F('Polygon',[ring(bSel)],{id:bSel,s:'none',sel:1})]:[]));
  set('dots',[...marks].flatMap(([id,l])=>{if(l.length<2)return[];const o={};l.slice(-4).forEach((x,i)=>o['m'+i]=x.s);return[F('Point',mid(ring(id)),o)]}));
  pins.forEach(m=>m.remove());pins=[];nowPin=null;
  if(mode!=='posts'||!sel){set('route',[]);set('cone',[]);return}
  const p=sel;set('route',p.legs.map(l=>F('LineString',l)));
  if(p.kind==='route'){p.stops.forEach((s,i)=>pin(String(i+1),s.slice(1,3)));if(p.stops.length>1&&lenOf(p.media[0]))nowPin=pin('',p.stops[0].slice(1,3),'now')}else pin('',p.at);
  tick()}
function pin(t,at,c=''){const m=new maplibregl.Marker({element:h('div',{class:'pin '+c},t)}).setLngLat(at).addTo(map);pins.push(m);return m}
function tick(){if(!sel||!ready||mode!=='posts')return;const q=posAt(sel,now);nowPin?.setLngLat(q.p);set('cone',q.b==null?[]:[F('Polygon',cone(q.p,q.b),{c:TINT[kindOf(sel)]})])}
// while a video plays the map moves along with the camera and keeps its zoom; dragging the map lets go of it until the next play
let follow=true,hands=0;   // hands: until when the visitor is busy with the map
function track(playing){if(!nowPin||!follow||!ready||map.isMoving()||performance.now()<hands)return;const p=posAt(sel,now).p;if(!playing)return void map.easeTo({center:p,duration:250});
  const c=map.getCenter(),a=map.project(c),b=map.project(p);if(Math.hypot(a.x-b.x,a.y-b.y)>.3)map.jumpTo({center:[c.lng+(p[0]-c.lng)*.12,c.lat+(p[1]-c.lat)*.12]})}
const fit=(pts,z=17,padding=70)=>{const b=new maplibregl.LngLatBounds();pts.forEach(p=>b.extend(p));map.fitBounds(b,{padding,maxZoom:z,duration:matchMedia('(prefers-reduced-motion:reduce)').matches?0:700})};

/* ---------- 3D models of buildings ---------- */
// a small 3D button on the building, beside the house number once that shows; the model loads only when someone opens it
const MODELS=['73','92','96'].map(n=>({st:'Kyivska',h:n,t:`Kyivska ${n} in 3D`,s:'Reconstructed from footage. Parts that were not filmed are assumed.',src:`3d/kyivska-${n}/index.html`}));
MODELS.push({at:[37.69275,47.11882],t:'Zhukova 50 to 62a in 3D',s:'The yard, reconstructed from footage. Parts that were not filmed are assumed.',src:'3d/zhukova-50-52/index.html'});   // a yard between several buildings
function model(m,from){document.querySelectorAll('video').forEach(v=>v.pause());spotPop?.remove();const f=h('iframe',{src:m.src,title:m.t}),d=h('dialog',{class:'model','aria-label':m.t},h('div',{class:'top'},h('div',{},h('b',{},m.t),h('small',{},m.s)),h('button',{type:'button',onclick:()=>d.close()},'Close')),f);
  f.addEventListener('load',()=>f.contentWindow?.addEventListener('keydown',e=>{if(e.key==='Escape')d.close()}));d.addEventListener('close',()=>{d.remove();from.focus()});document.body.append(d);d.showModal()}
function modelButtons(){const L=[];for(const m of MODELS){const b=!m.at&&bld.find(b=>b.h===m.h&&names[b.st]?.[2]?.startsWith(m.st));if(!m.at&&!b)continue;
  const x={m,at:m.at||mid(b.r),all:[]};x.e=h('button',{type:'button',class:'m3d',onclick(v){v.stopPropagation();x.all.length>1?fit(x.all.map(y=>y.at),17,innerWidth<821?{top:150,bottom:70,left:50,right:60}:70):model(m,x.e)}},'3D');x.k=new maplibregl.Marker({element:x.e,anchor:'left'}).setLngLat(x.at).addTo(map);L.push(x);
  // a 3D page opened by its own link leads back here, to its building
  if(location.hash==='#'+m.src.split('/')[1])map.jumpTo({center:x.at,zoom:17})}
  // visible at every zoom; buttons that would overlap become one with their number, which zooms in on them
  const place=()=>{const z=map.getZoom(),px=512*2**z/360/KX,heads=[];for(const x of L){const g=heads.find(y=>dist(y.at,x.at)*px<48);x.all=[];if(g)g.all.push(x);else{x.all.push(x);heads.push(x)}}
    for(const x of L){const n=x.all.length,t=n>1?`Zoom in on ${n} buildings in 3D`:`Open ${x.m.t}`;x.e.hidden=!n;if(!n)continue;x.e.textContent=n>1?`3D ×${n}`:'3D';x.e.title=n>1?t:x.m.t;x.e.setAttribute('aria-label',t);
      x.k.setLngLat([0,1].map(i=>x.all.reduce((s,y)=>s+y.at[i],0)/n)).setOffset([z>=16.3&&!x.m.at?13:n>1?-23:-14,0])}};
  place();map.on('zoom',place)}

/* ---------- clicks on the map ---------- */
const bldAt=pt=>{const f=map.queryRenderedFeatures(pt,{layers:['mark','bld']}),m=f.find(x=>x.layer.id==='mark'),b=f.find(x=>x.layer.id==='bld');return m?m.properties.id:b?bld[b.id].id:null};
function click(e){const at=[e.lngLat.lng,e.lngLat.lat];
  if(mode==='bld'){bSel=bldAt(e.point);draw();blds();return}
  const f=map.queryRenderedFeatures([[e.point.x-6,e.point.y-6],[e.point.x+6,e.point.y+6]],{layers:['all','lines']})[0];if(f)return open(posts.find(p=>p.id===f.properties.id));
  if(marks.has(bldAt(e.point)))return spot(at);
  const s=snap(at,true);if(s&&s.d<18){const n=names[edges[s.i].n],dl=h('dl');[['Ukrainian',n[0]],['Russian',n[1]],['English',n[2]],['Older name',n[3]],['Also',n[4].join(', ')]].forEach(([a,b])=>b&&dl.append(h('dt',{},a),h('dd',{},b)));pop(at,'320px').setDOMContent(dl);light(edges[s.i].n)}else unlight()}
let spotPop=null;
const pop=(at,maxWidth='300px')=>{spotPop?.remove();return spotPop=new maplibregl.Popup({maxWidth}).setLngLat(at).addTo(map)};
/* right-click or long press: open the exact point elsewhere */
function spot(at){const la=at[1].toFixed(6),lo=at[0].toFixed(6),q=la+','+lo,s=snap(at,true),a=(t,u)=>h('a',{href:u,target:'_blank',rel:'noopener'},t),id=bldAt(map.project(at)),i=bld[bIx.get(id)];
  const code=h('code',{},la+', '+lo),c=h('button',{onclick:async()=>{try{await navigator.clipboard.writeText(la+', '+lo);c.textContent='Copied'}catch{getSelection().selectAllChildren(code)}}},'Copy');
  pop(at).setDOMContent(h('div',{class:'spot'},s&&s.d<60?h('b',{},shortName(edges[s.i].n)):'',i?h('div',{class:'bm'},h('b',{},[i.n||(addr(i)?'':'Building'),addr(i)].filter(Boolean).join(' · ')),...(marks.get(id)||[]).map(markLine)):'',h('div',{class:'co'},code,c),
    a('Google Maps',`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`),
    a('Google Maps satellite',`https://www.google.com/maps/@?api=1&map_action=map&center=${encodeURIComponent(q)}&zoom=19&basemap=satellite`),
    a('Google Street View',`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${encodeURIComponent(q)}`),
    a('Google Earth',`https://earth.google.com/web/search/${q}/@${q},50a,600d,35y,0h,0t,0r`)))}
const light=(i,only)=>set('hi',i<0?[]:D.labels.features.filter(f=>f.properties.i===i&&(!only||inBox(f.geometry.coordinates[0],only))));
const inBox=(p,b)=>{const x=(p[0]-37)*1e5,y=(p[1]-47)*1e5;return x>=b[0]-50&&x<=b[2]+50&&y>=b[1]-50&&y<=b[3]+50};

/* ---------- list ---------- */
const press=(box,v)=>box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
const badge=p=>h('span',{class:'cert '+certOf(p)+(p.ok?' done':'')},CERT[certOf(p)]);
const count=ps=>{const n=new Set(ps.map(p=>p.post||p.id)).size;return`${n} post${n===1?'':'s'}`+(ps.length>n?`, ${ps.length} locations`:'')};
// the list opens only after a search: near={t:name, i,b: street and its box, at: or one place}. Distances run to the street line; a filmed route counts from its closest point
const NEAR=100;let near=null;
const toLine=(q,a,b)=>{const dx=(b[0]-a[0])*KX,dy=(b[1]-a[1])*KY,L=dx*dx+dy*dy,u=L?Math.max(0,Math.min(1,((q[0]-a[0])*KX*dx+(q[1]-a[1])*KY*dy)/L)):0;return dist(q,[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u])};
function nearby(x){const seg=[];if(x.i==null)seg.push([x.at,x.at]);else for(const e of edges)if(e.n===x.i)for(let k=1;k<e.p.length;k++)if(inBox(e.p[k-1],x.b)||inBox(e.p[k],x.b))seg.push([e.p[k-1],e.p[k]]);
  const path=p=>[p.at,...p.legs.flatMap(l=>l.flatMap((q,k)=>{if(!k)return[q];const o=l[k-1],n=Math.ceil(dist(o,q)/20)||1;return Array.from({length:n},(_,j)=>[o[0]+(q[0]-o[0])*(j+1)/n,o[1]+(q[1]-o[1])*(j+1)/n])}))];
  return posts.filter(p=>path(p).some(q=>seg.some(s=>toLine(q,...s)<=NEAR)))}
function search(x){near={...x,ps:nearby(x)};if(sel&&innerWidth<821)shut();list();unlight()}
function endSearch(){near=null;$('q').value='';list();light(-1)}
const unlight=()=>near?.i!=null?light(near.i,near.b):light(-1);
function list(){$('side').hidden=!near&&!BUILDINGS;map?.resize();if(!near)return void $('posts').replaceChildren();const ps=near.ps;
  $('posts').replaceChildren(h('div',{class:'near'},h('h2',{},near.t),h('button',{class:'shut','aria-label':'Close this list',title:'Close',onclick:endSearch},'✕')),h('p',{class:'count',role:'status'},ps.length?`${count(ps)} within ${NEAR} m`:`No footage within ${NEAR} m.`),h('ul',{class:'list'},...ps.map(p=>h('li',{},h('button',{'data-id':p.id,'aria-current':p===sel,onclick:()=>open(p)},h('img',{alt:'',loading:'lazy',src:p.media[0].t}),h('span',{},h('p',{},p.text.replace(/\n+/g,' ')),h('small',{},sign(kindOf(p)),p.date+(p.loc?` · Location ${p.loc[0]} of ${p.loc[1]}`:''))))))));$('side').scrollTop=0}
function current(){document.querySelectorAll('#posts [data-id]').forEach(b=>b.setAttribute('aria-current',String(sel?.id)===b.dataset.id))}
function open(p){if(!p)return;spotPop?.remove();sel=p;now=0;if(!shown(p))filter='all';current();$('posts').querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'});panel();draw();unlight();if(innerWidth<821)scrollTo({top:document.querySelector('main').offsetTop});follow=true;
  // show the whole route, but never zoom out from where the visitor is
  const pts=p.kind==='route'&&p.legs.length?p.legs.flat():[p.at],b=pts.reduce((b,q)=>b.extend(q),new maplibregl.LngLatBounds()),z=map.getZoom(),c=map.cameraForBounds(b,{padding:70,maxZoom:16.8});
  if(c&&c.zoom>z)fit(pts,16.8);else map.easeTo({center:posAt(p,0).p,duration:matchMedia('(prefers-reduced-motion:reduce)').matches?0:700})}
function shut(){sel=null;current();panel();draw()}

/* ---------- post panel ---------- */
const stopTime=x=>(x[3]?'~':'')+fmt(x[0]), stopName=q=>{const s=snap(q,true);return s&&s.d<60?shortName(edges[s.i].n):'Off the street map'};
// a video that is too big for this site: a still from it that opens the post on Telegram
const tooBig=x=>h('a',{class:'toobig',href:'https://t.me/mariupolnow/'+x.tg,target:'_blank',rel:'noopener'},h('img',{alt:'Still from the video',src:x.t}),h('span',{},h('b',{},'Video too big'),h('em',{},'Watch on Telegram'),h('small',{},`${fmt(x.len)}, ${Math.round(x.big/1048576)} MB`)));
// without the video, a slider moves the camera along the route
const timer=x=>{const o=h('output',{}),r=h('input',{type:'range',min:0,max:x.len,step:1,value:0,'aria-label':'Time in the video',oninput(){now=+r.value;put();tick();follow=true;track()}}),put=()=>{o.textContent=`${fmt(now)} / ${fmt(x.len)}`};put();
  video={pause(){},paused:true,get currentTime(){return now},set currentTime(t){now=Math.min(t,x.len);r.value=now;put();tick()}};return h('div',{class:'timer'},r,o)};
function panel(){const box=$('panel'),p=sel;if(video)video.pause();video=null;box.hidden=!p||mode!=='posts';map?.resize();if(box.hidden){box.replaceChildren();return}
  const m=h('div',{}),show=i=>{const x=p.media[i];if(video)video.pause();video=null;now=0;
    if(x.graphic)m.replaceChildren(h('img',{class:'graphic',alt:'Graphic media',src:x.t}),h('p',{class:'dim'},`This ${x.video?'video':'photo'} may show a dead person, so it is not on this site.`));
    else if(x.big)m.replaceChildren(tooBig(x),i===0&&p.kind==='route'&&p.stops.length>1?timer(x):'');
    else if(x.dur){const v=h('video',{controls:true,playsInline:true,preload:'metadata',poster:x.t,src:x.f});
      if(i===0){video=v;const on=()=>{now=v.currentTime;tick()},loop=()=>{if(!v.paused&&v===video){on();track(true);requestAnimationFrame(loop)}};v.addEventListener('timeupdate',on);v.addEventListener('seeking',()=>{on();if(v.paused&&v===video)track()});v.addEventListener('play',()=>{follow=true;loop()})}
      // some servers can't send part of a file, which makes jumping impossible: then fetch the whole clip first
      v.addEventListener('loadedmetadata',async()=>{if(!v.seekable.length||v.seekable.end(0)<1){try{const u=URL.createObjectURL(await(await fetch(x.f)).blob());if(v.isConnected)v.src=u;else URL.revokeObjectURL(u)}catch{}}},{once:true});
      m.replaceChildren(v)}else m.replaceChildren(h('img',{class:'shot',alt:'Photo from the post',src:x.f}));
    if(p.media.length>1)m.append(h('div',{class:'row'},...p.media.map((y,j)=>{const b=h('button',{onclick:()=>show(j)},`${isVid(y)?'Video':'Photo'} ${y.n||j+1}`);b.disabled=j===i;return b})));m.append(h('p',{class:'dim type'},sign(typeOf(x)),TYPE[typeOf(x)]));tick()};
  box.replaceChildren(h('div',{id:'bar'},h('b',{},`${p.date}, ${p.time}`),h('button',{class:'shut','aria-label':'Close this post',title:'Close',onclick:shut},'✕')),m,
    h('h3',{},'Original text from the channel'),h('blockquote',{class:'text',lang:'ru'},p.text),h('small',{},`Post ${p.post||p.id} · `,h('a',{href:'https://t.me/mariupolnow/'+(p.post||p.id),target:'_blank',rel:'noopener'},'Open on Telegram')),
    p.why?h('div',{class:'why'},badge(p),h('p',{},p.why)):'',
    h('h3',{},p.loc?`Location ${p.loc[0]} of ${p.loc[1]} in this post`:'Location'),p.loc?h('div',{class:'row locs'},...posts.filter(q=>q.post===p.post).map(q=>{const b=h('button',{'aria-label':`Location ${q.loc[0]}`,onclick:()=>open(q)},String(q.loc[0]));b.disabled=q===p;return b})):'',p.stops.length>1?h('ul',{class:'stops'},...p.stops.map((x,i)=>h('li',{},h('button',{onclick(){now=x[0];if(video)video.currentTime=x[0];tick();map.easeTo({center:x.slice(1,3)})}},h('b',{},i+1),h('span',{},lenOf(p.media[0])?stopTime(x):''),h('span',{},stopName(x.slice(1,3))))))):h('p',{},stopName(p.at)),
    p.heading!=null&&p.kind!=='route'?h('p',{class:'dim'},`Camera direction ${p.heading}°`):'',h('button',{class:'full',onclick(){const at=posAt(p,now).p;map.easeTo({center:at});spot(at)}},'Open in Google Maps or Earth'),
    p.streets.length?h('h3',{},'Streets in this post'):'',...p.streets.map(i=>h('button',{class:'full',onclick:()=>light(i)},h('span',{},names[i][0]||names[i][1]),h('br'),h('small',{},[names[i][1],names[i][2],names[i][3]&&'older: '+names[i][3]].filter(Boolean).join(' · ')))));
  show(0);box.scrollTop=0}

/* ---------- buildings ---------- */
const seenIn=m=>{if(!m.p)return'';const p=posts.find(p=>p.id===m.p);return p?h('button',{class:'link',onclick(){spotPop?.remove();setMode('posts');open(p)}},`Seen in post ${m.p}`):h('a',{class:'link',href:'https://t.me/mariupolnow/'+m.p,target:'_blank',rel:'noopener'},`Seen in post ${m.p} on Telegram`)};
const markLine=m=>h('div',{class:'ml'},h('i',{class:'sw '+m.s}),h('span',{},STAT[m.s]+(m.d?', '+m.d:''),m.u?h('span',{class:'dim'},' Not checked'):'',h('br'),seenIn(m)));
function blds(){if(mode!=='bld')return;const i=bld[bIx.get(bSel)],l=marks.get(bSel)||[];
  $('blds').replaceChildren(i?h('div',{class:'why'},h('b',{},i.n||'Building'),h('p',{class:'dim'},addr(i)),...l.length?l.map(markLine):[h('p',{},'No markers.')]):h('p',{class:'dim'},'The outlines show Mariupol as mapped on 14 February 2022. Click a building for its markers.'),
    h('h3',{},`${marks.size} marked`),h('ul',{class:'list marks'},...[...marks].map(([id,m])=>{const b=bld[bIx.get(id)],q=snap(b.r[0],true);return h('li',{},h('button',{'aria-current':id===bSel,onclick(){bSel=id;fit(b.r,17.5);draw();blds()}},h('i',{class:'sw '+last(m)}),h('span',{},m.map((y,k)=>k?STAT[y.s].toLowerCase():STAT[y.s]).join(', then '),h('br'),h('small',{},[b.n,addr(b)||(q?shortName(edges[q.i].n):''),m[m.length-1].d].filter(Boolean).join(' · ')))))})))}

/* ---------- search ---------- */
const norm=s=>s.toLowerCase().replace(/[ёэє]/g,'е').replace(/[іїы]/g,'и').replace(/ґ/g,'г').replace(/['’ʼьъ]/g,'').replace(/№\s*/g,'').replace(/\s+/g,' ').trim();
let index=[];
$('q').oninput=()=>{const w=norm($('q').value).split(' ').filter(Boolean),box=$('hits');if(!w.length||!ready){box.hidden=true;if(near&&!w.length)endSearch();return}
  const num=w.length>1&&/^\d/.test(w[w.length-1])?w[w.length-1]:null,ws=w.slice(0,-1),st=num&&new Set(index.filter(x=>x.i!=null&&ws.every(t=>x.k.includes(t))).map(x=>x.i));
  if(num){const hs=bld.filter(b=>b.h&&(typeof b.st==='string'?ws.every(t=>norm(b.st).includes(t)):st.has(b.st))&&norm(b.h).startsWith(num)).sort((a,b)=>(norm(a.h)!==num)-(norm(b.h)!==num)||a.h.length-b.h.length||a.h.localeCompare(b.h)).slice(0,14);
    if(hs.length){box.replaceChildren(...hs.map(b=>{const n=names[b.st]||[b.st];return h('li',{},h('button',{onclick(){box.hidden=true;const at=mid(b.r);search({t:addr(b),at});fit([at],18);new maplibregl.Popup().setLngLat(at).setText(addr(b)).addTo(map)}},`${n[0]||n[1]}, ${b.h}`,h('small',{},[n[0]&&n[1],n[2],n[3]&&'older: '+n[3]].filter(Boolean).join(' · '))))}));box.hidden=false;return}}
  const r=index.filter(x=>w.every(t=>x.k.includes(t))).map(x=>[x,w.some(t=>x.k.startsWith(t)||x.k.includes('|'+t))?0:1]).sort((a,b)=>a[1]-b[1]||a[0].s-b[0].s).slice(0,14);
  box.replaceChildren(...r.length?r.map(([x])=>h('li',{},h('button',{onclick(){box.hidden=true;search(x);if(x.b)fit([[37+x.b[0]/1e5,47+x.b[1]/1e5],[37+x.b[2]/1e5,47+x.b[3]/1e5]]);else{fit([x.at],16.8);new maplibregl.Popup().setLngLat(x.at).setText(x.t).addTo(map)}}},x.t,h('small',{},x.d)))):[h('li',{class:'dim',style:'padding:8px'},'No street or landmark with that name.')]);box.hidden=false};
$('q').onkeydown=e=>{if(e.key==='Enter')$('hits').querySelector('button')?.click();if(e.key==='Escape')$('hits').hidden=true};document.addEventListener('click',e=>{if(!e.target.closest('.find'))$('hits').hidden=true});


/* ---------- switches ---------- */
function setLang(v){lang=v;store.set('lang',v);press($('lang'),v);if(ready)map.setLayoutProperty('names','text-field',label());blds();if(sel&&!(video&&!video.paused))panel()}
$('lang').onclick=e=>e.target.dataset.v&&setLang(e.target.dataset.v);
function setMode(m){mode=m;spotPop?.remove();press($('mode'),m);$('posts').hidden=m!=='posts';$('blds').hidden=m!=='bld';if(m==='bld'&&ready&&map.getZoom()<13)map.easeTo({zoom:13.5});blds();panel();draw();key()}
$('mode').onclick=e=>e.target.dataset.v&&setMode(e.target.dataset.v);
function key(){$('key').replaceChildren(...mode==='posts'?[...Object.keys(TYPE).filter(t=>posts.some(p=>kindOf(p)===t)).map(t=>h('div',{},sign(t),TYPE[t])),h('div',{},sign('look'),'Camera direction, where known'),h('small',{},'Some locations come from the Eyes on Russia project of the Centre for Information Resilience (CIR).'),...(posts.every(p=>p.ok)?[]:['ok','high','medium','low'].filter(c=>posts.some(p=>certOf(p)===c)).map(c=>h('div',{},h('span',{class:'cert '+c+(c==='ok'?' done':'')},CERT[c]))))]:Object.entries(STAT).filter(([k])=>[...marks.values()].some(l=>l.some(m=>m.s===k))).map(([k,t])=>h('div',{},h('i',{class:'sw '+k}),t)))}

/* ---------- start ---------- */
// the map opens on the footage from west to east, without the few places far north or south
const startBox=()=>{const[x,y]=[0,1].map(i=>posts.map(p=>p.at[i]).sort((a,b)=>a-b)),n=x.length;return[[x[0],y[Math.floor(n*.06)]],[x[n-1],y[Math.floor(n*.94)]]]};
async function start(){press($('lang'),lang);press($('mode'),mode);
  let d;try{const k=Object.keys(files),r=await Promise.all(k.map(load));d=Object.fromEntries(k.map((x,i)=>[x,r[i]]))}catch{$('wait').replaceChildren(h('b',{},'The map data did not load.'),h('button',{onclick:()=>location.reload()},'Try again'));return}
  names=d.names;edges=d.streets.map(([n,c,f])=>({n,c,p:undelta(f)}));
  bld=d.buildings.map(([id,o,f,a,st,n],i)=>{bIx.set(id,i);return{id,f:Int32Array.from(f),get r(){const r=undelta(this.f);r.push(r[0]);return r},o,h:a||'',st,n:n||''}});d.buildings=d.streets=null;
  posts=d.posts;marks=new Map(Object.entries(d.markers||{}));$('mode').hidden=!BUILDINGS;
  D={base:FC(d.base.map(([k,r])=>k==='stream'?F('LineString',abs(r[0]),{k}):F('Polygon',r.map(abs),{k}))),
    labels:FC(d.labels.map(([i,r,f])=>F('LineString',undelta(f),{i,r,uk:nameOf(i,'uk'),ru:nameOf(i,'ru'),en:nameOf(i,'en'),all:nameOf(i,'all')}))),land:FC(d.landmarks.filter(l=>!l[4]).map(l=>F('Point',[l[2],l[3]],{n:l[0]})))};
  index=names.flatMap((n,i)=>n[5].map(b=>({i,b,s:-(b[2]-b[0]+b[3]-b[1]),k:norm([n[0],n[1],n[2],n[3],...n[4]].join('|')),t:n[0]||n[1],d:[n[0]&&n[1],n[2],n[3]&&'older: '+n[3]].filter(Boolean).join(' · ')}))).concat(d.landmarks.map(l=>({at:[l[2],l[3]],s:0,k:norm(l[0]),t:l[0].split(' | ')[0],d:l[0].split(' | ').slice(1).join(' · ')||'Landmark'})));
  buildGrid();buildTiles();maplibregl.addProtocol('city',async({url})=>{const[z,x,y]=url.slice(7).split('/').map(Number);return{data:cityTile(z,x,y)}});
  try{map=new maplibregl.Map({container:'map',style:style(),bounds:startBox(),fitBoundsOptions:{padding:innerWidth<821?{top:24,bottom:24,left:16,right:30}:{top:30,bottom:30,left:50,right:60}},minZoom:innerWidth<821?9.8:10.5,maxZoom:20,maxBounds:[[37.3,46.98],[37.85,47.25]],attributionControl:{compact:true,customAttribution:'© OpenStreetMap contributors, Overture Maps Foundation, Microsoft'}})}
  catch{$('wait').replaceChildren(h('b',{},'This browser can’t draw the map. Turn on hardware acceleration (WebGL) and reload.'));return}
  map.addControl(new maplibregl.NavigationControl(),'top-right');map.addControl(new maplibregl.ScaleControl(),'bottom-right');if(SATELLITE){map.addControl(baseSwitch,'top-right');const wide=matchMedia('(min-width:1300px)'),place=()=>wide.matches?document.querySelector('header').append($('sat')):$('mapbox').append($('sat'));place();wide.addEventListener('change',place);map.on('moveend',satLabel)}
  map.on('styleimagemissing',e=>{const[t,c]=e.id.split('-');if(t==='look'){if(!map.hasImage(e.id))map.addImage(e.id,fan(c),{pixelRatio:1});return}if(SHAPE[t]&&!map.hasImage(e.id))map.addImage(e.id,icon(t,c),{pixelRatio:1})});
  map.on('load',()=>{ready=true;$('wait').hidden=true;list();key();draw();modelButtons()});
  map.on('dragstart',()=>follow=false);const cv=map.getCanvasContainer(),free=()=>{if(hands===1/0)hands=0};cv.addEventListener('pointerdown',()=>hands=1/0,true);addEventListener('pointerup',free);addEventListener('pointercancel',free);cv.addEventListener('wheel',()=>{if(hands!==1/0)hands=performance.now()+300},{capture:true,passive:true});
  map.on('click',click);map.on('contextmenu',e=>{e.preventDefault();spot([e.lngLat.lng,e.lngLat.lat])});for(const l of['all','lines','mark'])map.on('mousemove',l,()=>map.getCanvas().style.cursor='pointer'),map.on('mouseleave',l,()=>map.getCanvas().style.cursor='');
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{map.setStyle(style(),{diff:false});if(base!=='map')map.once('styledata',satStyle);map.once('idle',draw)})}
start();
window.openPost=id=>open(posts.find(p=>String(p.id)===String(id)));   // for the tests
}
