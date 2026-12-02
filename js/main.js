(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const fmt=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,"."); // separatore anche a 4 cifre: 2.300
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function big(n){ // formato compatto italiano
  if(n>=1e9) return (n/1e9).toLocaleString("it-IT",{maximumFractionDigits:2})+" mld";
  if(n>=1e6) return (n/1e6).toLocaleString("it-IT",{maximumFractionDigits:1})+" mln";
  if(n>=1e4) return Math.round(n/1e3).toLocaleString("it-IT")+" mila";
  return fmt(n);
}
AN.util={$, $$, fmt, big, clamp, reduced};

/* ---------- barra, indice laterale dei capitoli, "prosegui" ---------- */
const nav=$("#nav"), prog=$("#progress");
const chaps=$$("section").filter(s=>$(".chap",s)).map(s=>({el:s,id:s.id,n:$(".chap-n",s).textContent,t:$(".chap-t",s).textContent}));
const rail=document.createElement("nav"); rail.className="rail"; rail.setAttribute("aria-label","Capitoli");
rail.innerHTML=chaps.map(c=>`<a href="#${c.id}"><span class="t">${c.t}</span><span class="n">${c.n}</span></a>`).join("");
document.body.appendChild(rail);
const links=$$("a",rail);
chaps.forEach((c,i)=>{ const nx=chaps[i+1]; if(!nx) return;
  const a=document.createElement("a"); a.className="next"; a.href="#"+nx.id;
  a.innerHTML=`<span>Prosegui</span><b>${nx.n} · ${nx.t}</b><i aria-hidden="true">↓</i>`;
  $(".wrap",c.el).appendChild(a); });
function onScroll(){
  const y=scrollY, h=document.documentElement.scrollHeight-innerHeight;
  prog.style.width=(h>0?y/h*100:0)+"%";
  let cur=-1; chaps.forEach((c,i)=>{ if(c.el.getBoundingClientRect().top<innerHeight*.45) cur=i; });
  links.forEach((a,i)=>a.classList.toggle("on",i===cur));
}
addEventListener("scroll",onScroll,{passive:true}); onScroll();

/* le sigle delle fonti portano all'elenco completo */
document.addEventListener("click",e=>{const s=e.target.closest(".src"); if(s&&!s.closest("#fonti")) $("#fonti").scrollIntoView({behavior:reduced?"auto":"smooth"});});

/* ---------- reveal + once-callbacks ---------- */
const onceMap=new Map();
const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting) return;
  e.target.classList.add("in");
  const cb=onceMap.get(e.target); if(cb){cb();onceMap.delete(e.target);}
  io.unobserve(e.target);
}),{threshold:.15});
$$(".reveal").forEach(el=>io.observe(el));
function whenVisible(el,cb){ onceMap.set(el,cb); io.observe(el); }
AN.util.whenVisible=whenVisible;

/* ---------- counters ---------- */
$$("[data-count]").forEach(el=>{
  const to=+el.dataset.count, dec=+(el.dataset.dec||0), pre=el.dataset.prefix?el.dataset.prefix.replace("&gt;",">"):"", suf=el.dataset.suffix||"";
  const run=()=>{const t0=performance.now(),D=reduced?1:1600;
    (function step(t){const p=clamp((t-t0)/D), e=1-Math.pow(1-p,3);
      el.textContent=pre+(to*e).toLocaleString("it-IT",{minimumFractionDigits:dec,maximumFractionDigits:dec})+suf;
      if(p<1) requestAnimationFrame(step);})(t0);};
  whenVisible(el,run);
});

/* ---------- apertura: una riga del 1340 percorre la filiera ----------
   carta → scansione → trascrizione → traduzione → archivio.
   Tutto è funzione del tempo: nessuno stato accumulato, quindi regge a qualsiasi frequenza di fotogrammi. */
