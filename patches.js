/* Embroidered patches, drawn from specs. Coordinates are centred on 0,0; a diamond is 470 x 640. */
const PatchKit=(()=>{
const F={bl:'400 S UnifrakturMaguntia,"Old English Text MT",serif',sc:'400 S Yellowtail,"Brush Script MT",cursive',sans:'600 S Oswald,"Arial Narrow",sans-serif',slab:'700 S Georgia,serif'};
const FONT_NAMES={bl:'Old English',sc:'Script',sans:'Block',slab:'Serif'};
const T='#d9d9d4',R='#b8202c',K='#101010';
/* ---- artwork, each in a 100 x 100 box: [svg path, colour, stroke width (0 = fill)] ---- */
const circle=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
const rr=(x,y,w,h,r)=>`M${x+r} ${y}h${w-2*r}a${r} ${r} 0 0 1 ${r} ${r}v${h-2*r}a${r} ${r} 0 0 1 ${-r} ${r}h${2*r-w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2*r-h}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
const chambers=[...Array(6)].map((_,i)=>circle(50+12*Math.sin(i*Math.PI/3+.52),32-12*Math.cos(i*Math.PI/3+.52),3.9)).join('');
const laurel=[];
for(const s of[-1,1])for(let i=0;i<9;i++){const a=2.75-i*.255,x=50+s*41*Math.sin(a),y=50-41*Math.cos(a);
 for(const o of[-1,1]){const d=a-1.57+o*.62,ex=x+s*13*Math.sin(d),ey=y-13*Math.cos(d),px=4*Math.cos(d),py=4*Math.sin(d);
 laurel.push(`M${x} ${y}Q${(x+ex)/2+s*px} ${(y+ey)/2+py} ${ex} ${ey}Q${(x+ex)/2-s*px} ${(y+ey)/2-py} ${x} ${y}Z`)}}
const ART={
 skull:[['M50 5C24 5 9 22 10 44C10 55 15 60 20 64L22 75C23 80 28 81 33 81L35 95H65L67 81C72 81 77 80 78 75L80 64C85 60 90 55 90 44C91 22 76 5 50 5Z',T,0],
  ['M20 45C25 38 38 41 44 49C45 58 38 64 30 63C22 62 17 54 20 45ZM80 45C75 38 62 41 56 49C55 58 62 64 70 63C78 62 83 54 80 45Z',K,0],['M50 58L43 72L50 69L57 72Z',K,0],
  ['M42 79V95M47.5 79V95M53 79V95M58.5 79V95M35 86H65',K,1.8],['M57 7L52 17L60 24L55 32M22 28L30 31M26 70L33 73M74 70L67 73',K,1.8]],
 gunhand:[[circle(50,12,10),T,0],[circle(50,12,5.4),K,0],[circle(50,32,20),T,0],[chambers,K,0],[circle(50,32,3),K,0],['M43 20h14v5h-14Z',T,0],
  ['M33 48h34l3 40q-20 14-40 0Z',T,0],[[50,60.5,71,81.5].map((y,i)=>rr(24+i*1.5,y,50-i*3,9.6,4.8)).join(''),T,0],
  ['M27 60.2H72M28 70.7H71M30 81.2H69M36 52v6M37 62v7M38 73v6M63 52v6M62 62v7M61 73v6',K,1.6],['M70 47q12 4 9 19l-7 12',T,6],['M69 53q5 8 2 20',K,1.3]],
 flames:[['M10 82C-2 60 8 48 14 30C18 40 22 42 24 46C26 28 22 18 34 2C34 16 42 22 43 32C48 22 46 12 54 0C56 14 64 20 63 34C70 26 70 16 78 6C77 22 88 30 84 46C88 42 90 38 91 32C98 48 104 64 90 82C70 98 28 98 10 82Z',T,0],
  ['M20 76C14 62 20 56 24 50C28 56 30 56 32 58C34 46 33 38 38 28C40 38 45 44 45 52C50 44 50 36 54 26C57 36 61 42 60 54C66 48 68 42 72 34C73 46 80 54 78 62C82 60 83 58 85 55C88 64 86 72 80 78Z',K,0]],
 finger:[[rr(42,3,15,52,7.5),T,0],[rr(25,39,17,22,7),T,0],[rr(57,39,16,22,7),T,0],[rr(72,43,13,20,6),T,0],['M25 52H85V72Q83 84 72 87V99H37V87Q26 80 25 68Z',T,0],
  ['M27 57Q12 57 15 69Q20 80 38 82L58 77Q63 68 54 66L36 66Z',T,0],['M42 40V60M57 40V62M72 44V62M42 60Q34 63 28 60M19 65Q24 74 38 74M58 77Q50 81 38 82M45 9Q49.500 5 54 9M44 22h11M44 38h11M40 91H69',K,1.7]],
 revolver:[['M2 28V20L6 16H50L56 13H68L74 7L79 12L77 19C82 24 90 40 97 58L82 65C77 53 73 47 67 43C65 54 50 54 51 40L48 34H34L28 28Z',R,0],['M6 22H48M52 18H68V31H52ZM52 24H68M56 40Q57 48 62 43M76 26Q84 40 90 56',K,1.8]],
 bolt:[['M60 2L30 54H48L38 98L72 40H53Z',R,0]],
 torchlaurel:[[laurel.join(''),T,0],['M44 50H56L54 92Q50 97 46 92Z',T,0],['M36 42H64L60 53H40Z',T,0],['M36 47H64M44 62H56M45 72H55M46 82H54',K,1.7],
  ['M50 2C52 12 64 17 64 30Q64 42 50 42Q36 42 36 31C36 23 41 21 41 12C45 15 46 19 46 22C50 17 51 10 50 2Z',R,0],['M50 20C51 27 57 28 57 34Q56 40 50 40Q43 40 43 34C43 30 47 29 50 20Z',T,0]]
};
/* ---- shapes ---- */
function shape(s,w,h){const p=new Path2D(),x=w/2,y=h/2;
 if(s==='diamond'){p.moveTo(0,-y);p.lineTo(x,0);p.lineTo(0,y);p.lineTo(-x,0)}
 else if(s==='circle')p.ellipse(0,0,x,y,0,0,7);
 else if(s==='hex'){p.moveTo(-x*.35,-y);p.lineTo(x*.35,-y);p.lineTo(x,-y*.55);p.lineTo(x*.92,y*.25);p.lineTo(0,y);p.lineTo(-x*.92,y*.25);p.lineTo(-x,-y*.55)}
 else if(s==='tri'){p.moveTo(0,-y);p.quadraticCurveTo(x*.95,-y*.45,x,y*.72);p.quadraticCurveTo(0,y*1.28,-x,y*.72);p.quadraticCurveTo(-x*.95,-y*.45,0,-y)}
 else if(s==='shield'){p.moveTo(-x,-y*.72);p.quadraticCurveTo(0,-y*1.28,x,-y*.72);p.quadraticCurveTo(x*.95,y*.35,0,y);p.quadraticCurveTo(-x*.95,y*.35,-x,-y*.72)}
 else if(s==='top'||s==='bottom'){const o=w/1.319,i=o-w*.21,c=-y+o,k=s==='top'?1:-1,a=.72;
  const at=(r,t)=>[r*Math.sin(t),k*(c-r*Math.cos(t))];for(let n=0;n<=30;n++)p.lineTo(...at(o,-a+2*a*n/30));for(let n=0;n<=30;n++)p.lineTo(...at(i,a-2*a*n/30))}
 else p.roundRect(-x,-y,w,h,s==='square'?h*.09:h*.16);
 p.closePath();return p}
const shade=(c,k)=>{const n=parseInt(c.slice(1),16);return'rgb('+[n>>16,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,v*k|0)))+')'};
const tile=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'));return c};
const twill=tile(8,g=>{g.strokeStyle='rgba(255,255,255,.10)';g.lineWidth=2;for(let i=-8;i<17;i+=8){g.beginPath();g.moveTo(i,8);g.lineTo(i+8,0);g.stroke()}g.strokeStyle='rgba(0,0,0,.45)';for(let i=-4;i<17;i+=8){g.beginPath();g.moveTo(i,8);g.lineTo(i+8,0);g.stroke()}});
const thread=tile(6,g=>{g.strokeStyle='rgba(0,0,0,.34)';g.lineWidth=1.3;for(let i=-6;i<13;i+=6){g.beginPath();g.moveTo(i,6);g.lineTo(i+3,-1);g.stroke()}g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1;for(let i=-3;i<13;i+=6){g.beginPath();g.moveTo(i,6);g.lineTo(i+3,-1);g.stroke()}});
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const scuff=tile(320,g=>{for(let i=0;i<1500;i++){g.fillStyle=`rgba(0,0,0,${rnd()*.5})`;g.beginPath();g.arc(rnd()*320,rnd()*320,rnd()*rnd()*4,0,7);g.fill()}});
function text(g,i){const s=(i.s||'')+'';if(!s)return;g.font=(F[i.f]||F.sans).replace('S',i.z+'px');g.fillStyle=i.c||T;g.textAlign='center';g.textBaseline='middle';
 const x=i.x||0,w=g.measureText(s).width,max=i.max||9999,k=Math.min(1,max/w);g.save();g.translate(x,i.y||0);
 if(i.r)g.rotate(i.r);
 if(!i.a){g.scale(k,1);g.fillText(s,0,0)}
 else{const A=Math.abs(i.a),d=Math.sign(i.a);let p=-w*k/2;g.textAlign='center';let prev='';
  for(const ch of s){const adv=(g.measureText(prev+ch).width-g.measureText(prev).width)*k,t=(p+adv/2)/A;g.save();g.translate(A*Math.sin(t),d*(A-A*Math.cos(t)));g.rotate(d*t);g.scale(k,1);g.fillText(ch,0,0);g.restore();p+=adv;prev+=ch}}
 g.restore()}
function art(g,i){g.save();g.translate(i.x||0,i.y||0);g.rotate(i.r||0);const k=i.z/100;g.scale(i.flip?-k:k,k);g.translate(-50,-50);g.lineCap=g.lineJoin='round';
 if(i.o){g.strokeStyle=K;g.lineWidth=i.o;g.stroke(new Path2D(ART[i.art][0][0]))}
 for(const[d,c,w]of ART[i.art]){const p=new Path2D(d);if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}else{g.fillStyle=c===R&&i.c?i.c:c;g.fill(p)}}g.restore()}
const cache=new Map();
function draw(sp){const key=JSON.stringify(sp);let c=cache.get(key);if(c)return c;
 const pad=34,W=sp.w+pad*2,H=sp.h+pad*2;c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.lineJoin=g.lineCap='round';g.translate(W/2,H/2);
 const base=document.createElement('canvas');base.width=W;base.height=H;const b=base.getContext('2d');b.translate(W/2,H/2);b.lineJoin='round';
 const cloth=sp.cloth||'#131313',edge=sp.edge||'#202020',p=shape(sp.shape,sp.w,sp.h);
 const satin=(pt,col,w)=>{b.setLineDash([]);b.lineCap='butt';b.strokeStyle=shade(col,.62);b.lineWidth=w;b.stroke(pt);b.setLineDash([2.6,1.7]);b.strokeStyle=col;b.stroke(pt);b.setLineDash([])};
 const body=pt=>{b.fillStyle=cloth;b.fill(pt);b.fillStyle=b.createPattern(twill,'repeat');b.fill(pt)};
 body(p);satin(p,edge,sp.ew||18);
 if(sp.inner){const k=sp.inset||.88,d=(1-k)*Math.min(sp.w,sp.h),q=sp.shape==='diamond'?shape('diamond',sp.w*k,sp.h*k):shape(sp.shape,sp.w-d,sp.h-d);satin(q,sp.inner,sp.iw||9)}
 if(sp.ribbon){const y=sp.ribbon,tail=new Path2D(`M-215 ${y-18}L-262 ${y-40}L-236 ${y+6}L-262 ${y+58}L-150 ${y+66}V${y}ZM215 ${y-18}L262 ${y-40}L236 ${y+6}L262 ${y+58}L150 ${y+66}V${y}Z`),
  band=new Path2D(`M-205 ${y-48}Q0 ${y+34} 205 ${y-48}L190 ${y+44}Q0 ${y+122} -190 ${y+44}Z`);body(tail);satin(tail,T,8);body(band);satin(band,T,8)}
 const L=document.createElement('canvas');L.width=W;L.height=H;const l=L.getContext('2d');l.translate(W/2,H/2);
 for(const i of sp.items)i.art?art(l,i):text(l,i);
 l.globalCompositeOperation='source-atop';l.fillStyle=l.createPattern(thread,'repeat');l.fillRect(-W/2,-H/2,W,H);
 b.shadowColor='#000';b.shadowBlur=4;b.shadowOffsetX=2;b.shadowOffsetY=4;b.drawImage(L,-W/2,-H/2);b.shadowColor='transparent';
 b.globalCompositeOperation='source-atop';
 const wear=sp.wear==null?.25:sp.wear;if(wear){b.globalAlpha=wear;b.fillStyle=b.createPattern(scuff,'repeat');b.fillRect(-W/2,-H/2,W,H);b.globalAlpha=1}
 const gl=b.createLinearGradient(-sp.w/2,-sp.h/2,sp.w/2,sp.h/2);gl.addColorStop(0,'rgba(255,255,255,.13)');gl.addColorStop(.5,'rgba(255,255,255,0)');gl.addColorStop(1,'rgba(0,0,0,.28)');b.fillStyle=gl;b.fillRect(-W/2,-H/2,W,H);
 if(sp.shadow!==false){g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=16;g.shadowOffsetY=7}
 g.drawImage(base,-W/2,-H/2);if(cache.size>150)cache.clear();cache.set(key,c);return c}
/* ---- the locker ---- */
const t=(s,f,y,z,o)=>({s,f,y,z,...o}),a=(art,x,y,z,o)=>({art,x,y,z,...o});
const D=(name,items,o)=>({name,spec:{shape:'diamond',w:470,h:640,items,...o}});
const P=(name,shape,w,h,items,o)=>({name,spec:{shape,w,h,items,...o}});
const skullgun=(y,k=1)=>[a('skull',46*k,y-14*k,158*k,{r:.32}),a('gunhand',-72*k,y+28*k,134*k,{r:-.12})];
const SETS={
 'Diamonds':[
  D('Marauders 1%er',[t('Marauders','bl',-52,92,{a:330}),t('1%er','sc',86,150)]),
  D('San Anne 1%ers',[t('Marauders','bl',-86,78,{a:300,max:290}),t('San Anne','sc',2,92,{c:R,max:330}),t('1%ers','sc',98,112)],{inner:T}),
  D('Life Time',[t('Marauders','bl',-104,72,{a:260,max:250}),...skullgun(-14,.62),t('1%er','sc',92,88),t('Life Time','sc',196,64,{a:-620})],{inner:T,ribbon:166}),
  D('Santee Run 2013',[t('1%er','sc',-212,60),t('MFFM','sans',-152,40),t('SAN ANDREAS','sans',-106,40),...skullgun(6,.95),t('SANTEE RUN','sans',122,42),t('2013','sans',172,42)]),
  D('Most Hated',[t('1%er','sc',-212,60),t('MFFM','sans',-152,40),t('SAN ANDREAS','sans',-106,40),a('flames',0,10,236),a('skull',-60,44,84,{r:-.15,o:9}),a('skull',60,44,84,{r:.15,o:9}),a('skull',0,40,112,{o:9}),t('MOST HATED','sans',146,42)]),
  D('Violent action',[a('gunhand',0,4,400)]),
  D('Injured for the charter',skullgun(0,1.3),{edge:'#c4c4bf',ew:24}),
  D('Memorial',[t('MFFM','sans',-146,40,{x:-62,r:-.9}),t('GFMD','sans',-146,40,{x:62,r:.9}),...skullgun(-92,.66),t('J SLICK 1%er','sans',10,54,{c:R,max:350}),t('3-3-19','sans',68,38),t('FOUNDER','sans',112,38),t('-9','sans',154,36),t('G.B.N.F.','sans',196,36)])],
 'Club patches':[
  P('Marauders','bar',620,190,[t('Marauders','bl',2,130,{max:540})],{inner:'#8c8c88',iw:6,inset:.86}),
  P('Probationary','square',600,500,[t('Probationary','bl',-72,112,{a:420,max:500}),t('Marauder','bl',112,96,{a:-900})]),
  P('AMA','tri',500,520,[t('A','sans',-188,66),t('M','sans',152,66,{x:-166}),t('A','sans',152,66,{x:166}),a('finger',0,34,330)]),
  P('West Side','bar',620,210,[t('West Side','bl',2,134,{max:530})],{inner:T}),
  P('B.B.T.','hex',420,560,[t('B.B.T.','slab',-60,112,{max:320})],{inner:T,iw:10}),
  P('Bully Squad','bar',640,190,[t('Bully Squad','sc',4,122,{max:560})],{edge:'#a9a9a4',ew:20}),
  P('O.D.M.','shield',500,540,[t('O','bl',-150,84,{x:-168}),t('D','bl',-150,84,{x:168}),a('odm',0,-112,190),a('bolt',0,-112,88),a('revolver',0,48,210,{r:.62}),a('revolver',0,48,210,{r:-.62,flip:1}),t('M','bl',182,92)]),
  P('West Coast','circle',540,540,[t('West','bl',-168,92,{a:320}),a('gunhand',-86,4,238),a('gunhand',86,4,238),t('Coast','bl',178,92,{a:-320})]),
  P("Don't play with fire",'circle',540,570,[a('torchlaurel',0,4,440)],{edge:'#30302e'}),
  P('Straight edge','diamond',680,430,[t('s','bl',6,150,{x:-138}),t('X','slab',4,230),t('E','bl',6,130,{x:138})],{edge:'#a9a9a4',ew:22}),
  P('PPDSPEMFOBBT','bar',760,150,[t('PPDSPEMFOBBT','sans',4,96,{max:690})],{edge:'#8c8c88',ew:16})],
 'Blanks to letter yourself':[
  P('Top rocker','top',900,326,[t('Marauders','bl',-78,150,{a:590,max:720})],{inner:0,edge:T,ew:14}),
  P('Bottom rocker','bottom',900,326,[t('San Andreas','bl',74,130,{a:-590,max:740})],{edge:T,ew:14}),
  P('MC cube','square',300,300,[t('MC','bl',4,130,{max:214})],{edge:T,ew:14}),
  D('Diamond',[t('Your text','bl',-40,84,{max:330}),t('Second line','sans',50,48,{max:300})],{inner:T}),
  P('Name bar','bar',620,170,[t('Road Name','sans',4,104,{max:540})],{edge:T,ew:14}),
  P('Round','circle',520,520,[t('Top text','bl',-150,86,{a:330,max:420}),a('skull',0,0,210),t('Bottom','bl',166,82,{a:-330,max:400})],{inner:T})]
};
ART.odm=[['M50 14L98 50L50 86L2 50Z',R,6]];
return{draw,SETS,FONT_NAMES,clear:()=>cache.clear(),fonts:['400 40px UnifrakturMaguntia','400 40px Yellowtail','600 40px Oswald']}
})();
