// 福岡旅遊手冊：分頁、每日行程、行李清單。純靜態網站，清單和地址只存在各自的手機（localStorage）。
import {PHOTO,PLAN,G,SUM,HOME_Q,MARK,BACK,MAP,LANDMARK,MAPNOTE} from './data.js?v=12261517';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const ME=['阿QQ','阿蛋蛋'],DAYS=PLAN.map(x=>x[0]);
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const mapUrl=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);

// ---------- 分頁 ----------
const PAGES=['flight','days','pack','more'];
function route(){let h=location.hash.slice(1);let p=PAGES.includes(h)?h:null,anchor=null;
 if(!p&&h.startsWith('m-')){p='more';anchor=h}if(!p){p=store.get('fk-page','days');if(!PAGES.includes(p))p='days'}
 for(const id of PAGES)$(id).hidden=id!==p;document.querySelectorAll('#tabs a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+p));
 store.set('fk-page',p);if(anchor)$(anchor)?.scrollIntoView();else if(PAGES.includes(h))scrollTo({top:document.querySelector('header').offsetHeight-(innerWidth>=760?0:0)})}
addEventListener('hashchange',route);

// ---------- 民宿地址（共享） ----------
const HK='fk-home';let info={home:store.get(HK,'')};
function showHome(){const a=info.home||'';document.querySelectorAll('.addr').forEach(x=>x.textContent=a||MARK);
 document.querySelectorAll('.hint').forEach(x=>x.textContent=a?'民宿地址（只存在這支手機）':'到「航班住宿」貼上民宿地址，這裡就會顯示。');$('homeMap').hidden=!a;if(a)$('homeMap').href=mapUrl(a);
 if(document.activeElement!==$('ha')&&!$('ha').value)$('ha').value=a}

// ---------- 每日行程 ----------
const MODE=r=>{const n=r[1];if(/計程車/.test(n))return'計程車';if(/新幹線/.test(n))return'新幹線';if(/渡輪/.test(n))return'渡輪';if(/巴士/.test(n))return'巴士';if(/起飛/.test(n))return'飛機';if(/機場|登機門/.test(n))return'機場';if(/宮地濱→/.test(n))return'步行或計程車';if(/福間站→/.test(n))return'計程車或巴士';return'電車'};
const mins=t=>{const[h,m]=t.split(':');return h*60+ +m},dur=m=>m>=60?`${Math.floor(m/60)} 小時${m%60?` ${m%60} 分`:''}`:`${m} 分`;
const FOOD=/早餐|午餐|晚餐|下午茶|點心|咖啡|拉麵|鰻魚|一蘭|MILKHALL|華味鳥|牛舌|天ぷら|COFFEE|冰淇淋|石原牛|小吃/;
const STAY={13:'民宿',14:'民宿',15:'民宿',16:'民宿',17:'民宿'};

// ---------- 每日小地圖（示意圖，不載入外部地圖） ----------
const CATC={eat:'#e3a300',pic:'#3a9358',buy:'#f2602b',etc:'#a8968c'};
function miniMap(d,rows,catOf){
 const pts=rows.map(r=>({r,k:d+'-'+r[0],m:MAP[d+'-'+r[0]]})).filter(x=>x.m);
 if(pts.length<2)return'';
 const near=pts.length>3?[]:LANDMARK.filter(([a,o,,w])=>!w&&pts.some(p=>Math.hypot(p.m[0]-a,(p.m[1]-o)*0.83)<0.012));
 const la=pts.map(p=>p.m[0]).concat(near.map(x=>x[0])),lo=pts.map(p=>p.m[1]).concat(near.map(x=>x[1]));let a0=Math.min(...la),a1=Math.max(...la),o0=Math.min(...lo),o1=Math.max(...lo);
 const k=Math.cos(a0*Math.PI/180),W=340,P=30;
 let sx=(o1-o0)*k||0.002,sy=(a1-a0)||0.002;const sc=Math.min((W-2*P*2.4)/sx,(230-2*P)/sy),H=Math.max(150,Math.round(sy*sc+2*P));
 const cx=(o0+o1)/2,cy=(a0+a1)/2,X=o=>W/2+(o-cx)*k*sc,Y=a=>H/2-(a-cy)*sc;
 const boxes=[],put=(x,y,t,size)=>{const w=t.length*size*0.95+4,h=size+4;
  for(const [dx,dy,anc] of [[9,4,'start'],[-9,4,'end'],[0,-11,'middle'],[0,19,'middle'],[8,-6,'start'],[-8,-6,'end'],[8,15,'start'],[-8,15,'end']]){const bx=anc==='start'?x+dx:anc==='end'?x+dx-w:x-w/2,by=y+dy-size;
   if(bx<1||bx+w>W-1||by<1||by+h>H-1)continue;if(boxes.some(b=>bx<b[0]+b[2]&&b[0]<bx+w&&by<b[1]+b[3]&&b[1]<by+h))continue;boxes.push([bx,by,w,h]);return{x:x+dx,y:y+dy,anc}}
  return null};
 pts.forEach(p=>{p.x=X(p.m[1]);p.y=Y(p.m[0]);boxes.push([p.x-8,p.y-8,16,16])});
 const dl=pts.map(p=>put(p.x,p.y,p.m[2],12));
 const lm=LANDMARK.filter(([a,o])=>{const x=X(o),y=Y(a);return x>10&&x<W-10&&y>10&&y<H-10&&!pts.some(p=>Math.hypot(p.m[0]-a,p.m[1]-o)<0.0015)}).map(([a,o,t,w])=>{const x=X(o),y=Y(a);if(w){const l=put(x,y-4,t,11);return l?`<text x="${l.x}" y="${l.y}" text-anchor="${l.anc}" class="wt">${t}</text>`:''}const l=put(x,y,t,11);return`<rect x="${x-3.5}" y="${y-3.5}" width="7" height="7" fill="#cbbab1"/>${l?`<text x="${l.x}" y="${l.y}" text-anchor="${l.anc}" class="lm">${t}</text>`:''}`}).join('');
 const line=pts.map(p=>`${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
 const dots=pts.map((p,i)=>{const c=CATC[catOf(p.r)]||CATC.etc,l=dl[i];return`<g class="pin" data-go="s${p.k.replace(':','')}" role="button" tabindex="0" aria-label="第 ${i+1} 站 ${esc(p.m[2])}"><circle cx="${p.x}" cy="${p.y}" r="17" fill="transparent"/><circle cx="${p.x}" cy="${p.y}" r="8" fill="${c}"/><text x="${p.x}" y="${p.y+4}" text-anchor="middle" class="n">${i+1}</text>${l?`<text x="${l.x}" y="${l.y}" text-anchor="${l.anc}" class="lb">${esc(p.m[2])}</text>`:''}</g>`}).join('');
 return`<figure class="mini"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="今天各站的相對位置">${lm}<polyline points="${line}" fill="none" stroke="#c9b6ab" stroke-width="2" stroke-dasharray="4 4"/>${dots}</svg><figcaption>示意圖，只看方向和遠近${MAPNOTE[d]?`。${MAPNOTE[d]}`:''}</figcaption></figure>`;
}

// 相鄰兩站都不是交通卡、都有座標時，算概略走路時間（直線距離 ×1.2，每分鐘 80 公尺）
const walkMin=(a,b)=>{const R=6371000,t=Math.PI/180,dl=(b[0]-a[0])*t,dn=(b[1]-a[1])*t,h=Math.sin(dl/2)**2+Math.cos(a[0]*t)*Math.cos(b[0]*t)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))*1.2/80};
function walkRow(prev,cur,d){const A=MAP[d+'-'+prev[0]],B=MAP[d+'-'+cur[0]];if(prev[4]===2||cur[4]===2||!A||!B)return'';
 const m=walkMin(A,B),txt=m<=3?'就在旁邊，走路 1–3 分鐘':m>25?`走路約 ${Math.ceil(m/5)*5} 分鐘，也可以搭計程車`:`走路約 ${Math.ceil(m/5)*5} 分鐘`;
 return`<li class="walk"><span></span><p>🚶 ${txt}</p></li>`}
let day=null;
function today(){const n=new Date();return n.getFullYear()===2027&&n.getMonth()===0&&DAYS.includes(n.getDate())?n.getDate():null}
function dayBar(){$('dayBar').innerHTML=PLAN.map(([d,w,t])=>`<button type="button" role="tab" data-d="${d}" aria-selected="${d===day}">1/${d} 週${w}<small>${today()===d?'今天':t.split('、')[0]}</small></button>`).join('')}
function renderDay(){
 const [d,w,title,rows,note]=PLAN.find(x=>x[0]===day),s=SUM[d],now=today()===day?new Date().getHours()*60+new Date().getMinutes():-1;
 const catOf=r=>{const n=r[1];return r[4]===2?'go':FOOD.test(n)?'eat':PHOTO[d+'-'+r[0]]?'pic':r[4]===1?'buy':'etc'};
 const li=rows.map((r,ri)=>{const [time,name,desc,q,kind=0]=r,key=d+'-'+time,g=G[key]||{},ph=PHOTO[key],mv=kind===2;
  const cat=catOf(r);
  const md=mv?MODE(r):'',tags=[md&&!name.includes(md)?`<span class="tag m">${md}</span>`:'',ph&&cat!=='pic'?'<span class="tag p">必拍</span>':''].join('');
  const list=(g.t||g.p||[]).map(x=>`<li>${x}</li>`).join(''),photo=ph?`<p class="ph">📷 ${esc(ph[0])}</p><ul>${ph[1].map(x=>`<li>${x}</li>`).join('')}</ul>${ph[2]?`<p class="ex"><a href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(ph[2])}" target="_blank" rel="noopener">看別人拍的範例照片</a></p>`:''}`:'';
  const addr=BACK.includes(key)?`<div class="say"><b class="addr"></b><p class="hint"></p></div>`:'';
  const map=q&&(q!==HOME_Q||info.home)?`<a class="map" href="${mapUrl(q===HOME_Q?info.home:q)}">地圖</a>`:'';
  const more=list||photo?`<details><summary>${mv?'怎麼搭':'細節'}</summary>${list?`<${g.t?'ol':'ul'}>${list}</${g.t?'ol':'ul'}>`:''}${photo}</details>`:'';
  return(ri?walkRow(rows[ri-1],r,d):'')+`<li id="s${key.replace(':','')}"><time>${time}</time><div class="stop c-${cat}">${tags?`<div class="tags">${tags}</div>`:''}<h4>${name}</h4><p>${desc}</p>${addr}${more||map?`<div class="row">${more}${map}</div>`:''}</div></li>`}).join('');
 $('dayBody').innerHTML=`<div class="dhead"><h3>1/${d} 週${w}　${title}</h3><div class="facts"><span>${d===13?'12:15 到桃園機場':s[0]}</span><span>帶 <b>${s[2]}</b></span></div></div><p class="legend"><span class="c-eat">吃飯</span><span class="c-go">交通</span><span class="c-pic">拍照景點</span><span class="c-buy">購物</span></p>${miniMap(d,rows,catOf)}<ol class="tl">${li}</ol>${STAY[d]?`<div class="night"><span>今晚住</span><b>${STAY[d]}</b><a href="#flight" style="color:#fff;margin-left:auto">看地址</a></div>`:''}${note?`<details class="note"><summary>當天注意</summary><p>${note}</p></details>`:''}`;
 showHome();
 if(now>=0){const cur=[...rows].reverse().find(r=>mins(r[0])<=now);if(cur)document.getElementById('s'+(d+'-'+cur[0]).replace(':',''))?.scrollIntoView({block:'center'})}
}
// 點小地圖的號碼，跳到那張卡片，邊框加粗
function goCard(id){const el=document.getElementById(id);if(!el)return;el.scrollIntoView({behavior:'smooth',block:'center'});document.querySelectorAll('.stop.picked').forEach(x=>x.classList.remove('picked'));el.querySelector('.stop')?.classList.add('picked')}
$('dayBody').addEventListener('click',e=>{const g=e.target.closest('.pin');if(g)goCard(g.dataset.go)});
$('dayBody').addEventListener('keydown',e=>{const g=e.target.closest('.pin');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();goCard(g.dataset.go)}});
function pickDay(d){day=d;store.set('fk-day',d);dayBar();renderDay()}
$('dayBar').addEventListener('click',e=>{const b=e.target.closest('button');if(b)pickDay(+b.dataset.d)});
$('dayBar').addEventListener('keydown',e=>{if(!/Arrow(Left|Right)/.test(e.key))return;const i=DAYS.indexOf(day)+(e.key==='ArrowRight'?1:-1);if(DAYS[i]){pickDay(DAYS[i]);$('dayBar').querySelector('[aria-selected=true]').focus()}});

// 拍照清單
$('shots').innerHTML=PLAN.flatMap(([d,,,rows])=>rows.filter(r=>PHOTO[d+'-'+r[0]]).map(r=>`<li><button type="button" data-shot="${d}-${r[0]}"><b>1/${d}<br>${r[0]}</b><span><strong>${esc(PHOTO[d+'-'+r[0]][0])}</strong><small>${r[1]}</small></span></button></li>`)).join('');
$('shots').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const[d,t]=b.dataset.shot.split('-');pickDay(+d);location.hash='days';setTimeout(()=>document.getElementById('s'+d+'-'+t.replace(':',''))?.scrollIntoView({block:'start'}),80)});

// ---------- 民宿地址（存在這支手機） ----------
$('hf').addEventListener('submit',e=>{e.preventDefault();info.home=$('ha').value.trim();store.set(HK,info.home);showHome();renderDay();$('hm').textContent=info.home?'已儲存在這支手機。旅伴要在自己的手機再貼一次。':'已清除，改回附近的地標。'});

// ---------- 行李（存在這支手機） ----------
const GROUPS=[['todo','出發前要辦'],['bag','行李'],['buy','要買的']],PK='fk-pack2';
const START=[['t-stay','todo','其他','訂民宿，先看取消規定和住宿稅'],['t-yufu','todo','其他','看 KKday 憑證：1/16 由布院之森怎麼取票'],['t-kuma','todo','其他','截圖 1/16 回程巴士的樂天訂位畫面'],['t-boat','todo','其他','1/17 門司港：出發前查 JR 班次和藍翼門司開合時間'],['t-taxi','todo','其他','裝好叫車 App（GO 或 Uber）並綁信用卡'],['t-suica','todo','其他','iPhone 錢包開 Suica'],['t-vjw','todo','其他','填 Visit Japan Web'],['t-bag','todo','其他','查機票的託運行李額度'],['t-hoka','todo','其他','決定 HOKA 型號和尺寸'],
 ['k-passport','bag','證件','護照'],['k-yen','bag','錢與票券','日圓現金和零錢'],['k-coat','bag','衣物','防風外套'],['k-shoes','bag','衣物','好走的鞋'],['k-power','bag','電子產品','行動電源'],
 ['b-hoka','buy','其他','HOKA 鞋'],['b-tiger','buy','其他','鬼塚虎（Onitsuka Tiger）'],['b-niko','buy','其他','niko and ... 衣服、雜貨'],['b-kastane','buy','其他','Kastane 女裝'],['b-aesop','buy','其他','Aesop'],['b-hm','buy','其他','HUMAN MADE'],['b-beams','buy','其他','BEAMS'],['b-shiro','buy','其他','SHIRO 香水'],['b-incense','buy','其他','Kayuragi 金木犀線香（38404）'],['b-drug','buy','其他','藥妝'],['b-clothes','buy','其他','冬季服飾、其他鞋子'],['b-gift','buy','其他','伴手禮']].map(([id,group,cat,text],i)=>({id,group,cat,text,owner:'兩人',done:false,at:i}));
let items=store.get(PK,null);if(!Array.isArray(items)){items=START;const prev=store.get('fk-pack',null);if(Array.isArray(prev)){const done=new Set(prev.filter(x=>x.done).map(x=>x.id));items=START.map(x=>({...x,done:done.has(x.id)})).concat(prev.filter(x=>x.id.startsWith('m-')))}else{const have=new Set(items.map(x=>x.id));const add=START.filter(x=>!have.has(x.id));const ids=new Set(START.map(x=>x.id));items=items.filter(x=>ids.has(x.id)||x.id.startsWith('m-')).concat(add)}}
// 舊版網頁勾過的項目帶過來
const old=store.get('fukuoka-2027',null);if(old?.done&&!store.get(PK,null))for(const x of items)if(old.done[x.id])x.done=true;
let editP=null;const keep=()=>store.set(PK,items);
$('pOwner').innerHTML=['兩人','阿QQ','阿蛋蛋'].map(p=>`<option>${p}</option>`).join('');
function renderPack(){$('pList').innerHTML=GROUPS.map(([g,n])=>{const L=items.filter(x=>x.group===g).sort((a,b)=>(a.cat||'').localeCompare(b.cat||'')||(a.at||0)-(b.at||0)),done=L.filter(x=>x.done).length;
 return`<div class="card pk"><h3>${n}<span>${done}/${L.length}</span></h3>${L.length?`<ul>${L.map(x=>`<li><label><input type="checkbox" data-pc="${esc(x.id)}"${x.done?' checked':''}><span>${esc(x.text)}<small>${g==='bag'?esc(x.cat)+'・':''}${esc(x.owner||'兩人')}</small></span></label><button type="button" data-pe="${esc(x.id)}">修改</button><button type="button" data-pd="${esc(x.id)}">刪除</button></li>`).join('')}</ul>`:'<p class="small">還沒有項目。</p>'}</div>`}).join('')+'<p class="small"><button type="button" id="pReset">恢復預設清單</button></p>'}
function resetP(){editP=null;$('pfTitle').textContent='新增項目';$('pf').querySelector('.go').textContent='新增';$('pCancel').hidden=true;$('pText').value=''}
$('pf').addEventListener('submit',e=>{e.preventDefault();const t=$('pText').value.trim();if(!t)return;const x={text:t,group:$('pGroup').value,cat:$('pCat').value,owner:$('pOwner').value};
 if(editP)Object.assign(editP,x);else items.push({id:'m-'+Date.now(),done:false,at:Date.now(),...x});keep();renderPack();resetP()});
$('pCancel').addEventListener('click',resetP);
$('pList').addEventListener('change',e=>{const x=items.find(x=>x.id===e.target.dataset.pc);if(x){x.done=e.target.checked;keep();renderPack()}});
$('pList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='pReset'){if(b.textContent!=='確定恢復？勾選會清空'){b.textContent='確定恢復？勾選會清空';return}items=START.map(x=>({...x,done:false}));keep();renderPack();return}
 if(b.dataset.pd){if(b.textContent!=='確定刪除'){b.textContent='確定刪除';setTimeout(()=>b.isConnected&&(b.textContent='刪除'),4000);return}items=items.filter(x=>x.id!==b.dataset.pd);keep();renderPack()}
 if(b.dataset.pe){const x=items.find(x=>x.id===b.dataset.pe);if(!x)return;editP=x;$('pText').value=x.text;$('pGroup').value=x.group;$('pCat').value=x.cat||'其他';$('pOwner').value=x.owner||'兩人';$('pfTitle').textContent='修改項目';$('pf').querySelector('.go').textContent='儲存修改';$('pCancel').hidden=false;$('pf').scrollIntoView({block:'start'})}});

// 開始
pickDay(today()||store.get('fk-day',13));route();showHome();$('ha').value=info.home;renderPack();