(function hero(){
  const c=$("#heroCanvas"); if(!c) return; const ctx=c.getContext("2d");
  const INK="#1b1814", RED="#9b2c1f", RULE="#cfc3ab", MUTE="#6a5f51";
  // [scrittura abbreviata dell'originale, trascrizione sciolta, traduzione]
  const LINES=[
    ["In xp̄i noīe amen. Anno eiusdē M°CCC°XL°,","In Christi nomine, amen. Anno eiusdem MCCCXL,","Nel nome di Cristo, amen. Nell'anno 1340,"],
    ["inditiōe octaua, die nono mēsis marcij,","inditione octava, die nono mensis marcii,","ottava indizione, il nono giorno di marzo,"],
    ["tp̄re illr̄is et magnifici dñi","tempore illustris et magnifici domini","al tempo dell'illustre e magnifico signore"],
    ["Bartholomei Gradonico ducis Veneciarū.","Bartholomei Gradonico ducis Veneciarum.","Bartolomeo Gradenigo, doge dei Veneziani."],
    ["Liber partiū captarū in cōsilio rogatorū.","Liber partium captarum in consilio rogatorum.","Libro delle delibere approvate in Senato."],
    ["Cū Ricardus Malatesta de Florēcia","Cum Ricardus Malatesta de Florencia","Poiché Riccardo Malatesta di Firenze,"],
    ["habitator Iustinopolis, habitauerit","habitator Iustinopolis, habitaverit","abitante di Capodistria, vi ha abitato"],
    ["cū sua familia iā annis XXVIII,","cum sua familia iam annis XXVIII,","con la sua famiglia già da ventotto anni,"],
    ["uadit pars q̄d nō includat̄ in processu.","vadit pars quod non includatur in processu.","si delibera che non sia incluso nel processo."],
    ["Et sic scribat̄.","Et sic scribatur.","E così si scriva."]
  ];
  const FAM=['"IM Fell DW Pica",Georgia,serif','"IBM Plex Mono",ui-monospace,monospace','"Newsreader",Georgia,serif'];
  const HEAD=["I · Carta","II · Trascrizione","III · Traduzione","IV · Archivio"];
  // tempi (secondi) di una riga
  const WR=1.1, SC=.9, FL=1.05, ST=1.7, HOLD=2.6, WIPE=.7;
  const A=WR+.15, B=A+FL+SC+.45, E=B+FL+SC+.35, FILL=E+1.0;
  const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2, h1=j=>{const v=Math.sin(j*12.9898)*43758.5453;return v-Math.floor(v);};
  let W,H,dpr,G,pages=[],page=0,done=0,start=0;

  const oc=document.createElement("canvas"), ox=oc.getContext("2d",{willReadFrequently:true});
  function sample(text,font,size,max){ // punti della forma delle lettere, da sinistra a destra
    ox.font=font; const w=Math.ceil(ox.measureText(text).width)+6, h=Math.ceil(size*2.4);
    oc.width=w; oc.height=h; ox.font=font; ox.fillStyle="#000"; ox.fillText(text,3,size*1.6);
    const d=ox.getImageData(0,0,w,h).data; let pts=[];
    for(let y=0;y<h;y+=3) for(let x=0;x<w;x+=3) if(d[(y*w+x)*4+3]>110) pts.push([x-3,y-size*1.6]);
    pts.sort((a,b)=>a[0]-b[0]);
    if(pts.length>max){ const k=pts.length/max; pts=Array.from({length:max},(_,i)=>pts[Math.floor(i*k)]); }
    return {pts,w:w-6};
  }
  function layout(){
    const wide=W>=820, left=Math.max(0,(W-1180)/2)+(W<=520?18:28), right=W-left, IW=right-left;
    const R=wide?5:3, head=30, cols=[];
    let rowH, arch, max;
    if(wide){
      const aw=Math.min(150,IW*.13), gap=44, cw=(IW-aw-gap*3)/3;
      rowH=(H-head-8)/R;
      for(let k=0;k<3;k++) cols.push({x:left+k*(cw+gap),y:head,w:cw});
      arch={x:right-aw,y:head+14,w:aw,h:H-head-28};
      max=[19,13.5,20];
    }else{
      rowH=26; const band=head+R*rowH+16;
      for(let k=0;k<3;k++) cols.push({x:left,y:k*band+head,w:IW});
      arch={x:left,y:3*band+head+12,w:IW,h:H-(3*band+head+12)-6};
      max=[16,11.5,16.5];
    }
    // corpo dei tre caratteri: il più grande che fa stare la riga più lunga nella colonna
    const size=max.map((m,k)=>{ ctx.font=`${k===2?"italic ":""}100px ${FAM[k]}`; let w=0; LINES.forEach(l=>w=Math.max(w,ctx.measureText(l[k]).width)); return Math.min(m,Math.floor(cols[k].w/w*100*10)/10); });
    const font=size.map((s,k)=>`${k===2?"italic ":""}${s}px ${FAM[k]}`);
    const cell=wide?9:8, pitch=cell+4, nx=Math.max(1,Math.floor((arch.w+4)/pitch)), ny=Math.max(1,Math.floor((arch.h+4)/pitch));
    G={wide,left,right,R,head,rowH,cols,arch,size,font,cell,pitch,nx,ny,cells:nx*ny,base:Math.floor(nx*ny*.34)};
    pages=[]; for(let i=0;i<LINES.length;i+=R) pages.push(LINES.slice(i,i+R));
    const cap=wide?230:150;
    pages=pages.map(pg=>pg.map(l=>{ const s=l.map((t,k)=>sample(t,font[k],size[k],cap));
      const pair=(a,b)=>a.pts.map((p,j)=>[p,b.pts[Math.min(b.pts.length-1,Math.floor(j/a.pts.length*b.pts.length))]]);
      return {t:l,w:s.map(x=>x.w),f1:pair(s[0],s[1]),f2:pair(s[1],s[2])}; }));
  }
  const dur=()=>(pages[page].length-1)*ST+FILL+.6+HOLD;
  const base=(k,i)=>G.cols[k].y+i*G.rowH+Math.round(G.rowH*.66);
  const cellXY=n=>{const i=n%G.cells;return [G.arch.x+(i%G.nx)*G.pitch,G.arch.y+Math.floor(i/G.nx)*G.pitch];};

  function label(txt,x,y,align){ ctx.font=`500 10px ${FAM[1]}`; ctx.textAlign=align||"left"; if("letterSpacing" in ctx) ctx.letterSpacing="1.6px"; ctx.fillText(txt.toUpperCase(),x,y); if("letterSpacing" in ctx) ctx.letterSpacing="0px"; ctx.textAlign="left"; }
  function hline(y,x0,x1,col){ ctx.fillStyle=col; ctx.fillRect(x0,Math.round(y),x1-x0,1); }
  function vline(x,y0,y1,col){ ctx.fillStyle=col; ctx.fillRect(Math.round(x),y0,1,y1-y0); }
  function cross(x,y){ ctx.fillStyle=INK; ctx.fillRect(Math.round(x)-4,Math.round(y),9,1); ctx.fillRect(Math.round(x),Math.round(y)-4,1,9); }

  function structure(){
    const {wide,cols,R,rowH,head,left,right,arch}=G;
    hline(0,0,W,INK);
    if(wide){
      hline(head,0,W,INK);
      for(let i=1;i<=R;i++) hline(head+i*rowH,0,arch.x-22,RULE);
      for(let k=1;k<3;k++){ const x=cols[k].x-22; vline(x,head,H,RULE); cross(x,head); }
      vline(arch.x-22,head,H,RULE); cross(arch.x-22,head);
      ctx.fillStyle=MUTE; cols.forEach((c,k)=>label(HEAD[k],c.x,head-11)); label(HEAD[3],arch.x,head-11);
      ctx.font=`10px ${FAM[1]}`; for(let i=0;i<R;i++){ if(left>46) { ctx.textAlign="right"; ctx.fillText(String(done+i+1).padStart(2,"0"),left-14,base(0,i)); ctx.textAlign="left"; } }
    }else{
      cols.forEach((c,k)=>{ hline(c.y,0,W,k?RULE:INK); if(k) hline(c.y-head,0,W,INK); ctx.fillStyle=MUTE; label(HEAD[k],c.x,c.y-11);
        for(let i=1;i<=R;i++) hline(c.y+i*rowH,left,right,RULE); });
      hline(arch.y-12-head,0,W,INK); hline(arch.y-12,0,W,RULE); ctx.fillStyle=MUTE; label(HEAD[3],arch.x,arch.y-23);
    }
    hline(H-1,0,W,INK);
  }
  function text(str,k,i,frac,col){ // testo netto, scoperto da sinistra con un taglio (mai una dissolvenza)
    if(frac<=0) return; const c=G.cols[k], y=base(k,i);
    ctx.save(); ctx.beginPath(); ctx.rect(c.x-2,y-G.rowH,(pages[page][i].w[k]+6)*Math.min(1,frac),G.rowH*1.6); ctx.clip();
    ctx.font=G.font[k]; ctx.fillStyle=col; ctx.fillText(str,c.x,y); ctx.restore();
  }
  function flight(pairs,k,i,t0,lt,w){ // i punti lasciano la colonna k e ricompongono il testo nella colonna k+1
    const a=G.cols[k], b=G.cols[k+1], ya=base(k,i), yb=base(k+1,i); ctx.fillStyle=RED;
    for(let j=0;j<pairs.length;j++){ const [p,q]=pairs[j], dep=t0+p[0]/w*SC, u=(lt-dep)/(FL*(.82+.36*h1(j+i*97)));
      if(u<=0||u>=1) continue; const e=ease(u), bow=Math.sin(Math.PI*u)*(6+18*h1(j*3+1))*(h1(j*7)<.5?-1:1);
      const x=a.x+p[0]+(b.x+q[0]-a.x-p[0])*e+(G.wide?0:bow), y=ya+p[1]+(yb+q[1]-ya-p[1])*e+(G.wide?bow:0);
      ctx.fillRect(Math.round(x),Math.round(y),2,2); }
  }
  function render(t){
    ctx.clearRect(0,0,W,H); structure();
    const pg=pages[page], total=dur(), wiping=t>total, wy=wiping?ease((t-total)/WIPE)*H:0; let archived=0;
    ctx.save(); if(wiping){ ctx.beginPath(); ctx.rect(0,wy,W,H-wy); ctx.clip(); }
    pg.forEach((ln,i)=>{ const lt=t-i*ST; if(lt<0) return;
      text(ln.t[0],0,i,lt/WR,INK);
      // scansione: un filetto rosso attraversa la riga
      const su=(lt-A)/SC; if(su>0&&su<1){ const x=G.cols[0].x+ln.w[0]*su, y=base(0,i); vline(x,y-G.rowH*.62,y+G.rowH*.3,RED); ctx.fillStyle=RED; ctx.fillRect(Math.round(x)-3,Math.round(y-G.rowH*.62),7,1); ctx.fillRect(Math.round(x)-3,Math.round(y+G.rowH*.3),7,1); }
      flight(ln.f1,0,i,A,lt,ln.w[0]);
      text(ln.t[1],1,i,(lt-A-FL*.9)/SC,INK);
      flight(ln.f2,1,i,B,lt,ln.w[1]);
      text(ln.t[2],2,i,(lt-B-FL*.9)/SC,INK);
      // archiviazione: una fila di punti raggiunge la propria casella
      if(lt>=FILL) archived++;
      else if(lt>E){ const [cx,cy]=cellXY(G.base+done+i), x0=G.cols[2].x+ln.w[2], y0=base(2,i)-4; ctx.fillStyle=RED;
        for(let j=0;j<10;j++){ const u=(lt-E-j*.03)/.7; if(u<=0||u>=1) continue; const e=ease(u); ctx.fillRect(Math.round(x0+(cx+G.cell/2-x0)*e),Math.round(y0+(cy+G.cell/2-y0)*e),2,2); } }
    });
    ctx.restore();
    // archivio: caselle a filetto, piene quelle già acquisite, rossa l'ultima
    const n=G.base+done+archived, full=n%G.cells, lap=n>=G.cells&&full<G.base?G.base:full;
    for(let i=0;i<G.cells;i++){ const [x,y]=cellXY(i);
      if(i<lap){ ctx.fillStyle=(archived&&i===lap-1)?RED:INK; ctx.fillRect(x,y,G.cell,G.cell); }
      else { ctx.strokeStyle=RULE; ctx.lineWidth=1; ctx.strokeRect(x+.5,y+.5,G.cell-1,G.cell-1); } }
    if(wiping) hline(wy,0,W,RED);
  }
  function size(){
    dpr=Math.min(2,devicePixelRatio||1); W=c.clientWidth; H=c.clientHeight; if(!W||!H) return;
    c.width=W*dpr; c.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); ctx.textBaseline="alphabetic";
    layout(); page%=pages.length; if(reduced) render(dur()-.1);
  }
  function frame(ts){
    if(!start) start=ts; let t=(ts-start)/1000, total=dur()+WIPE;
    while(t>total){ start+=total*1000; t-=total; done+=pages[page].length; page=(page+1)%pages.length; total=dur()+WIPE; }
    render(t); requestAnimationFrame(frame);
  }
  let key=""; const fit=()=>{ const k=c.clientWidth+"x"+c.clientHeight; if(k!==key){key=k;size();} };
  function go(){ fit(); addEventListener("resize",fit); if(window.ResizeObserver) new ResizeObserver(fit).observe(c.parentElement); if(!reduced) requestAnimationFrame(frame); }
  // i punti si ricavano dalle lettere: servono i caratteri caricati
  let started=false; const once=()=>{ if(!started){started=true;go();} };
  const need=['19px "IM Fell DW Pica"','13px "IBM Plex Mono"','italic 20px "Newsreader"'];
  if(document.fonts&&document.fonts.load) Promise.all(need.map(f=>document.fonts.load(f,"Añō"))).then(once,once);
  setTimeout(once,2500);
})();

