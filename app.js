'use strict';
{
const $=i=>document.getElementById(i),clone=o=>JSON.parse(JSON.stringify(o)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const uid=()=>Math.random().toString(36).slice(2,10);
const h=(tag,props={},...kids)=>{const e=document.createElement(tag);for(const k in props){const v=props[k];if(v==null)continue;if(k.startsWith('on'))e[k]=v;else if(k==='style'||k==='class'||k==='for'||k==='role'||k.startsWith('aria-'))e.setAttribute(k,v);else e[k]=v}e.append(...kids.flat().filter(x=>x!=null&&x!==false));return e};
let toastT;const toast=m=>{const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),3200)};

/* ================= chat rules ================= */
const COL={say:'#f1f1f1',other:'#c8c8c8',low:'#d9d4d5',lower:'#b8b4b5',whisper:'#eda841',me:'#c2a3da',phone:'#fbf724',pm:'#fbf724',ooc:'#d9d4d5',radio:'#fee58f',dept:'#3896f3',ad:'#56d64b',money:'#56d64b',dice:'#ffff00',item:'#56d64b',system:'#ffff00',admin:'#f00000',helper:'#3896f3',error:'#f00000',ck:'#f00000',plain:'#f1f1f1',time:'#d8d8d8'};
const NAMES={say:'Speech',other:'Others speaking',low:'Low',lower:'Lower',whisper:'Whispers',me:'Actions',phone:'Phone',pm:'PMs',ooc:'OOC',radio:'Radio',dept:'Department',ad:'Ads',money:'Money',dice:'Dice',item:'Items',system:'System',admin:'Admin',helper:'Helper',error:'Errors',ck:'Character kill',plain:'Other lines'};
const TAGS={purple:COL.me,white:COL.say,dim:COL.other,orange:COL.whisper,amber:COL.radio,yellow:COL.phone,green:COL.money,red:COL.admin,blue:COL.dept};
const TIME=/^\s*(?:\[!\]\s*)?[\[(]\s*\d{1,2}:\d{2}(?::\d{2})?\s*[\])]\s*/;
const bare=s=>s.replace(/\{\/?#?\w*\}/g,'').replace(/\|\||☘/g,'');
const VERB=/^(.{1,48}?)\s+(says|whispers|shouts|yells|screams|murmurs|mutters)\b([^:]*):/i;
const isMe=n=>{const c=doc.me.trim().toLowerCase().replace(/_/g,' ');n=n.replace(/^[\[(][^\])]*[\])]\s*/,'').replace(/\s*[\[(].*$/,'').trim().toLowerCase().replace(/_/g,' ');return!c||n==='you'||n===c||n.startsWith(c+' ')||n.endsWith(' '+c)||c.startsWith(n+' ')||c.endsWith(' '+n)};
function classify(raw){
 const s=bare(raw).replace(TIME,'').replace(/^\s*\[!\]\s*/,'').trim(),l=s.toLowerCase();
 if(/^\*\*\s*\[/.test(s))return/\[(dep|department)\b/.test(l)?'dept':'radio';
 if(/^(\*|>)/.test(s))return'me';
 if(l.startsWith('[character kill]'))return'ck';
 if(/^\(\(.*\bpm\b|\bpm (from|to)\b|private message/.test(l))return'pm';
 if(/^\(\(|^\[ooc\]|\)\)\s*$/.test(l))return'ooc';
 const v=s.match(VERB),mine=v&&isMe(v[1]);
 if(/[\[(](cell)?phone( call)?[\])]|^\(ifruit|^[\[(]call[\])]|^message (from|to)\b|message sent to/.test(l)){if(!(v&&doc.me.trim()&&mine))return'phone'}
 if(/^\[?(admin(istrator)?)\b[\]:]?|^\[admin/.test(l)&&!v)return'admin';
 if(/^\[?helper[\]:]/.test(l))return'helper';
 if(/department radio|\[(dep|department)\]/.test(l))return'dept';
 if(/\[radio\]|\(radio\)|^\*\*\s*\[|\bradio:/.test(l)||/^\[(s|ch|channel)[: ]?\s*\d+/.test(l))return'radio';
 if(/^\[?(company )?advertisement|^\[ad\]|\badvertises:/.test(l))return'ad';
 if(v){const verb=v[2].toLowerCase(),m=v[3].toLowerCase();
  if(verb==='whispers')return'whisper';
  if(/shouts|yells|screams/.test(verb))return'say';
  if(mine&&doc.me.trim())return'say';
  if(m.includes('[lower]'))return'lower';
  if(m.includes('[low]')||m.includes('quietly')||/murmurs|mutters/.test(verb))return'low';
  return mine?'say':'other'}
 if(/\brolls?\b|\bdice\b/.test(l))return'dice';
 if(/^(error|invalid command)/.test(l))return'error';
 if(/^(usage|syntax|server|\[server\]|info|\[info\])|you can also use|you are not allowed/.test(l))return'system';
 if(/\bpaid you\b|\byou (paid|received \$)|paycheck|salary/.test(l))return'money';
 if(/\b(gave|gives|received)\b.*\b(you|item)\b|^you (gave|received|took|have)\b|inventory/.test(l))return'item';
 return'plain'}
/* markup: {red}..{/}  /italic/  ||censor||  *action* inside speech */
function inline(s,base,action){
 s=s.replace(/(\|\||☘)(.+?)\1/g,'\x05$2\x06').replace(/(?<![\w:/<])\/(?=\S)([^/\n]*?\S)\/(?![\w/])/g,'\x01$1\x02');
 if(!action)s=s.replace(/\*([^*\n]+)\*/g,'\x03$1\x04');
 const out=[];let c=[],i=0,b=0,a=0;
 const push=t=>{const col=c.length?c[c.length-1]:a?COL.me:base,p=out[out.length-1];if(p&&p.c===col&&p.i===i&&p.b===b)p.t+=t;else out.push({t,c:col,i,b})};
 for(const m of s.matchAll(/\{\/\w*\}|\{(#[0-9a-f]{3}(?:[0-9a-f]{3})?|[a-z]+)\}|[\s\S]/gi)){const x=m[0];
  if(x==='\x01')i=1;else if(x==='\x02')i=0;else if(x==='\x03')a=1;else if(x==='\x04')a=0;else if(x==='\x05')b=1;else if(x==='\x06')b=0;
  else if(x.length>1&&x[1]==='/')c.pop();
  else if(m[1]&&(m[1][0]==='#'||TAGS[m[1].toLowerCase()]))c.push(m[1][0]==='#'?m[1]:TAGS[m[1].toLowerCase()]);
  else push(x)}
 return out}
function lineSegs(raw){const k=classify(raw);let s=raw.trim(),pre='';const m=s.match(TIME);if(m){pre=m[0];s=s.slice(m[0].length)}
 s=s.replace(/^\s*\[!\]\s*/,'');let segs;
 if(k==='ck'){const n=s.match(/^\[[^\]]*\]/);segs=n?[{t:n[0],c:COL.dept,i:0,b:0},...inline(s.slice(n[0].length),COL.ck,true)]:inline(s,COL.ck,true)}
 else segs=inline(s,COL[k],k==='me');
 if(doc.time&&pre)segs.unshift({t:pre.trim()+' ',c:COL.time,i:0,b:0});return segs}
const visible=text=>text.split(/\r?\n/).filter(l=>l.trim()&&!doc.mute.includes(classify(l)));

/* ================= document ================= */
const newLog=(text='')=>({id:uid(),type:'log',text,x:15,y:15,w:560,bottom:false,font:'Arial',size:14,bold:true,lh:1.3,gap:0,align:'left',edge:'outline',thick:1.5,bg:'none',bgop:60,censor:'bar',op:100});
const newShot=(log)=>({id:uid(),photo:null,grade:{preset:'none',amt:80,exp:0,con:0,sat:0,temp:0,vig:0,grain:0,bars:0},layers:[log||newLog()]});
const fresh=()=>({v:1,w:1280,h:720,me:'',time:false,mute:['ooc','pm','admin','helper','system','error'],cur:0,shots:[newShot()]});
let doc=fresh(),sel=null,tab='patches',view={k:1,x:0,y:0},guides=[];
const shot=()=>doc.shots[doc.cur],layer=()=>shot().layers.find(l=>l.id===sel);
const mainLog=(s=shot())=>s.layers.find(l=>l.type==='log');
const curLog=()=>{const l=layer();return l&&l.type==='log'?l:mainLog()};

/* images live beside the document, keyed by id */
const imgs=new Map();
const DB=new Promise(r=>{try{const q=indexedDB.open('marauder-magician-360',1);q.onupgradeneeded=()=>{q.result.createObjectStore('img');q.result.createObjectStore('doc')};q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});
const dbPut=async(s,k,v)=>{const d=await DB;if(d)try{d.transaction(s,'readwrite').objectStore(s).put(v,k)}catch{}};
const dbGet=async(s,k)=>{const d=await DB;if(!d)return;return new Promise(r=>{const q=d.transaction(s).objectStore(s).get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r()})};
async function loadImg(id,blob){const bmp=await createImageBitmap(blob);imgs.set(id,bmp)}
async function addImg(blob){const id=uid();await loadImg(id,blob);await dbPut('img',id,blob);return id}

/* history */
let past=[],future=[],last='',commitT;
const core=()=>JSON.stringify({...doc,cur:0});
function commit(){clearTimeout(commitT);commitT=0;const s=core();if(s===last)return;if(last){past.push(last);if(past.length>120)past.shift()}future=[];last=s;save();btns()}
const save=()=>dbPut('doc','cur',JSON.stringify(doc));
const touch=()=>{paint();clearTimeout(commitT);commitT=setTimeout(commit,350)};
function step(from,to){commit();if(!from.length)return;to.push(last);last=from.pop();const c=doc.cur;doc=JSON.parse(last);doc.cur=clamp(c,0,doc.shots.length-1);if(!layer())sel=null;save();refresh()}
const undo=()=>step(past,future),redo=()=>step(future,past);
const btns=()=>{$('undo').disabled=!past.length;$('redo').disabled=!future.length};

/* ================= drawing ================= */
const GRADES={none:['None'],noir:['Black and white',(t)=>`grayscale(${t}) contrast(${1+.35*t}) brightness(${1-.06*t})`],leather:['Worn leather',t=>`sepia(${.45*t}) saturate(${1-.15*t}) contrast(${1+.14*t})`],steel:['Cold steel',t=>`saturate(${1-.45*t}) contrast(${1+.18*t})`,'#4f7fae',.32],sundown:['Sundown',t=>`saturate(${1+.25*t}) contrast(${1+.08*t})`,'#e0762e',.34],bleach:['Bleach bypass',t=>`saturate(${1-.62*t}) contrast(${1+.42*t}) brightness(${1+.03*t})`],night:['Night ride',t=>`brightness(${1-.26*t}) contrast(${1+.2*t}) saturate(${1-.1*t})`,'#28468f',.38],dust:['Desert dust',t=>`contrast(${1-.12*t}) brightness(${1+.06*t}) saturate(${1-.2*t})`,'#c79c61',.3]};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const noise=(()=>{const c=mk(256,256),g=c.getContext('2d'),d=g.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0);return c})();
const photoCache=new Map();
function photoLayer(s,k){
 const key=JSON.stringify([s.photo,s.grade,doc.w,doc.h,k]),hit=photoCache.get(s.id+k);if(hit&&hit.key===key)return hit.c;
 const W=doc.w*k,H=doc.h*k,c=mk(W,H),g=c.getContext('2d'),G=s.grade,t=G.amt/100,p=GRADES[G.preset]||GRADES.none;
 g.fillStyle='#000';g.fillRect(0,0,W,H);const im=s.photo&&imgs.get(s.photo.id);
 if(im){const f=[];if(p[1])f.push(p[1](t));if(G.exp)f.push(`brightness(${1+G.exp/100})`);if(G.con)f.push(`contrast(${1+G.con/100})`);if(G.sat)f.push(`saturate(${1+G.sat/100})`);
  g.save();g.imageSmoothingQuality='high';if(f.length)g.filter=f.join(' ');const z=fitScale(s.photo,im)*k;g.translate(W/2+s.photo.x*k,H/2+s.photo.y*k);g.scale(s.photo.flip?-z:z,z);g.drawImage(im,-im.width/2,-im.height/2);g.restore()}
 const wash=(col,a)=>{g.save();g.globalCompositeOperation='soft-light';g.globalAlpha=Math.min(1,a);g.fillStyle=col;g.fillRect(0,0,W,H);g.restore()};
 if(p[2])wash(p[2],p[3]*t*2);if(G.temp)wash(G.temp>0?'#ff8a1f':'#1f7bff',Math.abs(G.temp)/140);
 if(G.vig){const r=Math.hypot(W,H)/2,v=g.createRadialGradient(W/2,H/2,r*.42,W/2,H/2,r);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,`rgba(0,0,0,${G.vig/100})`);g.fillStyle=v;g.fillRect(0,0,W,H)}
 if(G.grain){g.save();g.globalCompositeOperation='overlay';g.globalAlpha=G.grain/220;const n=g.createPattern(noise,'repeat');n.setTransform(new DOMMatrix().scale(k));g.fillStyle=n;g.fillRect(0,0,W,H);g.restore()}
 if(photoCache.size>8)photoCache.clear();photoCache.set(s.id+k,{key,c});return c}
const fitScale=(p,im)=>Math.max(doc.w/im.width,doc.h/im.height)*p.zoom;
const FONTS=['Arial','Roboto','Tahoma','Verdana','Trebuchet MS','Georgia','Consolas'];
const TITLEF={bl:'UnifrakturMaguntia,"Old English Text MT",serif',sc:'Yellowtail,"Brush Script MT",cursive',sans:'Oswald,"Arial Narrow",sans-serif',slab:'Georgia,serif',plain:'Arial,sans-serif'};
const mctx=mk(1,1).getContext('2d');
const fontOf=(l,i)=>`${i?'italic ':''}${l.bold?700:400} ${l.size}px "${l.font}",Arial,sans-serif`;
function layout(l){
 const rows=[],space=(a)=>{let s=0;for(const x of a)s+=x.w;return s};
 const width=(t,i)=>{mctx.font=fontOf(l,i);return mctx.measureText(t).width};
 for(const line of visible(l.text)){
  let row=[],w=0,first=true;const flush=()=>{while(row.length&&!row[row.length-1].t.trim())row.pop();if(row.length)rows.push({segs:row,first,w:space(row)});row=[];w=0;first=false};
  /* words may span segments, so gather them before measuring */
  let words=[],word=[];for(const s of lineSegs(line))for(const p of s.t.split(/(\s+)/)){if(!p)continue;if(/^\s/.test(p)){if(word.length)words.push(word);words.push([{...s,t:' ',sp:1}]);word=[]}else word.push({...s,t:p})}
  if(word.length)words.push(word);
  for(let wd of words){let ww=0;for(const p of wd){p.w=width(p.t,p.i);ww+=p.w}
   if(wd[0].sp){if(row.length){row.push(wd[0]);w+=ww}continue}
   if(w+ww>l.w&&row.length)flush();
   if(ww>l.w){for(const p of wd)for(const ch of p.t){const cw=width(ch,p.i);if(w+cw>l.w&&row.length)flush();row.push({...p,t:ch,w:cw});w+=cw}}
   else{row.push(...wd);w+=ww}}
  flush()}
 for(const r of rows){const m=[];for(const s of r.segs){const p=m[m.length-1];if(p&&p.c===s.c&&p.i===s.i&&p.b===s.b){p.t+=s.t}else m.push({...s})}for(const s of m)s.w=width(s.t,s.i);r.segs=m;r.w=space(m)}
 const lh=Math.round(l.size*l.lh);let y=0;rows.forEach((r,n)=>{if(n&&r.first)y+=l.gap;r.y=y;y+=lh});
 return{rows,lh,h:Math.max(y,lh)}}
function strokeText(g,t,x,y,l,col){
 g.lineJoin='round';
 if(l.edge==='shadow'||l.edge==='both'){g.fillStyle='rgba(0,0,0,.9)';const o=Math.max(1,l.thick);g.fillText(t,x+o,y+o);g.fillStyle='rgba(0,0,0,.4)';g.fillText(t,x+o*1.7,y+o*1.7)}
 if(l.edge==='outline'||l.edge==='both'){g.strokeStyle='rgba(0,0,0,.92)';g.lineWidth=l.thick*2;g.strokeText(t,x,y)}
 g.fillStyle=col;g.fillText(t,x,y)}
function drawLog(g,l,k){
 const L=layout(l);if(!L.rows.length)return;const top=l.bottom?l.y-L.h:l.y,a=l.bgop/100,xo=r=>l.align==='left'?0:l.align==='right'?l.w-r.w:(l.w-r.w)/2;
 g.fillStyle=`rgba(0,0,0,${a})`;
 if(l.bg==='panel')g.fillRect(l.x-8,top-6,l.w+16,L.h+12);
 if(l.bg==='lines')for(const r of L.rows)g.fillRect(l.x+xo(r)-4,top+r.y,r.w+8,L.lh);
 if(l.bg==='fade'){const low=top+L.h/2>doc.h/2,e=low?Math.max(0,top-70):Math.min(doc.h,top+L.h+70),v=g.createLinearGradient(0,low?doc.h:0,0,e);v.addColorStop(0,`rgba(0,0,0,${a})`);v.addColorStop(.6,`rgba(0,0,0,${a*.7})`);v.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=v;low?g.fillRect(0,e,doc.w,doc.h-e):g.fillRect(0,0,doc.w,e)}
 g.textBaseline='middle';g.textAlign='left';
 for(const r of L.rows){let x=l.x+xo(r),y=top+r.y+L.lh/2;for(const s of r.segs){g.font=fontOf(l,s.i);
  if(s.b&&l.censor==='bar'){g.fillStyle='#000';g.fillRect(x-1,top+r.y+1,s.w+2,L.lh-2)}
  else if(s.b){g.save();g.filter=`blur(${l.size*.38*k}px)`;strokeText(g,s.t,x,y,l,s.c);g.restore()}
  else strokeText(g,s.t,x,y,l,s.c);x+=s.w}}}
function titleBox(l){mctx.font=`400 ${l.size}px ${TITLEF[l.font]}`;if(l.font==='sans')mctx.font=`600 ${l.size}px ${TITLEF.sans}`;const ls=l.text.split('\n');return{ls,w:Math.max(20,...ls.map(s=>mctx.measureText(s).width)),h:ls.length*l.size*1.15,font:mctx.font}}
function patchSize(l){const c=PatchKit.draw(l.spec),u=l.size/Math.max(l.spec.w,l.spec.h);return{c,u,w:l.spec.w*u,h:l.spec.h*u}}
function clipPath(g,m,w,h){g.beginPath();if(m==='circle')g.ellipse(0,0,w/2,h/2,0,0,7);else if(m==='diamond'){g.moveTo(0,-h/2);g.lineTo(w/2,0);g.lineTo(0,h/2);g.lineTo(-w/2,0)}else if(m==='rounded')g.roundRect(-w/2,-h/2,w,h,Math.min(w,h)*.08);else g.rect(-w/2,-h/2,w,h);g.closePath()}
function redact(g,l,k){const x=Math.round(l.x*k),y=Math.round(l.y*k),w=Math.round(l.w*k),H=Math.round(l.h*k);if(w<2||H<2)return;g.save();g.setTransform(1,0,0,1,0,0);
 if(l.mode==='bar'){g.fillStyle='#000';g.fillRect(x,y,w,H)}
 else{const n=l.mode==='pixel'?clamp(Math.round(Math.max(w,H)/(l.amt*k)),2,400):0,src=g.canvas;
  if(n){const s=n/Math.max(w,H),t=mk(Math.max(1,w*s),Math.max(1,H*s)),q=t.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(src,x,y,w,H,0,0,t.width,t.height);g.imageSmoothingEnabled=false;g.drawImage(t,x,y,w,H)}
  else{const r=l.amt*k,t=mk(w,H),q=t.getContext('2d');q.filter=`blur(${r}px)`;q.drawImage(src,x-r*3,y-r*3,w+r*6,H+r*6,-r*3,-r*3,w+r*6,H+r*6);g.drawImage(t,x,y)}}
 g.restore()}
function render(cv,s,k=1){
 const W=Math.round(doc.w*k),H=Math.round(doc.h*k);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(photoLayer(s,k),0,0);g.setTransform(k,0,0,k,0,0);
 for(const l of s.layers)if(l.type==='redact'&&!l.hide)redact(g,l,k);
 if(s.grade.bars){const b=doc.h*s.grade.bars/100;g.fillStyle='#000';g.fillRect(0,0,doc.w,b);g.fillRect(0,doc.h-b,doc.w,b)}
 for(const l of s.layers){if(l.hide||l.type==='redact')continue;g.save();g.globalAlpha=(l.op??100)/100;g.imageSmoothingQuality='high';
  if(l.type==='log'){if(l.op<100){const t=mk(W,H),q=t.getContext('2d');q.scale(k,k);drawLog(q,l,k);g.setTransform(1,0,0,1,0,0);g.drawImage(t,0,0)}else drawLog(g,l,k)}
  else{g.translate(l.x,l.y);g.rotate((l.r||0)*Math.PI/180);
   if(l.type==='patch'){const p=patchSize(l),w=p.c.width*p.u,q=p.c.height*p.u;let c=p.c;const target=Math.max(w,q)*k;/* halve down first so small patches stay clean */while(Math.max(c.width,c.height)>target*2.2){const n=mk(c.width/2,c.height/2),z=n.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(c,0,0,n.width,n.height);c=n}g.drawImage(c,-w/2,-q/2,w,q)}
   if(l.type==='title'){const b=titleBox(l);g.font=b.font;g.textAlign='center';g.textBaseline='middle';b.ls.forEach((t,n)=>strokeText(g,t,0,(n+.5)*l.size*1.15-b.h/2,l,l.color))}
   if(l.type==='image'){const im=imgs.get(l.img);if(im){const w=l.size,q=w*im.height/im.width,sq=l.mask==='circle'?Math.min(w,q):0,bw=sq||w,bh=sq||q;clipPath(g,l.mask,bw,bh);g.save();g.clip();g.drawImage(im,-w/2,-q/2,w,q);g.restore();if(l.border){g.strokeStyle=l.bcol;g.lineWidth=l.border;clipPath(g,l.mask,bw,bh);g.stroke()}}}}
  g.restore()}}

/* ================= stage ================= */
const cv=$('cv'),ov=$('ov'),stage=$('stage');
function box(l){
 if(l.type==='log'){const q=layout(l).h;return{x:l.x+l.w/2,y:(l.bottom?l.y-q:l.y)+q/2,w:l.w,h:q,r:0}}
 if(l.type==='redact')return{x:l.x+l.w/2,y:l.y+l.h/2,w:l.w,h:l.h,r:0};
 let w,q;if(l.type==='patch')({w,h:q}=patchSize(l));else if(l.type==='title')({w,h:q}=titleBox(l));else{const im=imgs.get(l.img);w=l.size;q=im?w*im.height/im.width:w;if(l.mask==='circle')w=q=Math.min(w,q)}
 return{x:l.x,y:l.y,w,h:q,r:(l.r||0)*Math.PI/180}}
const toLocal=(b,p)=>{const x=p.x-b.x,y=p.y-b.y,c=Math.cos(-b.r),s=Math.sin(-b.r);return{x:x*c-y*s,y:x*s+y*c}};
let raf=0;function paint(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;render(cv,shot());place();overlay();filmThumb()})}
function place(){const W=stage.clientWidth,H=stage.clientHeight;view.k=Math.max(.05,Math.min((W-32)/doc.w,(H-32)/doc.h,1.5));view.x=(W-doc.w*view.k)/2;view.y=(H-doc.h*view.k)/2;
 cv.style.cssText=`left:${view.x}px;top:${view.y}px;width:${doc.w*view.k}px;height:${doc.h*view.k}px`}
const handles=l=>l.type==='log'?['e','w']:l.type==='redact'?['nw','ne','sw','se']:['nw','ne','sw','se','rot'];
const hpos=(b,n)=>n==='rot'?{x:0,y:-b.h/2-26/view.k}:{x:n.includes('e')?b.w/2:n.includes('w')?-b.w/2:0,y:n.length>1?(n[0]==='n'?-b.h/2:b.h/2):0};
function overlay(){const r=devicePixelRatio||1,W=stage.clientWidth,H=stage.clientHeight;ov.width=W*r;ov.height=H*r;ov.style.cssText=`left:0;top:0;width:${W}px;height:${H}px`;const g=ov.getContext('2d');g.scale(r,r);
 g.strokeStyle='#ff5b66';for(const[a,v]of guides){g.beginPath();if(a==='x'){g.moveTo(view.x+v*view.k,view.y);g.lineTo(view.x+v*view.k,view.y+doc.h*view.k)}else{g.moveTo(view.x,view.y+v*view.k);g.lineTo(view.x+doc.w*view.k,view.y+v*view.k)}g.stroke()}
 if(!shot().photo&&!sel){g.fillStyle='#bbb';g.font='600 18px Barlow,sans-serif';g.textAlign='center';g.fillText('Drop or paste a screenshot here',W/2,H/2)}
 const l=layer();if(!l)return;const b=box(l);g.translate(view.x+b.x*view.k,view.y+b.y*view.k);g.rotate(b.r);const w=b.w*view.k,q=b.h*view.k;
 g.lineWidth=3;g.strokeStyle='#000a';g.strokeRect(-w/2,-q/2,w,q);g.lineWidth=1.5;g.setLineDash([6,4]);g.strokeStyle='#fff';g.strokeRect(-w/2,-q/2,w,q);g.setLineDash([]);
 for(const n of handles(l)){const p=hpos(b,n);g.beginPath();n==='rot'?g.arc(0,p.y*view.k,6,0,7):g.rect(p.x*view.k-5,p.y*view.k-5,10,10);g.fillStyle='#fff';g.strokeStyle='#b3202c';g.lineWidth=2;g.fill();g.stroke()}}
const pt=e=>{const r=stage.getBoundingClientRect();return{x:(e.clientX-r.left-view.x)/view.k,y:(e.clientY-r.top-view.y)/view.k}};
let drag=null,arm=null;
const hitHandle=p=>{const l=layer();if(!l||l.lock||l.hide)return;const b=box(l),q=toLocal(b,p),R=13/view.k;return handles(l).find(n=>{const a=hpos(b,n);return Math.abs(a.x-q.x)<R&&Math.abs(a.y-q.y)<R})};
const hit=p=>[...shot().layers].filter(l=>!l.hide&&!l.lock).sort((a,b)=>(a.type==='redact')-(b.type==='redact')||shot().layers.indexOf(b)-shot().layers.indexOf(a)).find(l=>{const b=box(l),q=toLocal(b,p),m=4/view.k;return Math.abs(q.x)<b.w/2+m&&Math.abs(q.y)<b.h/2+m});
ov.onpointerdown=e=>{if(e.button)return;ov.focus({preventScroll:true});const p=pt(e);ov.setPointerCapture(e.pointerId);
 if(arm){const l={id:uid(),type:'redact',mode:arm,amt:arm==='pixel'?14:12,x:p.x,y:p.y,w:1,h:1};shot().layers.unshift(l);sel=l.id;drag={m:'draw',p,o:clone(l)};arm=null;stage.style.cursor='';return}
 const hd=hitHandle(p);if(hd){const l=layer();drag={m:hd,p,o:clone(l),b:box(l)};return}
 const l=hit(p);if(l){if(sel!==l.id)select(l.id);drag={m:'move',p,o:clone(l),b:box(l)}}
 else{if(sel)select(null);if(shot().photo)drag={m:'photo',p,o:clone(shot().photo)}}};
ov.onpointermove=e=>{const p=pt(e);if(!drag){const n=hitHandle(p);ov.style.cursor=arm?'crosshair':n?(n==='rot'?'grab':n==='e'||n==='w'?'ew-resize':n==='nw'||n==='se'?'nwse-resize':'nesw-resize'):hit(p)?'move':shot().photo?'grab':'';return}
 const dx=p.x-drag.p.x,dy=p.y-drag.p.y,o=drag.o,l=layer();guides=[];
 if(drag.m==='photo'){const ph=shot().photo;ph.x=o.x+dx;ph.y=o.y+dy;holdPhoto(ph)}
 else if(drag.m==='draw'){l.x=Math.min(p.x,drag.p.x);l.y=Math.min(p.y,drag.p.y);l.w=Math.abs(dx);l.h=Math.abs(dy)}
 else if(drag.m==='move'){let nx=dx,ny=dy;if(!e.altKey){const b=drag.b,T=6/view.k,M=15,tr=(c,s,max)=>[[c-s/2,M],[c+s/2,max-M],[c,max/2],[c-s/2,0],[c+s/2,max]];
   for(const[v,t]of tr(b.x+dx,b.w,doc.w))if(Math.abs(v-t)<T){nx=dx+t-v;guides.push(['x',t]);break}
   for(const[v,t]of tr(b.y+dy,b.h,doc.h))if(Math.abs(v-t)<T){ny=dy+t-v;guides.push(['y',t]);break}}
  l.x=o.x+nx;l.y=o.y+ny}
 else if(drag.m==='rot'){let a=Math.atan2(p.y-l.y,p.x-l.x)*180/Math.PI+90;a=e.shiftKey?Math.round(a/15)*15:Math.abs(a%90)<3?Math.round(a/90)*90:a;l.r=Math.round((a+540)%360-180)}
 else if(l.type==='log'){if(drag.m==='e')l.w=Math.max(80,o.w+dx);else{const d=Math.min(dx,o.w-80);l.x=o.x+d;l.w=o.w-d}l.w=Math.round(l.w)}
 else if(l.type==='redact'){const n=drag.m,x1=n.includes('w')?p.x:o.x,x2=n.includes('e')?p.x:o.x+o.w,y1=n[0]==='n'?p.y:o.y,y2=n[0]==='s'?p.y:o.y+o.h;l.x=Math.min(x1,x2);l.w=Math.abs(x2-x1);l.y=Math.min(y1,y2);l.h=Math.abs(y2-y1)}
 else{const k=Math.hypot(p.x-o.x,p.y-o.y)/Math.max(1,Math.hypot(drag.p.x-o.x,drag.p.y-o.y));l.size=Math.round(clamp(o.size*k,8,4000))}
 paint()};
ov.onpointerup=ov.onpointercancel=()=>{if(!drag)return;const l=layer();if(drag.m==='draw'&&l&&(l.w<6||l.h<6)){shot().layers=shot().layers.filter(x=>x!==l);sel=null;toast('Drag a box over the part you want to hide.')}drag=null;guides=[];panel();touch()};
function holdPhoto(ph){const im=imgs.get(ph.id);if(!im)return;const z=fitScale(ph,im),mx=Math.max(0,(im.width*z-doc.w)/2),my=Math.max(0,(im.height*z-doc.h)/2);if(ph.zoom>=1){ph.x=clamp(ph.x,-mx,mx);ph.y=clamp(ph.y,-my,my)}}
ov.addEventListener('wheel',e=>{e.preventDefault();const k=Math.exp(-e.deltaY*.0012),l=layer();if(l&&l.size&&l.type!=='log')l.size=Math.round(clamp(l.size*k,8,4000));else if(!l&&shot().photo){const ph=shot().photo,z=clamp(ph.zoom*k,.3,8),f=z/ph.zoom;ph.x*=f;ph.y*=f;ph.zoom=z;holdPhoto(ph)}else return;touch();clearTimeout(ov.t);ov.t=setTimeout(panel,200)},{passive:false});
new ResizeObserver(()=>{place();overlay()}).observe(stage);

/* ================= panels ================= */
function select(id){sel=id;const l=layer();if(l){tab='item';if(l.type==='log')syncLog()}else if(tab==='item')tab='photo';panel();paint()}
function add(l){shot().layers.push(l);select(l.id);touch()}
function removeSel(){const l=layer();if(!l)return;const s=shot();if(l.type==='log'&&s.layers.filter(x=>x.type==='log').length===1){l.text='';toast('Chatlog cleared. Every shot keeps one.');syncLog()}else{s.layers.splice(s.layers.indexOf(l),1);sel=null;tab='layers';syncLog()}panel();touch()}
function duplicate(){const l=layer();if(!l)return;const c=clone(l);c.id=uid();c.x+=20;c.y+=20;add(c)}
const TABS=[['item','Selected'],['photo','Photo'],['patches','Patches'],['layers','Layers']];
const slider=(name,o,k,a,b,st=1,suf='',after)=>{const out=h('output',{},(+(o[k]??0)).toFixed(st<1?1:0)+suf);return h('label',{class:'sl'},name,h('input',{type:'range',min:a,max:b,step:st,value:o[k]??0,oninput:e=>{o[k]=+e.target.value;out.textContent=o[k].toFixed(st<1?1:0)+suf;after&&after();touch()}}),out)};
const pick=(name,o,k,opts,after)=>h('label',{},name,h('select',{onchange:e=>{o[k]=e.target.value;after&&after();touch()}},Object.entries(opts).map(([v,t])=>h('option',{value:v,selected:o[k]===v},t))));
const check=(name,o,k)=>h('label',{class:'ck'},h('input',{type:'checkbox',checked:!!o[k],onchange:e=>{o[k]=e.target.checked;touch()}}),name);
const color=(name,o,k)=>h('label',{},name,h('br'),h('input',{type:'color',value:o[k],oninput:e=>{o[k]=e.target.value;touch()}}));
const btn=(t,f,c,x)=>h('button',{onclick:f,class:c||'',...x},t);
const T2=s=>h('h2',{},s);
function panel(){
 $('tabs').replaceChildren(...TABS.map(([k,n])=>h('button',{role:'tab','aria-selected':String(tab===k),onclick:()=>{tab=k;panel()}},n)));
 const P=$('pane'),keep=P.parentElement.scrollTop;P.replaceChildren(...PANES[tab]());P.parentElement.scrollTop=P.dataset.t===tab?keep:0;P.dataset.t=tab}
const itemTail=l=>[l.type!=='redact'&&slider('Opacity',l,'op',5,100,1,'%'),h('div',{class:'row'},btn('Duplicate',duplicate),btn('Delete',removeSel))];
const everyShot=(name,f)=>doc.shots.length>1&&btn(name,()=>{f();touch();toast('Applied to all '+doc.shots.length+' shots.')});
const placeLog=(l,v,z)=>{const m=15;l.bottom=v==='b';l.y=v==='b'?doc.h-m:m;l.align=z==='r'?'right':z==='c'?'center':'left';l.x=z==='l'?m:z==='r'?doc.w-l.w-m:(doc.w-l.w)/2};
const PANES={
 item(){const l=layer();if(!l)return[h('p',{class:'hint'},'Click something on the picture to edit it, or add a piece.'),btn('Edit the chatlog',()=>select(mainLog().id)),btn('Add a title',addTitle),btn('Add an image',()=>$('fImg').click()),btn('Browse patches',()=>{tab='patches';panel()})];
  if(l.type==='log')return[T2('Chatlog'),h('div',{class:'tools',role:'group','aria-label':'Position'},[['t','l','Top left'],['t','r','Top right'],['b','l','Bottom left'],['b','c','Bottom centre'],['b','r','Bottom right']].map(([v,z,n])=>btn(n,()=>{placeLog(l,v,z);touch()}))),
   h('div',{class:'row'},pick('Font',l,'font',Object.fromEntries(FONTS.map(f=>[f,f]))),h('div',{class:'fix'},check('Bold',l,'bold'))),
   slider('Text size',l,'size',9,48,1,'px'),slider('Line height',l,'lh',1,2,.1),slider('Gap per line',l,'gap',0,20,1,'px'),slider('Wrap width',l,'w',120,doc.w,1,'px'),
   pick('Edge',l,'edge',{outline:'Outline',shadow:'Drop shadow',both:'Outline and shadow',none:'None'}),slider('Edge size',l,'thick',.5,5,.5,'px'),
   pick('Behind the text',l,'bg',{none:'Nothing',lines:'Box behind each line',panel:'One solid panel',fade:'Fade from the picture edge'}),slider('Darkness',l,'bgop',10,100,1,'%'),
   pick('Censored words',l,'censor',{bar:'Black bar (safe)',blur:'Blur (looks only)'}),
   everyShot('Use this style on every shot',()=>{const{id,type,text,...st}=l;for(const s of doc.shots)for(const x of s.layers)if(x.type==='log')Object.assign(x,clone(st))}),...itemTail(l)];
  if(l.type==='patch'){const s=l.spec,ts=s.items.filter(i=>!i.art);return[T2(l.name),slider('Size',l,'size',30,Math.max(doc.w,doc.h),1,'px'),slider('Rotation',l,'r',-180,180,1,'°'),
   ts.length?T2('Lettering'):null,...ts.map((i,n)=>h('div',{class:'row'},h('label',{},'Line '+(n+1),h('input',{type:'text',value:i.s,maxLength:40,oninput:e=>{i.s=e.target.value;touch()}})),h('div',{class:'fix',style:'width:104px'},pick('Style',i,'f',PatchKit.FONT_NAMES)),h('div',{class:'fix'},colorOr(i,'c','#d9d9d4','Thread')))),
   ts.length?slider('Letter size',{get v(){return 100},set v(k){}}, 'v',50,150,1,'%'):null,
   T2('Cloth'),h('div',{class:'row'},colorOr(s,'cloth','#131313','Cloth'),colorOr(s,'edge','#202020','Border'),colorOr(s,'inner','#d9d9d4','Inner line')),slider('Wear',wearProxy(s),'v',0,100,1,'%'),
   everyShot('Stamp on every shot here',()=>{for(const q of doc.shots)if(q!==shot())q.layers.push({...clone(l),id:uid()})}),...itemTail(l)].filter(Boolean)}
  if(l.type==='title')return[T2('Title'),h('label',{},'Text',h('textarea',{rows:2,value:l.text,oninput:e=>{l.text=e.target.value;touch()}})),pick('Lettering',l,'font',{...PatchKit.FONT_NAMES,plain:'Arial'}),h('div',{class:'row'},color('Colour',l,'color')),slider('Size',l,'size',10,300,1,'px'),slider('Rotation',l,'r',-180,180,1,'°'),pick('Edge',l,'edge',{outline:'Outline',shadow:'Drop shadow',both:'Outline and shadow',none:'None'}),slider('Edge size',l,'thick',.5,8,.5,'px'),...itemTail(l)];
  if(l.type==='image')return[T2('Image'),slider('Width',l,'size',20,doc.w*1.5,1,'px'),slider('Rotation',l,'r',-180,180,1,'°'),pick('Cut to shape',l,'mask',{none:'Full image',rounded:'Rounded',circle:'Circle',diamond:'Diamond'}),h('div',{class:'row'},color('Border',l,'bcol')),slider('Border size',l,'border',0,30,1,'px'),
   h('p',{class:'hint'},'For a patch picture on a plain background, remove the background here.'),btn('Remove plain background',()=>knockout(l)),...itemTail(l)];
  return[T2('Hidden area'),pick('Hide with',l,'mode',{blur:'Blur',pixel:'Pixels',bar:'Black box'},panel),l.mode!=='bar'&&slider('Strength',l,'amt',4,60,1,'px'),h('p',{class:'hint'},'Use the black box for anything that must stay private.'),everyShot('Hide this area on every shot',()=>{for(const q of doc.shots)if(q!==shot())q.layers.unshift({...clone(l),id:uid()})}),...itemTail(l)].filter(Boolean)},
 photo(){const s=shot(),G=s.grade,sizes={'800x600':'800 × 600','1280x720':'1280 × 720','1600x900':'1600 × 900','1920x1080':'1920 × 1080','1000x1000':'Square 1000','photo':'Match the screenshot','custom':'Custom'},cur=doc.w+'x'+doc.h,o={v:sizes[cur]?cur:'custom'};
  return[h('div',{class:'row'},btn(s.photo?'Replace screenshot':'Add screenshots',()=>$('fPhoto').click(),s.photo?'':'red'),s.photo&&btn('Remove',()=>{s.photo=null;panel();touch()},'fix')),
  pick('Picture size, all shots',o,'v',sizes,()=>{if(o.v==='photo'){const im=s.photo&&imgs.get(s.photo.id);if(!im)return toast('Add a screenshot first.');resize(im.width,im.height)}else if(o.v!=='custom')resize(...o.v.split('x').map(Number));panel()}),
  h('div',{class:'row'},['w','h'].map(k=>h('label',{},k==='w'?'Width':'Height',h('input',{type:'number',min:100,max:4096,value:doc[k],onchange:e=>{const v=clamp(Math.round(+e.target.value)||doc[k],100,4096);k==='w'?resize(v,doc.h):resize(doc.w,v);panel()}})))),
  ...(s.photo?[slider('Zoom',{get v(){return s.photo.zoom*100},set v(x){const f=x/100/s.photo.zoom;s.photo.x*=f;s.photo.y*=f;s.photo.zoom=x/100;holdPhoto(s.photo)}},'v',30,400,1,'%'),h('div',{class:'row'},btn('Flip',()=>{s.photo.flip=!s.photo.flip;touch()}),btn('Recentre',()=>{Object.assign(s.photo,{x:0,y:0,zoom:1});panel();touch()})),h('p',{class:'hint'},'Drag the picture to reframe it. Scroll to zoom.')]:[]),
  T2('Hide HUD, plates or names'),h('div',{class:'row'},[['blur','Blur'],['pixel','Pixels'],['bar','Black box']].map(([k,n])=>btn(n,()=>{arm=k;sel=null;overlay();toast('Drag a box on the picture.')}))),
  T2('Look'),pick('Grade',G,'preset',Object.fromEntries(Object.entries(GRADES).map(([k,v])=>[k,v[0]]))),slider('Grade amount',G,'amt',0,100,1,'%'),slider('Exposure',G,'exp',-60,80),slider('Contrast',G,'con',-50,80),slider('Saturation',G,'sat',-100,100),slider('Warmth',G,'temp',-100,100),slider('Vignette',G,'vig',0,100),slider('Film grain',G,'grain',0,100),slider('Cinema bars',G,'bars',0,20,1,'%'),
  h('div',{class:'row'},btn('Reset look',()=>{s.grade=newShot().grade;panel();touch()}),everyShot('Use on every shot',()=>{for(const q of doc.shots)q.grade=clone(G)}))]},
 patches(){return[btn('Add a title',addTitle),btn('Upload your own patch or image',()=>$('fImg').click()),...Object.entries(PatchKit.SETS).flatMap(([n,set])=>[T2(n),h('div',{class:'locker'},set.map(p=>{const c=PatchKit.draw(p.spec),m=mk(160,160),k=160/Math.max(c.width,c.height),g=m.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,80-c.width*k/2,80-c.height*k/2,c.width*k,c.height*k);return h('button',{onclick:()=>add({id:uid(),type:'patch',name:p.name,spec:clone(p.spec),size:Math.round(doc.h*(p.spec.w>p.spec.h*2?.3:.32)),x:doc.w-doc.h*.2-15,y:doc.h*.78,r:0,op:100})},m,h('span',{},p.name))}))]),h('p',{class:'hint'},'Every patch can be relettered and recoloured after you add it.')]},
 layers(){const s=shot(),label=l=>({log:'Chatlog',patch:'Patch: '+l.name,title:'Title: '+(l.text||'empty'),image:'Image',redact:'Hidden area'})[l.type],mv=(l,d)=>{const a=s.layers,i=a.indexOf(l),j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];panel();touch()};
  return[h('div',{class:'row'},btn('Add chatlog',()=>{const l=newLog();l.y=doc.h/2;add(l);$('log').focus()}),btn('Add title',addTitle),btn('Add image',()=>$('fImg').click())),h('p',{class:'hint'},'Top of the list is the front.'),
  ...[...s.layers].reverse().map(l=>h('div',{class:'lay'},btn(label(l),()=>select(l.id),'n',{'aria-pressed':String(l.id===sel)}),btn('↑',()=>mv(l,1),'',{title:'Bring forward','aria-label':'Bring forward'}),btn('↓',()=>mv(l,-1),'',{title:'Send back','aria-label':'Send back'}),btn(l.hide?'Show':'Hide',()=>{l.hide=!l.hide;panel();touch()}),btn(l.lock?'Unlock':'Lock',()=>{l.lock=!l.lock;panel();touch()})))]}
};
const colorOr=(o,k,d,name)=>h('label',{},name,h('br'),h('input',{type:'color',value:o[k]||d,'aria-label':name,oninput:e=>{o[k]=e.target.value;touch()}}));
const wearProxy=s=>({get v(){return(s.wear??.25)*100},set v(x){s.wear=x/100}});
/* letter size works from the sizes held when the panel was drawn */
{const base=PANES.item;PANES.item=()=>{const l=layer(),out=base();if(l?.type==='patch'){const z0=l.spec.items.map(i=>i.z),inp=out.flatMap(e=>e.querySelectorAll?[...e.querySelectorAll('input[type=range]')]:[]).find(i=>i.min==='50'&&i.max==='150');if(inp){const o=inp.nextElementSibling;inp.oninput=()=>{o.textContent=inp.value+'%';l.spec.items.forEach((i,n)=>{if(!i.art)i.z=Math.round(z0[n]*inp.value/100)});touch()}}}return out}}
function addTitle(){add({id:uid(),type:'title',text:'Title',font:'bl',size:Math.round(doc.h*.12),color:'#e6e6e1',x:doc.w/2,y:doc.h*.2,r:0,edge:'both',thick:2,op:100})}
function resize(w,q){const a=w/doc.w,b=q/doc.h,k=Math.min(a,b);for(const s of doc.shots){if(s.photo){s.photo.x*=a;s.photo.y*=b}for(const l of s.layers){if(l.type==='log'){const right=l.align==='right';l.w=Math.min(l.w,w-30);if(l.bottom)l.y=q-(doc.h-l.y);else l.y=Math.min(l.y,q-40);l.x=right?w-15-l.w:l.align==='center'?(w-l.w)/2:clamp(l.x,0,w-l.w)}else{l.x*=a;l.y*=b;if(l.type==='redact'){l.w*=a;l.h*=b}else l.size=Math.max(8,Math.round(l.size*k))}}}doc.w=w;doc.h=q;for(const s of doc.shots)if(s.photo)holdPhoto(s.photo);touch()}
async function knockout(l){const im=imgs.get(l.img);if(!im)return;const c=mk(im.width,im.height),g=c.getContext('2d');g.drawImage(im,0,0);const d=g.getImageData(0,0,c.width,c.height),W=c.width,H=c.height,a=d.data,seen=new Uint8Array(W*H),st=[];
 /* flood in from every edge pixel, comparing with that edge's own colour */
 const at=i=>[a[i*4],a[i*4+1],a[i*4+2]],ref=at(0),near=i=>a[i*4+3]<8||Math.abs(a[i*4]-ref[0])+Math.abs(a[i*4+1]-ref[1])+Math.abs(a[i*4+2]-ref[2])<54;
 const push=i=>{if(!seen[i]&&near(i)){seen[i]=1;st.push(i)}};for(let x=0;x<W;x++){push(x);push((H-1)*W+x)}for(let y=0;y<H;y++){push(y*W);push(y*W+W-1)}
 while(st.length){const i=st.pop(),x=i%W;if(x)push(i-1);if(x<W-1)push(i+1);if(i>=W)push(i-W);if(i<W*(H-1))push(i+W)}
 let n=0;for(let i=0;i<W*H;i++)if(seen[i]){a[i*4+3]=0;n++}else{const x=i%W;let e=0;if(x&&seen[i-1])e++;if(x<W-1&&seen[i+1])e++;if(i>=W&&seen[i-W])e++;if(i<W*(H-1)&&seen[i+W])e++;if(e)a[i*4+3]=Math.min(a[i*4+3],e>1?90:160)}
 if(!n||n>W*H*.97)return toast('No plain background found around the edges.');g.putImageData(d,0,0);l.img=await addImg(await blobOf(c));touch();toast('Background removed.')}

/* left side */
const fmt=[['Censor','||','||'],['Italic','/','/'],['Action','*','*']];
$('fmt').append(...fmt.map(([n,a,b])=>btn(n,()=>wrap(a,b))),...Object.entries(TAGS).map(([n,c])=>btn('',()=>wrap(`{${n}}`,'{/}'),'sw',{style:`background:${c}`,title:'Colour selection '+n,'aria-label':'Colour selection '+n})),btn('Plain',()=>{const t=$('log'),s=t.value.slice(t.selectionStart,t.selectionEnd);if(!s)return toast('Select some text first.');put(bare(s).replace(/(?<![\w:/])\/(\S[^/\n]*)\/(?!\w)/g,'$1'))}));
function put(s){const t=$('log'),a=t.selectionStart;t.focus();t.setRangeText(s,a,t.selectionEnd,'select');logInput()}
function wrap(a,b){const t=$('log'),s=t.value.slice(t.selectionStart,t.selectionEnd);if(!s.trim())return toast('Select some text in the chatlog first.');put(s.split('\n').map(l=>{if(!l.trim())return l;const m=l.match(TIME);const p=m?m[0]:'';return p+a+l.slice(p.length)+b}).join('\n'))}
function logInput(){curLog().text=$('log').value;types();touch()}
$('log').oninput=logInput;
function syncLog(){const v=curLog().text;if($('log').value!==v)$('log').value=v;types()}
function types(){const n={};for(const s of doc.shots)for(const l of s.layers)if(l.type==='log')for(const x of l.text.split('\n'))if(x.trim()){const k=classify(x);n[k]=(n[k]||0)+1}
 const el=Object.keys(NAMES).filter(k=>n[k]).map(k=>btn('',()=>{const i=doc.mute.indexOf(k);i<0?doc.mute.push(k):doc.mute.splice(i,1);types();touch()},'chip',{'aria-pressed':String(!doc.mute.includes(k))}));
 Object.keys(NAMES).filter(k=>n[k]).forEach((k,i)=>el[i].append(h('i',{style:'background:'+COL[k]}),`${NAMES[k]} ${n[k]}`));$('types').replaceChildren(...(el.length?el:[h('span',{class:'hint'},'Nothing yet.')]))}
$('me').oninput=e=>{doc.me=e.target.value;types();touch()};$('ts').onchange=e=>{doc.time=e.target.checked;touch()};
$('tidy').onclick=()=>{const l=curLog(),a=l.text.split(/\r?\n/).filter(x=>x.trim()),out=a.filter((x,i)=>x.trim()!==(a[i-1]||'').trim());const d=l.text.split('\n').length-out.length;l.text=out.join('\n');syncLog();touch();toast(d?`Removed ${d} line${d>1?'s':''}.`:'Already tidy.')};
$('split').onclick=()=>{commit();const src=curLog(),n=clamp(Math.round(+$('per').value)||8,1,60),v=visible(src.text);if(v.length<=n)return toast(`Only ${v.length} visible line${v.length===1?'':'s'}, so one shot is enough.`);
 const{text,id,...st}=src,parts=[];for(let i=0;i<v.length;i+=n)parts.push(v.slice(i,i+n).join('\n'));
 const at=doc.cur;let over=0;parts.forEach((p,i)=>{let s=doc.shots[at+i];if(i&&s&&mainLog(s).text.trim()){s=newShot();doc.shots.splice(at+i,0,s);over++}else if(!s){s=newShot();s.grade=clone(shot().grade);doc.shots.push(s)}const l=i?mainLog(s):src;if(i)Object.assign(l,clone(st));l.text=p});
 refresh();commit();toast(`Split into ${parts.length} shots.`)};

/* film strip */
function film(){$('film').replaceChildren(...doc.shots.map((s,i)=>{const c=mk(1,1);thumb(c,s);return h('button',{class:'shot','aria-pressed':String(i===doc.cur),'aria-label':'Shot '+(i+1),onclick:()=>go(i)},c,h('span',{},i+1))}),h('div',{class:'acts'},btn('Add shot',()=>{const l=clone(mainLog());l.id=uid();l.text='';const s=newShot(l);s.grade=clone(shot().grade);doc.shots.splice(doc.cur+1,0,s);go(doc.cur+1);touch()}),
 btn('Duplicate',()=>{const s=clone(shot());s.id=uid();s.layers.forEach(l=>l.id=uid());doc.shots.splice(doc.cur+1,0,s);go(doc.cur+1);touch()}),
 btn('Move left',()=>mvShot(-1),'',{disabled:!doc.cur}),btn('Move right',()=>mvShot(1),'',{disabled:doc.cur>=doc.shots.length-1}),
 btn(doc.shots.length>1?'Delete shot':'Start over',()=>{if(doc.shots.length>1)doc.shots.splice(doc.cur,1);else doc.shots=[newShot()];go(Math.min(doc.cur,doc.shots.length-1));touch();toast('Removed. Undo brings it back.')})))}
const mvShot=d=>{const a=doc.shots,i=doc.cur;[a[i],a[i+d]]=[a[i+d],a[i]];go(i+d);touch()};
const big=mk(1,1);function thumb(c,s){const k=Math.min(1,204/doc.h);render(big,s,k);c.width=Math.round(136*doc.w/doc.h);c.height=136;c.style.width=c.width/2+'px';const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(big,0,0,c.width,c.height)}
let thT;function filmThumb(){clearTimeout(thT);thT=setTimeout(()=>{const c=$('film').children[doc.cur]?.querySelector('canvas');if(c&&!drag)thumb(c,shot())},250)}
function go(i){doc.cur=clamp(i,0,doc.shots.length-1);sel=null;if(tab==='item')tab='photo';refresh();save();$('film').children[doc.cur]?.scrollIntoView({block:'nearest',inline:'nearest'})}
function refresh(){$('me').value=doc.me;$('ts').checked=doc.time;syncLog();film();panel();paint();btns()}

/* files in */
async function photos(files){const f=[...files].filter(x=>x.type.startsWith('image/'));if(!f.length)return;commit();let i=doc.cur,n=0;
 for(const x of f){try{const id=await addImg(x);if(n){do i++;while(doc.shots[i]&&doc.shots[i].photo);if(!doc.shots[i]){const l=clone(mainLog());l.id=uid();l.text='';const s=newShot(l);s.grade=clone(shot().grade);doc.shots.push(s)}}doc.shots[i].photo={id,x:0,y:0,zoom:1,flip:false};n++}catch{toast(`${x.name||'That image'} could not be opened.`)}}
 if(n){refresh();touch();toast(n>1?`${n} screenshots placed, one per shot.`:'Screenshot placed.')}}
$('fPhoto').onchange=e=>{photos(e.target.files);e.target.value=''};
$('fImg').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const id=await addImg(f),im=imgs.get(id);add({id:uid(),type:'image',img:id,size:Math.round(Math.min(im.width,doc.w*.35)),x:doc.w/2,y:doc.h/2,r:0,mask:'none',border:0,bcol:'#d9d9d4',op:100})}catch{toast('That image could not be opened.')}};
addEventListener('dragover',e=>{e.preventDefault();stage.classList.add('drop')});addEventListener('dragleave',e=>{if(!e.relatedTarget)stage.classList.remove('drop')});
addEventListener('drop',async e=>{e.preventDefault();stage.classList.remove('drop');const f=[...e.dataTransfer.files],t=f.find(x=>/\.(txt|log)$/i.test(x.name));if(t){curLog().text=await t.text();syncLog();touch()}photos(f)});
addEventListener('paste',e=>{const f=[...e.clipboardData.files];if(f.length){e.preventDefault();photos(f)}});

/* files out */
const blobOf=(c,t='image/png',q)=>new Promise((r,j)=>c.toBlob(b=>b?r(b):j(new Error('too large')),t,q));
let hosted=null;const ready=window.claude?.use?window.claude.use('downloads').then(d=>hosted=d).catch(()=>{}):null;
async function saveFile(blob,name){if(ready){await ready;if(!hosted)throw Error('Downloads are not available here. Use Copy image.');return hosted.save({filename:name,data:blob})}const a=h('a',{href:URL.createObjectURL(blob),download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
const full=(s,k)=>{const c=mk(1,1);render(c,s,k);return c};
$('copy').onclick=async()=>{try{await navigator.clipboard.write([new ClipboardItem({'image/png':blobOf(full(shot(),1))})]);toast('Copied. Paste it into your post or Discord.')}catch{toast('This browser blocked the copy. Use Export instead.')}};
const CRC=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n});
async function zip(files){const parts=[],dir=[];let off=0;const u=(v,n)=>{const a=new Uint8Array(n);for(let i=0;i<n;i++)a[i]=v>>>8*i;return a},enc=new TextEncoder();
 for(const[name,blob]of files){const d=new Uint8Array(await blob.arrayBuffer()),n=enc.encode(name);let c=-1;for(const b of d)c=CRC[(c^b)&255]^c>>>8;c=~c>>>0;
  const head=[u(20,2),u(0,2),u(0,2),u(0,2),u(33,2),u(c,4),u(d.length,4),u(d.length,4),u(n.length,2),u(0,2)];parts.push(u(0x04034b50,4),...head,n,d);dir.push(u(0x02014b50,4),u(20,2),...head,u(0,2),u(0,2),u(0,2),u(0,4),u(off,4),n);off+=30+n.length+d.length}
 const size=dir.reduce((a,b)=>a+b.length,0);return new Blob([...parts,...dir,u(0x06054b50,4),u(0,4),u(files.length,2),u(files.length,2),u(size,4),u(off,4),u(0,2)],{type:'application/zip'})}
const ex={what:'one',type:'png',q:92,k:'1',gap:0};
const dlg=$('dlg');dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
async function make(){const k=+ex.k,mime='image/'+ex.type,e=ex.type==='jpeg'?'jpg':ex.type,q=ex.q/100;
 if(ex.what==='one')return[[`marauder-shot-${doc.cur+1}.${e}`,await blobOf(full(shot(),k),mime,q)]];
 if(ex.what==='tall'){const H=(doc.h*doc.shots.length+ex.gap*(doc.shots.length-1))*k;if(H>32000||H*doc.w*k>2.6e8)throw Error('That strip is too tall for one image. Use the normal size, or a ZIP.');const c=mk(doc.w*k,H),g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);doc.shots.forEach((s,i)=>g.drawImage(full(s,k),0,i*(doc.h+ex.gap)*k));return[[`marauder-scene.${e}`,await blobOf(c,mime,q)]]}
 const out=[];for(let i=0;i<doc.shots.length;i++)out.push([`shot-${String(i+1).padStart(2,'0')}.${e}`,await blobOf(full(doc.shots[i],k),mime,q)]);return out}
async function busy(b,f){b.disabled=true;try{await f()}catch(e){toast(e?.message||'That did not work.')}b.disabled=false}
$('export').onclick=()=>{if(doc.shots.length<2)ex.what='one';let key='';try{key=localStorage.getItem('mm360-imgbb')||''}catch{}
 const draw=()=>{const links=h('textarea',{rows:3,readOnly:true,hidden:true,'aria-label':'Forum code'}),k=h('input',{type:'password',value:key,autocomplete:'off',oninput:e=>{key=e.target.value.trim();try{key?localStorage.setItem('mm360-imgbb',key):localStorage.removeItem('mm360-imgbb')}catch{}}});
  dlg.replaceChildren(h('div',{class:'pane'},T2('Export'),pick('What to save',ex,'what',{one:'This shot',...(doc.shots.length>1?{all:`All ${doc.shots.length} shots, as a ZIP`,tall:'Whole scene as one tall image'}:{})},draw),
  h('div',{class:'row'},pick('File type',ex,'type',{png:'PNG, sharpest',jpeg:'JPG, smaller',webp:'WebP, smallest'},draw),pick('Size',ex,'k',{1:`Normal, ${doc.w} × ${doc.h}`,2:`Double, ${doc.w*2} × ${doc.h*2}`})),
  ex.type!=='png'&&slider('Quality',ex,'q',50,100,1,'%'),ex.what==='tall'&&slider('Gap',ex,'gap',0,40,1,'px'),
  btn('Save',e=>busy(e.target,async()=>{const f=await make();await saveFile(ex.what==='all'?await zip(f):f[0][1],ex.what==='all'?'marauder-scene.zip':f[0][0]);toast('Saved.')}),'red'),
  ...(ready?[]:[h('hr'),T2('Upload and get forum code'),h('p',{class:'hint'},'Sends the images to ImgBB, where anyone with the link can see them. Needs your own free key from api.imgbb.com, kept in this browser.'),h('label',{},'ImgBB key',k),
   btn('Upload to ImgBB',e=>busy(e.target,async()=>{if(!key)throw Error('Enter your ImgBB key first.');const got=[];for(const[n,b]of await make()){const f=new FormData();f.append('image',b,n);const r=await fetch('https://api.imgbb.com/1/upload?key='+encodeURIComponent(key),{method:'POST',body:f}),j=await r.json().catch(()=>({}));if(!r.ok||!j.data)throw Error('ImgBB said: '+(j.error?.message||r.status));got.push(`[img]${j.data.url}[/img]`);links.hidden=false;links.value=got.join('\n')}links.select();navigator.clipboard.writeText(links.value).then(()=>toast('Uploaded. Forum code copied.'),()=>toast('Uploaded. Copy the code below.'))})),links]),
  btn('Close',()=>dlg.close())))};draw();if(!dlg.open)dlg.showModal()};
$('help').onclick=()=>{dlg.replaceChildren(h('div',{class:'pane'},T2('How it works'),...['Drop in your screenshots. Several at once become one shot each.','Paste the chatlog on the left and enter your character’s name.','For a long scene, use Split into shots, then Export the lot as a ZIP or one tall image.'].map(s=>h('p',{style:'margin:0'},s)),
 T2('Text marks'),h('p',{style:'margin:0'},'||hidden|| censors, /word/ is italic, *action* turns purple inside speech, {red}word{/} colours. {#ff8800} works too.'),
 T2('Keys'),h('p',{style:'margin:0'},'Ctrl+Z and Ctrl+Y undo and redo. Ctrl+V pastes a screenshot. Ctrl+D duplicates. Delete removes. Arrows nudge, with Shift for 10px. Page Up and Page Down change shot. Hold Alt while dragging to stop snapping, or Shift while rotating for 15° steps.'),
 h('p',{class:'hint'},'Your work saves itself in this browser. Images only leave your computer if you use the ImgBB upload.'),btn('Close',()=>dlg.close(),'red')));dlg.showModal()};
$('undo').onclick=undo;$('redo').onclick=redo;
addEventListener('keydown',e=>{if(dlg.open)return;const typing=/^(TEXTAREA|SELECT)$/.test(e.target.tagName)||e.target.tagName==='INPUT'&&/text|number|password/.test(e.target.type),k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
 if(mod&&k==='z'){e.preventDefault();e.shiftKey?redo():undo();return}if(mod&&k==='y'){e.preventDefault();redo();return}
 if(typing)return;if(mod&&k==='d'){e.preventDefault();duplicate();return}
 if(k==='pagedown'||k==='pageup'){e.preventDefault();go(doc.cur+(k==='pagedown'?1:-1));return}
 if(k==='escape'){arm=null;select(null);return}
 const l=layer();if(!l)return;if(k==='delete'||k==='backspace'){e.preventDefault();removeSel();return}
 const d={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}[k];if(d&&e.target.type!=='range'){e.preventDefault();const n=e.shiftKey?10:1;l.x+=d[0]*n;l.y+=d[1]*n;touch()}});

/* ================= first run ================= */
function scene(){/* a drawn sample so the tool opens mid-use */
 const c=mk(1600,900),g=c.getContext('2d'),grad=(y0,y1,s)=>{const v=g.createLinearGradient(0,y0,0,y1);s.forEach(([p,q])=>v.addColorStop(p,q));return v};
 g.fillStyle=grad(0,600,[[0,'#17141f'],[.45,'#4a2130'],[.8,'#a83a2c'],[1,'#e79a55']]);g.fillRect(0,0,1600,620);
 const s=g.createRadialGradient(1020,560,20,1020,560,420);s.addColorStop(0,'#ffdf9e');s.addColorStop(.16,'#ffb765cc');s.addColorStop(1,'#ff7a3a00');g.fillStyle=s;g.fillRect(500,100,1100,520);
 const ridge=(col,y,a,f)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,900);for(let x=0;x<=1600;x+=8)g.lineTo(x,y-a*Math.abs(Math.sin(x*f)+.5*Math.sin(x*f*2.7+1)+.22*Math.sin(x*f*7)));g.lineTo(1600,900);g.fill()};
 ridge('#6b2a2b',585,95,.0042);ridge('#3a1a1f',600,58,.0067);
 g.fillStyle=grad(590,900,[[0,'#2c181a'],[1,'#0c0a0b']]);g.fillRect(0,590,1600,310);
 g.fillStyle=grad(592,900,[[0,'#4c3431'],[1,'#17151a']]);g.beginPath();g.moveTo(1000,592);g.lineTo(1040,592);g.lineTo(1500,900);g.lineTo(240,900);g.fill();
 g.fillStyle='#d9b36a';for(let i=0;i<9;i++){const a=(i/9)**2.2,b=((i+.5)/9)**2.2,y1=594+a*306,y2=594+b*306,X=y=>1020-(y-592)/308*150,w=y=>1+(y-592)/308*11;g.beginPath();g.moveTo(X(y1)-w(y1),y1);g.lineTo(X(y1)+w(y1),y1);g.lineTo(X(y2)+w(y2),y2);g.lineTo(X(y2)-w(y2),y2);g.fill()}
 g.strokeStyle=g.fillStyle='#120c10';let pv;for(const[x,k]of[[1580,1],[1360,.6],[1235,.37],[1160,.23],[1115,.15]]){const y=600+190*k*k,t=y-560*k;g.fillRect(x-6*k,t,12*k,y-t);g.fillRect(x-62*k,t+36*k,124*k,9*k);if(pv){g.lineWidth=1.5;for(const o of[-56,56]){g.beginPath();g.moveTo(pv[0]+o*pv[2],pv[1]+36*pv[2]);g.quadraticCurveTo((x+pv[0])/2,(t+pv[1])/2+64*k,x+o*k,t+36*k);g.stroke()}}pv=[x,t,k]}
 /* parked bikes */
 for(const[x,y,k]of[[700,742,.92],[470,790,1.22]]){g.save();g.translate(x,y);g.scale(k,k);g.fillStyle='#0009';g.beginPath();g.ellipse(0,60,185,13,0,0,7);g.fill();g.strokeStyle=g.fillStyle='#0b090b';g.lineCap=g.lineJoin='round';
  for(const X of[-108,122]){g.lineWidth=13;g.beginPath();g.arc(X,16,40,0,7);g.stroke();g.lineWidth=2;for(let i=0;i<9;i++){g.beginPath();g.moveTo(X,16);g.lineTo(X+38*Math.cos(i*.7),16+38*Math.sin(i*.7));g.stroke()}}
  g.lineWidth=8;g.beginPath();g.moveTo(122,16);g.lineTo(66,-92);g.lineTo(28,-104);g.stroke();g.lineWidth=11;g.beginPath();g.moveTo(-108,16);g.lineTo(60,30);g.stroke();
  g.fill(new Path2D('M-168 -14Q-150 -46 -108 -44L-60 -40Q-30 -22 0 -34L10 -52Q46 -66 74 -42L58 -20 46 34H-46L-62 -8-120 -30Q-150 -24 -168 -14Z'));g.lineWidth=9;g.beginPath();g.moveTo(-20,38);g.lineTo(-168,42);g.stroke();g.beginPath();g.arc(84,-62,15,0,7);g.fill();
  g.strokeStyle='#f0a05e';g.lineWidth=2.5;g.beginPath();g.moveTo(8,-54);g.quadraticCurveTo(46,-69,73,-45);g.moveTo(-150,-34);g.quadraticCurveTo(-128,-47,-104,-45);g.moveTo(26,-107);g.lineTo(64,-95);g.stroke();for(const X of[-108,122]){g.beginPath();g.arc(X,16,46,-1.5,-.35);g.stroke()}g.restore()}
 return c}
const SAMPLE=`[21:14:02] * Wade Mercer kills the engine and leans the bike onto its stand.
[21:14:09] Wade Mercer says: You're late. *checks his watch* Road closed or cold feet?
[21:14:18] Tommy Hale says: Had a tail out of ||Sandy Shores||. Lost it by the wind farm.
[21:14:25] (( Tommy Hale: brb one sec ))
[21:14:33] Wade Mercer says [low]: Then keep your voice /down/.
[21:14:41] * Tommy Hale pulls a folded patch from inside his cut.
[21:14:50] Tommy Hale whispers: They voted. It's yours.
[21:14:58] * The desert goes quiet. (( Wade Mercer ))`;
async function boot(){
 let ok=false;try{const s=await dbGet('doc','cur');if(s){doc=JSON.parse(s);const ids=new Set;for(const x of doc.shots){if(x.photo)ids.add(x.photo.id);for(const l of x.layers)if(l.img)ids.add(l.img)}for(const id of ids){const b=await dbGet('img',id);if(b)await loadImg(id,b).catch(()=>{})}ok=true}}catch{doc=fresh()}
 if(!ok){doc=fresh();doc.me='Wade Mercer';const s=shot(),l=mainLog();l.text=SAMPLE;l.size=17;l.w=760;s.photo={id:await addImg(await blobOf(scene())),x:0,y:0,zoom:1,flip:false};s.grade.vig=35;s.grade.grain=14;
  const p=PatchKit.SETS.Diamonds[0];s.layers.push({id:uid(),type:'patch',name:p.name,spec:clone(p.spec),size:250,x:1150,y:560,r:0,op:100})}
 doc.cur=clamp(doc.cur||0,0,doc.shots.length-1);last=core();refresh();
 await Promise.allSettled([...PatchKit.fonts,'400 20px Roboto','700 20px Roboto'].map(f=>document.fonts.load(f)));PatchKit.clear();refresh()}
addEventListener('pagehide',()=>{if(commitT)commit()});
boot();
}