/* ---------- 100 boxes ---------- */
(function(){
  const b=$("#boxes"); for(let i=0;i<100;i++){const x=document.createElement("i"); b.appendChild(x);}
  const cells=$$("i",b);
  const readIdx=new Set([3,17,22,38,41,56,63,77,85,94]);
  whenVisible(b,()=>cells.forEach((c,i)=>{ if(readIdx.has(i)) setTimeout(()=>c.classList.add("read"),300+i*12); }));
  let on=false;
  $("#boxesBtn").onclick=e=>{on=!on;
    cells.forEach((c,i)=>setTimeout(()=>{c.classList.toggle("lit",on)},on?i*18:0));
    e.target.textContent=on?"Torna a oggi":"Accendi l'archivio digitale";};
})();

/* ---------- consistenza bars ---------- */
(function(){
  const host=$("#consBars"), max=AN.consistenza[0][1];
  host.innerHTML=AN.consistenza.map(([k,v])=>`<div class="bar-row"><span>${k}</span><div class="track"><div class="fill" data-w="${v/max*100}"></div></div><span class="v">${fmt(v)}</span></div>`).join("");
  whenVisible(host,()=>$$(".fill",host).forEach((f,i)=>setTimeout(()=>f.style.width=f.dataset.w+"%",i*90)));
})();

/* ---------- cartogram ---------- */
function mix(a,b,t){const pa=a.match(/\w\w/g).map(h=>parseInt(h,16)),pb=b.match(/\w\w/g).map(h=>parseInt(h,16));return"#"+pa.map((v,i)=>Math.round(v+(pb[i]-v)*t).toString(16).padStart(2,"0")).join("");}
AN.util.mix=mix;
function buildCarto(host,cls){
  host.innerHTML="";
  AN.regioni.forEach((r,i)=>{
    const d=document.createElement("div"); d.className="tile"+(cls?" "+cls:"");
    d.style.gridColumn=(r[2]+1); d.style.gridRow=(r[3]+1);
    if(r[1]==="SAR") d.style.gridRow="5 / span 2";
    d.dataset.i=i; d.innerHTML=`${r[1]}<small></small>`; host.appendChild(d);
  });
  return $$(".tile",host);
}
(function(){
  const tiles=buildCarto($("#carto")); let key="c", sel=6;
  function paint(){
    const idx=key==="c"?4:5, max=Math.max(...AN.regioni.map(r=>r[idx]));
    tiles.forEach(t=>{const r=AN.regioni[t.dataset.i], v=r[idx], k=Math.sqrt(v/max);
      t.style.background=mix("eadfc9",key==="c"?"8a2518":"6a4a0c",.12+.88*k);
      t.style.color=k>.42?"#fff":"#3b332a";
      t.querySelector("small").textContent=big(v);
      t.classList.toggle("sel",+t.dataset.i===sel);});
    info();
  }
  function info(){
    const r=AN.regioni[sel], tot=AN.regioni.reduce((s,x)=>s+x[4],0), totp=AN.regioni.reduce((s,x)=>s+x[5],0);
    $("#regionInfo").innerHTML=`<div class="eyebrow">${r[6]}</div><h3>${r[0]}</h3>
      <dl><dt>Materiale cartaceo</dt><dd>${fmt(r[4])} pezzi · ${(r[4]/tot*100).toFixed(1).replace(".",",")}% del totale delle regioni</dd>
      <dt>Pergamene</dt><dd>${fmt(r[5])} · ${(r[5]/totp*100).toFixed(1).replace(".",",")}%</dd>
      <dt>Immagini stimate</dt><dd>≈ ${big(r[4]*500)} <span class="src">stima</span></dd></dl>
      ${r[7]?`<p>${r[7]}</p>`:""}
      <div class="macro">${Object.entries(AN.macro).map(([k,v])=>`<div><b>${big(v[key==="c"?0:1])}</b>${k}</div>`).join("")}</div>
      <p class="small muted" style="margin-top:10px">Totali per macro-area: ${key==="c"?"materiale cartaceo":"pergamene"}.</p>`;
  }
  tiles.forEach(t=>{t.tabIndex=0;t.setAttribute("role","button");t.setAttribute("aria-label",AN.regioni[t.dataset.i][0]);
    t.onclick=()=>{sel=+t.dataset.i;paint();};
    t.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();sel=+t.dataset.i;paint();}};});
  $$("#cartoToggle button").forEach(b=>b.onclick=()=>{key=b.dataset.k;$$("#cartoToggle button").forEach(x=>x.classList.toggle("on",x===b));paint();});
  paint();
})();

/* ---------- calcolatore scala umana ---------- */
(function(){
  const s=$("#paleo"), PAGES=7e9;
  const notes=[[1,"Un solo studioso, per tutta la vita e oltre."],[100,"Un dipartimento universitario molto grande."],[2300,"Tutto il personale attuale degli archivi, se non facesse altro che leggere."],[10000,"Diecimila paleografi a tempo pieno: in Italia non esistono."],[100000,"Centomila paleografi: più di tutti quelli mai formati in Europa."],[1e6,"Un milione di paleografi: una città intera che legge."]];
  function val(){const v=+s.value;return Math.max(1,Math.round(Math.pow(10,v/100*6)));}
  function upd(){
    let n=val(); if(Math.abs(n-2300)<260) n=2300;
    $("#paleoOut").textContent=fmt(n);
    const yR=PAGES/(5500*n), yT=PAGES/(880*n);
    $("#rRead").textContent=yR>=1?fmt(yR):"< 1"; $("#rTrans").textContent=yT>=1?fmt(yT):"< 1";
    let note=notes[0][1]; notes.forEach(([k,t])=>{if(n>=k*.8) note=t;}); $("#paleoNote").textContent=note;
    const mx=Math.max(yR,15);
    $("#tcH").style.width=(yR/mx*100)+"%"; $("#tcHl").textContent=fmt(yR)+" anni";
    $("#tcM").style.width=Math.max(1.2,15/mx*100)+"%";
  }
  s.addEventListener("input",upd);
  s.value=Math.log10(2300)/6*100; upd();
})();

/* ---------- pipeline animata ---------- */
(function(){
  const st=$("#stations"), box=$("#stageBox"), txt=$("#stageText");
  st.innerHTML=AN.pipeline.map((p,i)=>`<button class="station" data-i="${i}"><span class="n">0${i+1}</span><b>${p.t}</b></button>`).join("");
  const btns=$$(".station",st); let cur=0, playing=!reduced, timer=null;
  const hand=(x,y,w,seed)=>{let d=`M${x} ${y}`;for(let i=1;i<=w/4;i++){const xx=x+i*4,yy=y+Math.sin(i*1.7+seed)*2.4+Math.sin(i*.6+seed*2)*1.2;d+=` L${xx.toFixed(1)} ${yy.toFixed(1)}`;}return d;};
  const sheet=(x,y,w,h,lines=10,extra="")=>{let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#dcc79c" stroke="#b89a63"/>`;
    for(let i=0;i<lines;i++) s+=`<path d="${hand(x+12,y+20+i*((h-34)/lines),w-24-(i%4)*6,i)}" stroke="#5a3a20" stroke-width="1.3" fill="none" opacity=".8" ${extra}/>`; return s;};
  const svgs=[
    // 0 preparazione
    ()=>`<svg viewBox="0 0 500 400"><style>.sh{animation:fan 1.6s ease-out forwards;transform-origin:250px 300px;opacity:0}@keyframes fan{to{opacity:1;transform:rotate(var(--r)) translate(var(--x),-150px)}}.du{animation:dust 2.5s ease-out infinite}@keyframes dust{from{opacity:.8;transform:translate(0,0)}to{opacity:0;transform:translate(var(--dx),-60px)}}</style>
      <rect x="160" y="250" width="180" height="110" rx="6" fill="#6b4a2b" stroke="#3d2a18"/><rect x="160" y="250" width="180" height="22" fill="#7d5733"/>
      <text x="250" y="320" fill="#e9d9b5" font-size="13" text-anchor="middle" font-family="Inter">BUSTA 214 · Senato Misti</text>
      ${[-24,-12,0,12,24].map((r,i)=>`<g class="sh" style="--r:${r}deg;--x:${r*2}px;animation-delay:${i*.15}s">${sheet(220,200,60,80,5)}</g>`).join("")}
      ${Array.from({length:14},(_,i)=>`<circle class="du" cx="${180+i*11}" cy="250" r="1.6" fill="#c9b48a" style="--dx:${(i-7)*4}px;animation-delay:${i*.18}s"/>`).join("")}
      <g font-family="Inter" font-size="11" text-anchor="middle"><text x="250" y="386" fill="#5fc1c9">✓ collocazione registrata · ✓ spolveratura · ✓ 412 carte contate · <tspan fill="#e08a6e">⚠ 3 carte fragili → restauro</tspan></text></g></svg>`,
    // 1 acquisizione
    ()=>`<svg viewBox="0 0 500 400"><style>.fl{animation:flash 1.4s ease-in-out infinite}@keyframes flash{0%,70%,100%{opacity:0}75%{opacity:.9}}.cnt{animation:cnt 1.4s steps(1) infinite}</style>
      <rect x="110" y="330" width="280" height="14" rx="3" fill="#39424a"/><path d="M130 330 L250 300 L370 330" fill="#2e363c" stroke="#4a545c"/>
      ${sheet(150,190,95,120,7)}${sheet(255,190,95,120,7)}
      <rect x="240" y="40" width="20" height="120" fill="#4a545c"/><rect x="190" y="30" width="120" height="30" rx="6" fill="#5a646c"/><circle cx="250" cy="70" r="12" fill="#1d2328" stroke="#5fc1c9" stroke-width="2"/>
      <polygon class="fl" points="238,80 262,80 360,310 140,310" fill="#bff3ff" opacity=".0"/>
      <g font-family="JetBrains Mono" font-size="11" fill="#5fc1c9"><text x="30" y="40">400 ppi · RGB 16 bit</text><text x="30" y="58">culla a V · voltapagina</text><text x="30" y="76">≈ 1.500 immagini/operatore/giorno</text></g>
      <text x="400" y="200" font-family="Cormorant Garamond" font-size="40" fill="#e9e4da" text-anchor="middle">c. 1r</text><text x="400" y="222" font-family="Inter" font-size="11" fill="#8f887c" text-anchor="middle">c. 1v · 2r · 2v …</text></svg>`,
    // 2 controllo
    ()=>`<svg viewBox="0 0 500 400"><style>.ck{opacity:0;animation:in .4s forwards}@keyframes in{to{opacity:1}}.sc{animation:sc 2s linear infinite}@keyframes sc{from{transform:translateY(0)}to{transform:translateY(220px)}}</style>
      <g>${sheet(60,70,170,230,12)}<rect class="sc" x="60" y="70" width="170" height="3" fill="#5fc1c9"/></g>
      <g>${["#222","#555","#888","#bbb","#eee","#b33","#3b3","#33b","#bb3","#3bb"].map((c,i)=>`<rect x="${60+i*17}" y="310" width="17" height="14" fill="${c}"/>`).join("")}</g>
      <g font-family="Inter" font-size="14" fill="#e9e4da">${["Fuoco","Esposizione","Colore (target)","Inclinazione 0,3°","Pagine doppie/mancanti","Ordine delle carte"].map((t,i)=>`<g class="ck" style="animation-delay:${.3+i*.35}s"><circle cx="280" cy="${100+i*34}" r="10" fill="#17656e"/><text x="280" y="${105+i*34}" text-anchor="middle" font-size="12" fill="#fff">✓</text><text x="300" y="${105+i*34}">${t}</text></g>`).join("")}</g>
      <text class="ck" style="animation-delay:2.5s" x="280" y="330" font-family="JetBrains Mono" font-size="11" fill="#5fc1c9">QC superato · campione operatore 1/50</text></svg>`,
    // 3 conservazione
    ()=>`<svg viewBox="0 0 500 400"><style>.pk{animation:mv 2.2s ease-in-out infinite;offset-rotate:0deg}@keyframes mv{from{offset-distance:0%}to{offset-distance:100%}}</style>
      ${sheet(205,40,90,110,6)}
      <text x="250" y="168" font-family="JetBrains Mono" font-size="10" fill="#5fc1c9" text-anchor="middle">sha256: 9f2c…a71e</text>
      ${[[90,"Sito A","online"],[250,"Sito B","online"],[410,"Nastro","offline"]].map(([x,n,s],i)=>`
        <path id="p${i}" d="M250 175 Q ${(250+x)/2} 230 ${x} 270" stroke="#3e4850" fill="none" stroke-dasharray="4 4"/>
        <rect class="pk" width="12" height="15" fill="#dcc79c" style="offset-path:path('M250 175 Q ${(250+x)/2} 230 ${x} 270');animation-delay:${i*.5}s"/>
        <g transform="translate(${x-45},275)"><rect width="90" height="70" rx="6" fill="#263036" stroke="${i===2?"#a87a22":"#2b8b95"}"/>
        ${[0,1,2].map(k=>`<rect x="10" y="${10+k*16}" width="70" height="10" rx="2" fill="#1d2328"/><circle cx="72" cy="${15+k*16}" r="2" fill="${i===2?"#a87a22":"#5fc1c9"}"/>`).join("")}</g>
        <text x="${x}" y="365" text-anchor="middle" font-family="Inter" font-size="12" fill="#e9e4da">${n}</text><text x="${x}" y="380" text-anchor="middle" font-family="Inter" font-size="10" fill="#8f887c">${s}</text>`).join("")}</svg>`,
    // 4 trascrizione
    ()=>{const L=["In Christi nomine, amen. Anno eiusdem","M°CCC°XL°, inditione octava, die nono","mensis marcii, tempore illustris et","magnifici domini domini Bartholomei","Gradonico incliti ducis Veneciarum.","Liber partium captarum in consilio"],C=[98,96,91,97,74,95];
      return `<svg viewBox="0 0 500 400"><style>.tl2{opacity:0;animation:in .3s forwards}@keyframes in{to{opacity:1}}.lb{opacity:0;animation:in .3s forwards}</style>
      ${sheet(20,40,190,300,0)}
      ${L.map((_,i)=>`<path d="${hand(34,70+i*40,160-(i%3)*10,i)}" stroke="#5a3a20" stroke-width="1.5" fill="none"/><rect class="lb" style="animation-delay:${i*.45}s" x="28" y="${58+i*40}" width="174" height="24" fill="none" stroke="${C[i]<80?"#e08a6e":"#5fc1c9"}" stroke-width="1.5" rx="2"/>`).join("")}
      ${L.map((t,i)=>`<g class="tl2" style="animation-delay:${.2+i*.45}s"><text x="230" y="${75+i*40}" font-family="JetBrains Mono" font-size="10.5" fill="#e9e4da">${t}</text><text x="485" y="${92+i*40}" text-anchor="end" font-family="JetBrains Mono" font-size="10" fill="${C[i]<80?"#e08a6e":"#5fc1c9"}">${C[i]}%${C[i]<80?" → paleografo":""}</text></g>`).join("")}</svg>`;},
    // 5 arricchimento
    ()=>`<svg viewBox="0 0 500 400"><style>.tg{opacity:0;animation:pop .5s forwards}@keyframes pop{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}</style>
      <g font-family="Cormorant Garamond" font-size="19" fill="#e9e4da">
      <text x="30" y="70">Cum <tspan fill="#5fc1c9" font-weight="700">Ricardus Malatesta</tspan> de <tspan fill="#e08a6e" font-weight="700">Florencia</tspan></text>
      <text x="30" y="100">habitator <tspan fill="#e08a6e" font-weight="700">Iustinopolis</tspan> habitaverit</text>
      <text x="30" y="130">cum sua familia iam <tspan fill="#c9a0ff" font-weight="700">annis XXVIII</tspan>…</text>
      <text x="30" y="160">…et <tspan fill="#e0b84a" font-weight="700">potestas Iustinopolis</tspan> dicat…</text></g>
      ${[["PERSONA","Riccardo Malatesta","fiorentino · 1340","#2b8b95"],["LUOGO","Iustinopolis = Capodistria","Koper (SI) · 45,55 N 13,73 E","#c4563f"],["DATA","9 marzo 1340","stile veneto → 9.3.1340 (moderno)","#6b5aa0"],["CARICA","Podestà di Capodistria","magistratura veneziana · 1340","#a87a22"]].map(([k,v,s,c],i)=>`
        <g class="tg" style="animation-delay:${.3+i*.4}s"><rect x="${30+(i%2)*225}" y="${200+Math.floor(i/2)*85}" width="210" height="70" rx="8" fill="#263036" stroke="${c}"/>
        <text x="${44+(i%2)*225}" y="${222+Math.floor(i/2)*85}" font-family="JetBrains Mono" font-size="10" fill="${c}">${k}</text>
        <text x="${44+(i%2)*225}" y="${242+Math.floor(i/2)*85}" font-family="Inter" font-size="13" fill="#fff" font-weight="600">${v}</text>
        <text x="${44+(i%2)*225}" y="${259+Math.floor(i/2)*85}" font-family="Inter" font-size="10.5" fill="#8f887c">${s}</text></g>`).join("")}</svg>`,
    // 6 indicizzazione
    ()=>{const N=[[250,200,14,"#e9e4da","c. 1r"],[120,110,9,"#2b8b95","Malatesta"],[380,100,9,"#c4563f","Capodistria"],[100,290,9,"#c4563f","Firenze"],[400,300,9,"#2b8b95","Giustinian"],[250,70,9,"#a87a22","Podestà"],[250,340,9,"#c4563f","Zara"],[60,190,6,"#e9e4da","c. 83r reg. XVII"],[450,200,6,"#e9e4da","c. 1v"]];
      const E=[[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[1,7],[3,7],[4,8],[6,8],[2,5]];
      return `<svg viewBox="0 0 500 400"><style>.e{stroke-dasharray:300;stroke-dashoffset:300;animation:dr 1.2s forwards}@keyframes dr{to{stroke-dashoffset:0}}.nd{opacity:0;animation:in .4s forwards}@keyframes in{to{opacity:1}}</style>
      ${E.map(([a,b],i)=>`<line class="e" style="animation-delay:${.5+i*.12}s" x1="${N[a][0]}" y1="${N[a][1]}" x2="${N[b][0]}" y2="${N[b][1]}" stroke="#4a6a70" stroke-width="1.4"/>`).join("")}
      ${N.map((n,i)=>`<g class="nd" style="animation-delay:${i*.1}s"><circle cx="${n[0]}" cy="${n[1]}" r="${n[2]}" fill="${n[3]}"/><text x="${n[0]}" y="${n[1]-n[2]-6}" text-anchor="middle" font-family="Inter" font-size="11" fill="#c7c0b3">${n[4]}</text></g>`).join("")}
      <g font-family="JetBrains Mono" font-size="10" fill="#5fc1c9"><text x="20" y="30">full-text ✓</text><text x="20" y="46">vettori ✓</text><text x="20" y="62">grafo ✓</text></g></svg>`;},
    // 7 accesso
    ()=>`<svg viewBox="0 0 500 400"><style>.ty{opacity:0;animation:in .4s forwards}@keyframes in{to{opacity:1}}</style>
      <rect x="40" y="40" width="420" height="300" rx="10" fill="#f5f0e6"/><rect x="40" y="40" width="420" height="26" rx="10" fill="#d6cab3"/><rect x="40" y="56" width="420" height="10" fill="#d6cab3"/>
      <rect x="64" y="84" width="372" height="32" rx="16" fill="#fff" stroke="#d6cab3"/>
      <text x="80" y="105" font-family="Inter" font-size="12" fill="#1e1a15">Che cosa decise il Senato sull'arrivo del re d'Ungheria?</text>
      <g class="ty" style="animation-delay:.6s"><rect x="64" y="130" width="372" height="150" rx="8" fill="#fffdf8" stroke="#d6cab3"/>
      <text x="80" y="155" font-family="Inter" font-size="11.5" fill="#1e1a15">Il 9 marzo 1340 il Senato chiese al conte di Arbe di</text>
      <text x="80" y="173" font-family="Inter" font-size="11.5" fill="#1e1a15">informarsi con discrezione sulle intenzioni dei conti</text>
      <text x="80" y="191" font-family="Inter" font-size="11.5" fill="#1e1a15">croati e di riferire</text>
      <rect x="185" y="181" width="92" height="14" rx="3" fill="#17656e"/><text x="231" y="191.5" font-family="JetBrains Mono" font-size="9" fill="#fff" text-anchor="middle">Reg.XIX c.1r §2</text>
      <text x="80" y="215" font-family="Inter" font-size="11.5" fill="#1e1a15">Voti: 44 favorevoli, 37 per rinviare, 2 contrari.</text>
      <rect x="80" y="235" width="80" height="30" rx="4" fill="#dcc79c"/><text x="170" y="254" font-family="Inter" font-size="10" fill="#7a6f61">riga evidenziata sull'immagine originale</text></g>
      <g class="ty" style="animation-delay:1.2s" font-family="Inter" font-size="11" fill="#8f887c"><text x="64" y="305">Aperto a chiunque · IT · EN · ES · PT · DE …</text></g></svg>`
  ];
  function show(i){
    cur=(i+8)%8; btns.forEach((b,k)=>{b.classList.toggle("on",k===cur);b.classList.toggle("done",k<cur);});
    box.innerHTML=svgs[cur]();
    const p=AN.pipeline[cur];
    txt.innerHTML=`<div class="eyebrow">Passo ${cur+1} di 8 · ${cur<4?"La copia digitale":"Il testo e la conoscenza"}</div><h3>${p.t}</h3><p>${p.d}</p><div class="tags">${p.tags.map(t=>`<span class="tag">${t}</span>`).join("")}</div>`;
  }
  function loop(){clearInterval(timer); if(playing) timer=setInterval(()=>show(cur+1),5200);}
  btns.forEach(b=>b.onclick=()=>{show(+b.dataset.i);loop();});
  $("#pipeNext").onclick=()=>{show(cur+1);loop();};
  $("#pipePrev").onclick=()=>{show(cur-1);loop();};
  const pb=$("#pipePlay");
  const setPB=()=>{pb.textContent=playing?"❚❚ Pausa":"▶ Riproduci";pb.classList.toggle("on",playing);};
  pb.onclick=()=>{playing=!playing;setPB();loop();};
  setPB(); show(0);
  whenVisible($("#stations"),()=>{show(0);loop();});
})();

/* ---------- simulazione 20 anni ---------- */
(function(){
  const T=20, N=2000, dt=T/N, PER=42000*220;
  const cant=t=> t<.5?0 : t<1.5?3 : t<4?3+47*(t-1.5)/2.5 : t<15?50 : t<18?50-40*(t-15)/3 : t<20?10-10*(t-18)/2 : 0;
  const cum=[0]; for(let i=1;i<=N;i++){const t=i*dt; cum[i]=cum[i-1]+cant(t)*PER*dt;}
  const scale=7e9/cum[N]; for(let i=0;i<=N;i++) cum[i]*=scale;
  const at=t=>cum[Math.round(clamp(t/T)*N)];
  const phases=[["Fase 0 · Progettazione esecutiva",0,1],["Fase 1 · Pilota e portale",.5,1.5],["Fase 2 · Messa a regime",2,4],["Fase 3 · Produzione piena",4,15],["Fase 4 · Completamento",15,20]];
  const ms=[["Agenzia istituita",.2],["Comitato Scientifico insediato",.4],["Primi cantieri pilota",.5],["Portale online",1.25],["50 cantieri attivi",4],["Poli archivistici operativi",4.5],["Metà del patrimonio online",null,.5],["Digitalizzazione completata",null,.999],["Sedi storiche restituite al pubblico",17]];
  const msT=ms.map(m=>{ if(m[1]!=null) return m[1]; for(let i=0;i<=N;i++) if(cum[i]/7e9>=m[2]) return i*dt; return T;});
  // gantt
  const g=$("#gantt");
  g.innerHTML=phases.map(p=>`<div class="g-row"><span>${p[0].split(" · ")[1]}</span><div class="g-track"><div class="g-bar" style="left:${p[1]/T*100}%;width:${(p[2]-p[1])/T*100}%"></div></div></div>`).join("")+
    `<div class="g-axis"><span></span><div class="ticks">${[0,2,4,6,8,10,12,14,16,18,20].map(y=>`<span style="left:${y/T*100}%">${y}</span>`).join("")}</div></div>`;
  const track0=$(".g-track",g);
  const head=document.createElement("div"); head.className="g-head"; g.appendChild(head);
  const bars=$$(".g-bar",g);
  $("#milestones").innerHTML=ms.map(m=>`<span class="ms">${m[0]}</span>`).join("");
  const msEls=$$(".ms");
  const tiles=buildCarto($("#simCarto"));
  const paintMap=fr=>tiles.forEach((tl,i)=>{const f=fr(i);tl.style.background=f>0?mix("ddd2bd","17656e",.15+.85*f):"#ddd2bd";tl.style.color=f>.45?"#fff":"#443d34";tl.querySelector("small").textContent=f>0?Math.round(f*100)+"%":"";});
  const pilot={VEN:0,TOS:.02,LAZ:.02}; let seed=7; const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;
  const off=AN.regioni.map(r=>r[1] in pilot?pilot[r[1]]:.03+rnd()*.22);
  const range=$("#simRange"), pbtn=$("#simPlay");
  function render(t){
    const imgs=at(t), tr=t<1?0:at(t-.15), pct=t<1.25?0:imgs/7e9, c=cant(t);
    $("#simYear").textContent=t<1?`Mese ${Math.floor(t*12)}`:`Anno ${t.toFixed(1).replace(".",",")}`;
    const ph=phases.filter(p=>t>=p[1]&&t<=p[2]).map(p=>p[0].split(" · ")[1]);
    $("#simPhase").textContent=ph.length?ph.join(" + "):"Transizione verso la messa a regime";
    $("#kCant").textContent=Math.round(c); $("#kOp").textContent=fmt(Math.round(c)*28);
    $("#kImg").textContent=big(imgs); $("#kTr").textContent=big(tr);
    $("#kPct").textContent=(pct*100).toFixed(pct<.1?1:0).replace(".",",")+"%";
    bars.forEach((b,i)=>{const p=phases[i];b.classList.toggle("active",t>=p[1]&&t<=p[2]);b.classList.toggle("past",t>p[2]);});
    const w=track0.getBoundingClientRect(), gw=g.getBoundingClientRect();
    head.style.left=(w.left-gw.left+t/T*w.width)+"px";
    msEls.forEach((e,i)=>e.classList.toggle("on",t>=msT[i]));
    const gf=imgs/7e9;
    paintMap(i=>clamp((gf-off[i])/(1-.25)));
  }
  let playing=false, raf=null, last=0;
  function tick(ts){ if(!playing) return; if(last){const v=+range.value+(ts-last)/60000*N; range.value=Math.min(N,v); render(+range.value*dt); if(v>=N){playing=false;pbtn.textContent="↺ Ricomincia";return;}} last=ts; raf=requestAnimationFrame(tick);}
  pbtn.onclick=()=>{ if(+range.value>=N) range.value=0; playing=!playing; pbtn.textContent=playing?"❚❚ Pausa":"▶ Riprendi"; last=0; if(playing) raf=requestAnimationFrame(tick); };
  range.addEventListener("input",()=>{render(+range.value*dt);});
  addEventListener("resize",()=>render(+range.value*dt));
  render(0);
  whenVisible($("#gantt"),()=>{ if(!reduced && +range.value===0){playing=true;pbtn.textContent="❚❚ Pausa";last=0;raf=requestAnimationFrame(tick);} });
})();

/* ---------- grafo della conoscenza ---------- */
(function(){
  const host=$("#graph"), W=1100, H=680;
  const nodes=[], links=[], idx={};
  const col={per:"#2b8b95",loc:"#c4563f",off:"#a87a22",del:"#1e1a15"};
  AN.delibere.forEach(d=>{
    const id="d"+d.n; idx[id]=nodes.length; nodes.push({id,label:"Delibera "+d.n,type:"del",info:d.reg});
    ["per","loc","off"].forEach(k=>d.ent[k].forEach(name=>{
      const nid=k+":"+name; if(!(nid in idx)){idx[nid]=nodes.length;nodes.push({id:nid,label:name,type:k});}
      links.push([idx[id],idx[nid]]);
    }));
  });
  // layout a forze semplice, deterministico
  let s=3; const r=()=>(s=(s*16807)%2147483647)/2147483647;
  nodes.forEach((n,i)=>{n.x=W/2+(r()-.5)*W*.8;n.y=H/2+(r()-.5)*H*.8;n.vx=0;n.vy=0;});
  nodes.forEach((n,i)=>{ if(n.type==="del"){const k=+n.id.slice(1)-1; n.x=120+k*(W-240)/6; n.y=H/2+(k%2?-110:110);} });
  for(let it=0;it<400;it++){
    for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){const a=nodes[i],b=nodes[j];let dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy+.01; const hubs=a.type==="del"&&b.type==="del"; if(d2>(hubs?250000:90000)) continue; const f=Math.min(8,(hubs?26000:5200)/d2);a.vx+=dx*f*.01;a.vy+=dy*f*.01;b.vx-=dx*f*.01;b.vy-=dy*f*.01;}
    links.forEach(([i,j])=>{const a=nodes[i],b=nodes[j];const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,f=(d-104)*.04;a.vx+=dx/d*f;a.vy+=dy/d*f;b.vx-=dx/d*f;b.vy-=dy/d*f;});
    nodes.forEach(n=>{n.vx+=(W/2-n.x)*.001;n.vy+=(H/2-n.y)*.0015;n.x+=n.vx;n.y+=n.vy;n.vx*=.6;n.vy*=.6;n.x=clamp(n.x,120,W-120);n.y=clamp(n.y,64,H-56);});
  }
  const deg=nodes.map((_,i)=>links.filter(l=>l[0]===i||l[1]===i).length);
  // etichette: le foglie scrivono verso l'esterno rispetto alla loro delibera, così non si sovrappongono
  const sib={}; // foglie di ciascuna delibera, ordinate da sinistra a destra, per sfalsare le etichette verticali
  links.forEach(([h,i])=>{ if(deg[i]===1) (sib[h]=sib[h]||[]).push(i); });
  Object.values(sib).forEach(a=>a.sort((x,y)=>nodes[x].x-nodes[y].x));
  function lab(n,i){
    const r=5+deg[i]*1.6, w=n.label.length*6.8;
    if(n.type==="del") return `<text class="hub" y="-16" text-anchor="middle">${n.label}</text>`;
    if(deg[i]>1) return `<text y="${-(r+6)}" text-anchor="middle">${n.label}</text>`;
    const l=links.find(l=>l[1]===i), h=nodes[l[0]], dx=n.x-h.x, dy=n.y-h.y;
    const fits=dx>0? n.x+r+5+w<W-10 : n.x-r-5-w>10;
    if(Math.abs(dx)<Math.abs(dy)*.7||!fits){
      const st=(sib[l[0]].filter(k=>{const m=nodes[k];return Math.abs(m.x-h.x)<Math.abs(m.y-h.y)*.7&&(m.y-h.y)*dy>0;}).indexOf(i)%2)*14;
      return `<text y="${dy<0?-(r+6+st):r+15+st}" text-anchor="middle">${n.label}</text>`;
    }
    return `<text x="${dx>0?r+5:-(r+5)}" y="4" text-anchor="${dx>0?"start":"end"}">${n.label}</text>`;
  }
  const svg=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
    <g id="gl">${links.map(([a,b])=>`<line data-a="${a}" data-b="${b}" x1="${nodes[a].x}" y1="${nodes[a].y}" x2="${nodes[b].x}" y2="${nodes[b].y}" stroke="#cbbd9f" stroke-width="1"/>`).join("")}</g>
    ${nodes.map((n,i)=>`<g class="gnode" data-i="${i}" transform="translate(${n.x},${n.y})">${n.type==="del"?`<rect x="-9" y="-9" width="18" height="18" rx="3" fill="${col.del}"/>`:`<circle r="${5+deg[i]*1.6}" fill="${col[n.type]}"/>`}${lab(n,i)}</g>`).join("")}
  </svg>`;
  host.insertAdjacentHTML("afterbegin",svg);
  const ls=$$("line",host), gs=$$(".gnode",host);
  gs.forEach(g=>{
    g.addEventListener("mouseenter",()=>{const i=+g.dataset.i, nb=new Set([i]);
      ls.forEach(l=>{const on=+l.dataset.a===i||+l.dataset.b===i; if(on){nb.add(+l.dataset.a);nb.add(+l.dataset.b);} l.setAttribute("stroke",on?"#1e1a15":"#e5dcc8"); l.setAttribute("stroke-width",on?2:1);});
      gs.forEach(x=>x.style.opacity=nb.has(+x.dataset.i)?1:.2);});
    g.addEventListener("mouseleave",()=>{ls.forEach(l=>{l.setAttribute("stroke","#cbbd9f");l.setAttribute("stroke-width",1);});gs.forEach(x=>x.style.opacity=1);});
  });
})();

/* ---------- casi d'uso ---------- */
(function(){
  const f=$("#filters"), host=$("#cases");
  f.innerHTML=`<button class="on" data-c="all">Tutti (15)</button>`+Object.entries(AN.casiCat).map(([k,v])=>`<button data-c="${k}">${v}</button>`).join("");
  host.innerHTML=AN.casi.map(c=>`<button class="case" data-c="${c.cat}" data-n="${c.n}"><span class="nn">${String(c.n).padStart(2,"0")} · ${AN.casiCat[c.cat]}</span><h4>${c.t}</h4><p>${c.q}</p><span class="badge ${c.doc?"doc":"sc"}">${c.doc?"Documentato":"Scenario"}</span></button>`).join("");
  $$("button",f).forEach(b=>b.onclick=()=>{$$("button",f).forEach(x=>x.classList.toggle("on",x===b));$$(".case",host).forEach(c=>c.classList.toggle("hide",b.dataset.c!=="all"&&c.dataset.c!==b.dataset.c));});
  const modal=$("#modal"), card=$("#modalCard");
  $$(".case",host).forEach(el=>el.onclick=()=>{
    const c=AN.casi.find(x=>x.n==el.dataset.n);
    card.innerHTML=`<button class="x" aria-label="Chiudi">×</button><div class="eyebrow">Caso ${c.n} · ${AN.casiCat[c.cat]}</div><h3>${c.t}</h3><p class="lead" style="font-family:var(--serif);font-style:italic">${c.q}</p>
      <dl><dt>Le fonti</dt><dd>${c.f}</dd><dt>Che cosa fa l'AI</dt><dd>${c.ai}</dd><dt>Il risultato</dt><dd>${c.r}</dd></dl>
      <p class="small muted" style="margin-top:14px">${c.doc?"Esempio documentato nelle fonti del progetto.":"Scenario costruito sulle tipologie di fondi conservati: risultati attesi, non ancora misurati."}</p>`;
    modal.classList.add("open"); $(".x",card).onclick=close; $(".x",card).focus();
  });
  function close(){modal.classList.remove("open");}
  modal.addEventListener("click",e=>{if(e.target===modal)close();});
  addEventListener("keydown",e=>{if(e.key==="Escape")close();});
})();

/* ---------- costi ---------- */
(function(){
  const items=[["Operatori (1.400)",50,"#9b2c1f"],["Tecnici e coordinamento (150)",7.5,"#a87a22"],["Costi generali delle 50 sedi",2.5,"#17656e"],["Comitato Scientifico",.3,"#5a4a6b"],["Imprevisti e materiale nuovo (differenza)",14.7,"#b9ad97"]];
  $("#stack").innerHTML=items.map(([k,v,c])=>`<div style="width:${v/75*100}%;background:${c}" title="${k}">${v>=7?v.toLocaleString("it-IT")+" mln":""}</div>`).join("");
  $("#stackLegend").innerHTML=items.map(([k,v,c])=>`<div><span><i style="background:${c}"></i>${k}</span><b>${v.toLocaleString("it-IT")} mln</b></div>`).join("")+`<div style="border:0"><span><b>Totale annuo (valore centrale)</b></span><b>≈ 75 mln</b></div>`;
  const sc=$("#scaleCompare");
  whenVisible(sc,()=>$$(".b",sc).forEach((b,i)=>setTimeout(()=>b.style.height=b.dataset.h*0.78+"%",i*200)));
})();

})();
