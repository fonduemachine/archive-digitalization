/* Demo "Chiedi al Senato" — simulazione dell'intero percorso su Senato, Deliberazioni miste, reg. XIX, c. 1r */
(function(){
"use strict";
const {$, $$, fmt, clamp, reduced}=AN.util;

/* Righe della carta: d = diplomatica (abbreviata), t = sciolta, c = affidabilità HTR, g = blocco */
const L=[
 {d:"In xp̄i noīe amen. Anno eiusdē M°CCC°XL°,",t:"In Christi nomine, amen. Anno eiusdem M°CCC°XL°,",c:97,g:"h"},
 {d:"inditiōe octaua, die nono mēsis marcij, tp̄re",t:"inditione octava, die nono mensis marcii, tempore",c:95,g:"h"},
 {d:"illr̄is et magnifici dñi dñi Bartholomei",t:"illustris et magnifici domini domini Bartholomei",c:93,g:"h"},
 {d:"Gradonico incliti ducis Veneciarū.",t:"Gradonico incliti ducis Veneciarum.",c:96,g:"h"},
 {d:"Liber partiū captarū in cōsilio rogatorū.",t:"Liber partium captarum in consilio rogatorum.",c:94,g:"h"},
 {d:"M°CCC°XL°, die nono marcij",t:"1340, die nono marcii",c:98,g:"date",center:1},
 {d:"Cū Ricardus Malatesta de Florēcia habitator",t:"Cum Ricardus Malatesta de Florencia habitator",c:92,g:"d1",ini:1},
 {d:"Iustinop. habitauerit cū sua familia iā annis",t:"Iustinopolis habitaverit cum sua familia iam annis",c:88,g:"d1"},
 {d:"XXVIII in ciuitate nr̄a Iustinopolis q̄uis nō",t:"XXVIII in civitate nostra Iustinopolis quamvis non",c:90,g:"d1"},
 {d:"cōtinuis… uadit pars in subuēcionē dc̄i Ricardi",t:"continuis… vadit pars in subvencionem dicti Ricardi",c:84,g:"d1"},
 {d:"q̄d nō includat̄ in processu. Et sic scribat̄.",t:"quod non includatur in processu. Et sic scribatur.",c:89,g:"d1"},
 {d:"Auditis et intellectis litteris comitū Arbi,",t:"Auditis et intellectis litteris comitum Arbi,",c:93,g:"d2",ini:1},
 {d:"None et Iadre, et specialit̄ illis comitis Arbi,",t:"None et Iadre, et specialiter illis comitis Arbi,",c:91,g:"d2"},
 {d:"q̄ cōtinēt de comite Paullo Curiacho…",t:"que continent de comite Paullo Curiacho…",c:72,g:"d2",err:"que continent de comite Paullo Curiacbo…"},
 {d:"ad obuiandū aduētui regis Ungarie…",t:"ad obviandum adventui regis Ungarie…",c:90,g:"d2"},
 {d:"q̄d a semetipso solū ueniat, inquirat caute",t:"quod a semetipso solum veniat, inquirat caute",c:86,g:"d2"},
 {d:"et cōmodate et trahat omnē claritatē.",t:"et comodate et trahat omnem claritatem.",c:76,g:"d2",err:"et comodate et trahat omnem claritate."},
 {d:"De parte 44 · de nō 2 · nō sinceri 3",t:"De parte 44 · de non 2 · non sinceri 3",c:97,g:"votes"}
];
const MARG=[
 {at:11,d:"Pars dñorū M. Iustiniano, A. Mauroceno pc̄r.",t:"Pars dominorum Marci Iustiniano, Andreaçii Mauroceno procuratorum",c:71,err:"Pars dnorum M. Iustiniano, A. Maurocevo pcr."},
 {at:17,d:"Pars dñi M. Lauredano pc̄r. — 37",t:"Pars domini Marci Lauredano procuratoris — 37",c:88}
];

const TR={
 it:{
  h:"Nel nome di Cristo, amen. Nell'anno 1340, ottava indizione, il nono giorno del mese di marzo, al tempo dell'illustre e magnifico signore Bartolomeo Gradenigo, inclito doge dei Veneziani. Libro delle deliberazioni approvate nel Consiglio dei Rogati [il Senato].",
  d1:"Poiché Riccardo Malatesta di Firenze, abitante di Capodistria, vi ha abitato con la sua famiglia già da ventotto anni, sebbene non di continuo (come ha esposto, dovette trasferirsi per due anni a Trieste a causa di una sorella che vi si era ammalata, ma prima aveva abitato a Capodistria per oltre quindici anni continui), e poiché Girardo, che ha a Capodistria da riscuotere una grande somma di denaro, e il podestà di Capodistria sostengono che egli rientri nel processo contro i fiorentini, secondo il quale nessun fiorentino può risiedere nelle terre soggette a Venezia se non vi ha abitato per quindici anni continui: si delibera, in aiuto del detto Riccardo, che egli non sia incluso nel processo e possa stare e abitare come gli altri esclusi. E così si scriva al podestà di Capodistria.",
  d2:"Udite e comprese le lettere dei conti di Arbe, Nona e Zara, e in particolare quelle del conte di Arbe, che riferiscono del conte Paolo Curiaco, il quale parla per sé, per i suoi fratelli e per il loro parente conte Nelipeç, e del castello che il conte Paolo offre al dominio; considerato che i conti, stando uniti e con l'appoggio di Venezia, si ritengono saldi nell'opporsi all'arrivo del re d'Ungheria, e che vorrebbero volentieri essere uniti a questo dominio: si scriva al conte di Arbe, lodandolo per la sua sollecitudine, e gli si ordini di informarsi con cautela e discrezione, come di sua iniziativa, sull'arrivo del re e sulle intenzioni dei conti, e di riferire ordinatamente per lettera il suo parere.",
  v:"Favorevoli 44 · contrari 2 · astenuti 3. Proposta alternativa del procuratore Marco Loredan (attendere l'arrivo del messo Nicolino): 37 voti."
 },
 en:{
  h:"In the name of Christ, amen. In the year 1340, eighth indiction, on the ninth day of March, in the time of the illustrious and magnificent lord Bartolomeo Gradenigo, renowned Doge of the Venetians. Book of the motions passed in the Council of the Rogati [the Senate].",
  d1:"Whereas Riccardo Malatesta of Florence, resident of Capodistria, has lived there with his family for twenty-eight years, though not continuously (as he explained, he had to move to Trieste for two years because his sister fell ill there, having previously lived in Capodistria for over fifteen consecutive years), and whereas Girardo, who has a large sum to collect in Capodistria, and the podestà of Capodistria claim he falls under the proceedings against the Florentines, by which no Florentine may reside in Venetian lands unless resident for fifteen consecutive years: it is moved, in support of the said Riccardo, that he be declared not included in the proceedings and may stay and live there like the others excluded. Let the podestà of Capodistria be written to accordingly.",
  d2:"Having heard and understood the letters of the counts of Arbe, Nona and Zara, and especially those of the count of Arbe concerning count Paolo Curiaco, who speaks for himself, his brothers and their kinsman count Nelipeç, and the castle that count Paolo offers to the Dominion; considering that the counts, if united and supported by Venice, believe they can firmly oppose the coming of the King of Hungary: let the count of Arbe be written to, praising his diligence, and ordered to inquire cautiously and discreetly, as if on his own initiative, about the King's coming and the counts' intentions, and to report in an orderly fashion by letter.",
  v:"In favour 44 · against 2 · abstaining 3. Alternative motion by procurator Marco Loredan (wait for the envoy Nicolino): 37 votes."
 }
};

const STEPS=[
 ["01","Acquisizione"],["02","Analisi della pagina"],["03","Trascrizione HTR"],["04","Lettura e traduzione"],["05","Persone e luoghi"],["06","Cerca nell'archivio"],["07","Chiedi al Senato"]
];
let step=0, lang="lat", selDel=2, corrected=false;

const left=$("#demoLeft"), right=$("#demoRight"), stepsEl=$("#demoSteps");
stepsEl.innerHTML=STEPS.map((s,i)=>`<button data-i="${i}"><b>${s[0]}</b>${s[1]}</button>`).join("");
$$("button",stepsEl).forEach(b=>b.onclick=()=>go(+b.dataset.i));
$("#demoPrev").onclick=()=>go(step-1);
$("#demoNext").onclick=()=>go(step+1);

/* ---------- pergamena ---------- */
function parchHTML(){
  const lines=L.map((l,i)=>{
    let txt=l.d; if(l.ini) txt=`<span class="ini">${txt[0]}</span>${txt.slice(1)}`;
    return `<div class="ln${l.center?" h":""}${l.g==="votes"?" votes":""}" data-i="${i}" ${l.g==="date"?'style="margin:8px 0 4px"':""}${l.ini?' style="margin-top:6px"':""}>${txt}</div>`;
  }).join("");
  return `<div class="parch" id="parch">
    <div class="stain" style="width:120px;height:90px;right:4%;top:58%"></div><div class="stain" style="width:70px;height:60px;left:22%;top:5%"></div>
    <div class="fol">1</div>
    <div class="marg" id="m0">${MARG[0].d}</div><div class="marg" id="m1">${MARG[1].d}</div>
    ${lines}
    <div class="pixel-grid"></div><div class="scanbar" id="scanbar"></div>
  </div><div class="caption-ill">Ricostruzione grafica della c. 1r · non è l'immagine dell'originale</div>`;
}
function placeMargins(){
  const p=$("#parch"); if(!p) return;
  MARG.forEach((m,k)=>{const ln=$(`.ln[data-i="${m.at}"]`,p), el=$("#m"+k); if(ln&&el) el.style.top=ln.offsetTop+"px";});
}
function layoutBoxes(){
  const p=$("#parch"); if(!p) return;
  $$(".box",p).forEach(b=>b.remove());
  const groups=[["b1","Intestazione",["h","date"]],["b2","Delibera 1 · testo",["d1"]],["b2","Delibera 2 · testo",["d2"]],["b3","Esito del voto",["votes"]]];
  groups.forEach(([cls,label,gs])=>{
    const els=$$(".ln",p).filter(e=>gs.includes(L[+e.dataset.i].g));
    if(!els.length) return;
    const top=Math.min(...els.map(e=>e.offsetTop)), bot=Math.max(...els.map(e=>e.offsetTop+e.offsetHeight));
    const b=document.createElement("div"); b.className="box "+cls;
    Object.assign(b.style,{left:"16%",right:"5%",top:(top-3)+"px",height:(bot-top+6)+"px"});
    b.innerHTML=`<span>${label}</span>`; p.appendChild(b);
  });
  ["m0","m1"].forEach((id,k)=>{const m=$("#"+id); const b=document.createElement("div"); b.className="box b4";
    Object.assign(b.style,{left:"2.5%",width:"14%",top:(m.offsetTop-3)+"px",height:(m.offsetHeight+6)+"px"}); b.innerHTML=`<span>${k?"Proposta alternativa":"Proponenti"}</span>`; p.appendChild(b);});
}
function highlight(idxs,cls="hl"){
  $$("#parch .ln").forEach(e=>e.classList.remove("hl","lo"));
  idxs.forEach(i=>{const e=$(`#parch .ln[data-i="${i}"]`); if(e){e.classList.add(cls);}});
  const first=$(`#parch .ln[data-i="${idxs[0]}"]`); if(first && first.scrollIntoViewIfNeeded) first.scrollIntoViewIfNeeded();
}
function ensureParch(){
  if(!$("#parch")){ left.innerHTML=parchHTML(); requestAnimationFrame(placeMargins); }
  const p=$("#parch"); p.classList.remove("show-layout","pixels"); $$(".ln",p).forEach(e=>e.classList.remove("hl","lo")); $$(".box",p).forEach(b=>b.remove());
  return p;
}

/* ---------- mappa ---------- */
const PL={"Venezia":[12.33,45.44],"Capodistria":[13.73,45.55],"Trieste":[13.77,45.65],"Firenze":[11.25,43.77],"Arbe":[14.76,44.76],"Nona":[15.18,44.24],"Zara":[15.23,44.12],"Pago":[15.06,44.45],"Caorle":[12.88,45.6],"Parenzo":[13.6,45.23],"Cervia":[12.35,44.26],"Ravenna":[12.2,44.42],"Rimini":[12.57,44.06],"Ceneda":[12.3,45.99],"Parma":[10.33,44.8],"Istria":[13.85,45.25],"Schiavonia":[16.2,44.6],"Ungheria":[18.6,46.6],"Marca":[13.2,43.4],"Curia romana":[11.6,41.2]};
const SEA=[[13.75,45.65],[13.55,45.78],[13.38,45.68],[12.9,45.58],[12.4,45.45],[12.28,45.2],[12.5,44.95],[12.3,44.45],[12.58,44.07],[12.9,43.92],[13.52,43.62],[13.9,42.95],[14.22,42.47],[15.0,41.99],[16.0,41.9],[16.2,41.75],[16.87,41.13],[17.95,40.65],[18.4,40.3],[18.5,40.0],[19.6,40.0],[19.45,41.8],[18.9,42.3],[18.1,42.65],[17.4,43.0],[16.45,43.5],[15.9,43.7],[15.2,44.1],[14.85,44.6],[14.5,45.2],[14.45,45.33],[14.2,45.0],[13.95,44.85],[13.6,45.1],[13.55,45.5],[13.75,45.65]];
const TYR=[[10.6,40.0],[10.6,42.9],[10.9,43.6],[10.6,43.9],[10.0,44.0],[10.0,40.0]]; // Tirreno (bordo ovest)
const MW=500, MH=470, px=([lo,la])=>[(lo-10)/9.8*MW,(47.2-la)/7.2*MH];
function mapSVG(active){
  const sea=SEA.map(p=>px(p).map(v=>v.toFixed(1)).join(",")).join(" ");
  const tyr=TYR.map(p=>px(p).map(v=>v.toFixed(1)).join(",")).join(" ");
  const ven=px(PL.Venezia);
  const act=Object.keys(PL).filter(k=>active.includes(k));
  return `<svg viewBox="0 0 ${MW} ${MH}" class="mapsvg"><style>.rt{stroke-dasharray:6 5;animation:dash 1.2s linear infinite}@keyframes dash{to{stroke-dashoffset:-22}}</style>
    <rect width="${MW}" height="${MH}" fill="#ebe3cf"/>
    <polygon points="${sea}" fill="#b6d0d2" stroke="#8fb1b3" stroke-width="1.2"/>
    <polygon points="${tyr}" fill="#b6d0d2"/>
    <text x="${px([14.6,43.0])[0]}" y="${px([14.6,43.0])[1]}" font-family="Cormorant Garamond" font-style="italic" font-size="20" fill="#7fa3a3" text-anchor="middle">Mare Adriatico</text>
    ${act.filter(k=>k!=="Venezia").map(k=>{const [x,y]=px(PL[k]);return `<path class="rt" d="M${ven[0]} ${ven[1]} Q ${(ven[0]+x)/2} ${Math.min(ven[1],y)-40} ${x} ${y}" stroke="#9b2c1f" stroke-width="1.6" fill="none" opacity=".8"/>`;}).join("")}
    ${Object.entries(PL).map(([k,p])=>{const [x,y]=px(p), on=active.includes(k)||k==="Venezia";
      return `<g opacity="${on?1:.35}"><circle cx="${x}" cy="${y}" r="${k==="Venezia"?7:on?5.5:3.5}" fill="${k==="Venezia"?"#1e1a15":on?"#9b2c1f":"#7a6f61"}" stroke="#fff" stroke-width="1.5"/>
      <text x="${x+8}" y="${y+4}" font-family="Inter" font-size="${on?12:10}" font-weight="${on?700:400}" fill="#1e1a15">${k}</text></g>`;}).join("")}
    <text x="12" y="${MH-12}" font-family="Inter" font-size="10" fill="#7a6f61">Mappa schematica · luoghi citati nelle delibere 1–7 del registro XIX</text>
  </svg>`;
}

/* ---------- utilità ---------- */
function tokMark(a,b,cls){ // evidenzia i token che differiscono tra diplomatica e sciolta
  const A=a.split(" "),B=b.split(" ");
  if(A.length!==B.length) return b;
  return B.map((w,i)=>w!==A[i]?`<span class="${cls}">${w}</span>`:w).join(" ");
}
function confCls(c){return c>=90?"hi":c>=80?"mid":"lo";}
function entText(txt,ents){
  let out=txt;
  const all=[];
  ["per","loc","off"].forEach(k=>(ents[k]||[]).forEach(n=>all.push([n,k])));
  all.sort((a,b)=>b[0].length-a[0].length).forEach(([n,k])=>{
    const re=new RegExp(`(?<![\\w>])(${n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")})(?![\\w<])`,"g");
    out=out.replace(re,`<span class="ent ${k}" title="${({per:"Persona",loc:"Luogo",off:"Carica / istituzione"})[k]}">$1</span>`);
  });
  return out.replace(/(\d+ marzo 1340|1340)/,`<span class="ent dat" title="Data normalizzata">$1</span>`);
}

/* ---------- passi ---------- */
const R=[];
/* 1 · Acquisizione */
R[0]=()=>{
  const p=ensureParch();
  right.innerHTML=`<div class="eyebrow">Passo 1 · Nel cantiere</div><h3>Il registro viene fotografato</h3>
   <p>Il registro è adagiato su una culla a V; un dorso digitale a luce controllata riprende ogni carta. Le pergamene sono nel canale “alta qualità” (circa il 5% del patrimonio).</p>
   <button class="btn sm red" id="doScan">▶ Avvia la scansione</button>
   <ul class="checklist" id="qc"><li>Fuoco e nitidezza</li><li>Esposizione e colore (target cromatico)</li><li>Inclinazione corretta</li><li>Nessuna pagina doppia o mancante</li><li>Impronta SHA-256 calcolata</li><li>Tre copie in due siti</li></ul>
   <table class="meta-table">
    <tr><td>Istituto</td><td>Archivio di Stato di Venezia</td></tr>
    <tr><td>Fondo · serie</td><td>Senato · Deliberazioni miste</td></tr>
    <tr><td>Unità · carta</td><td>Registro XIX · c. 1r</td></tr>
    <tr><td>Supporto</td><td>Pergamena, ca. 33 × 42 cm, 98 fogli</td></tr>
    <tr><td>Estremi</td><td>9 marzo 1340 – 26 luglio 1341</td></tr>
    <tr><td>Ripresa</td><td>600 ppi · RGB 16 bit · TIFF senza perdita</td></tr>
    <tr><td>Identificatore</td><td><code>it-asve:senato.misti:reg019:c001r</code></td></tr>
    <tr><td>Impronta</td><td class="hash" id="hash">—</td></tr>
   </table>`;
  $("#doScan").onclick=()=>{
    const sb=$("#scanbar"); sb.classList.remove("go"); void sb.offsetWidth; sb.classList.add("go");
    p.classList.add("pixels"); setTimeout(()=>p.classList.remove("pixels"),2600);
    $$("#qc li").forEach((li,i)=>{li.classList.remove("ok");setTimeout(()=>li.classList.add("ok"),reduced?0:500+i*380);});
    let h=""; const hex="0123456789abcdef"; for(let i=0;i<64;i++) h+=hex[(i*7+13*i*i)%16];
    setTimeout(()=>$("#hash").textContent=h,reduced?0:2400);
  };
};
/* 2 · Layout */
R[1]=()=>{
  const p=ensureParch();
  right.innerHTML=`<div class="eyebrow">Passo 2 · Analisi dell'impaginazione</div><h3>Prima la struttura, poi le parole</h3>
   <p>Il sistema individua intestazione, corpo delle delibere, margini e voti. Nei registri del Senato i nomi dei proponenti stanno nel margine sinistro e i voti in fondo all'atto: la struttura va riconosciuta, non solo le parole. <span class="src">Senato</span></p>
   <div class="ent-legend"><span style="color:#2b8b95">■ Intestazione</span><span style="color:#c4563f">■ Testo della delibera</span><span style="color:#6b5aa0">■ Margine: proponenti</span><span style="color:#a87a22">■ Esito del voto</span></div>
   <table class="meta-table"><tr><td>Regioni individuate</td><td>8</td></tr><tr><td>Righe di testo</td><td>${L.length+MARG.length}</td></tr><tr><td>Ordine di lettura</td><td>intestazione → delibera 1 → margine → delibera 2 → voti</td></tr><tr><td>Formato in uscita</td><td>PAGE XML (ogni riga legata alle sue coordinate)</td></tr></table>
   <p class="small muted">Su un registro reale le mani cambiano: in questo volume se ne alternano una decina, a volte dentro un solo atto.</p>`;
  requestAnimationFrame(()=>{placeMargins();layoutBoxes();p.classList.add("show-layout");});
};
/* 3 · HTR */
R[2]=()=>{
  ensureParch();
  const rows=[...L.map((l,i)=>({...l,i})),...MARG.map((m,k)=>({...m,i:"m"+k}))];
  right.innerHTML=`<div class="eyebrow">Passo 3 · Riconoscimento della scrittura</div><h3>Riga per riga, con il suo grado di fiducia</h3>
   <p>Un modello addestrato sulle scritture di cancelleria veneziana trascrive ogni riga e dichiara quanto è sicuro. Le edizioni già pubblicate, come quella di questo registro, sono materiale d'addestramento pronto.</p>
   <div class="cer"><div><b id="cerv">—</b>errore sui caratteri (CER) stimato</div><div><b id="lowv">—</b>righe da rivedere</div><div><b>8–12%</b>obiettivo per scritture medievali abbreviate</div></div>
   <div class="trans" id="trans">${rows.map((r,k)=>`<div class="tl ${r.c<80?"flag":""}" data-k="${k}" data-i="${r.i}"><span class="i">${typeof r.i==="number"?r.i+1:"mg"}</span><span class="tx">${corrected||!r.err?r.t:r.err}</span><span class="c ${confCls(r.c)}">${corrected&&r.err?"✓":r.c+"%"}</span></div>`).join("")}</div>
   <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap"><button class="btn sm" id="fix">${corrected?"✓ Corrette dal paleografo":"Invia le righe incerte al paleografo"}</button></div>
   <p class="small muted" style="margin-top:10px">Le correzioni umane rientrano nell'addestramento: il modello migliora fondo dopo fondo.</p>`;
  const tls=$$("#trans .tl");
  tls.forEach((t,k)=>setTimeout(()=>{t.classList.add("in"); const i=t.dataset.i; if(!i.startsWith("m")){const ln=$(`#parch .ln[data-i="${i}"]`); $$("#parch .ln").forEach(e=>e.classList.remove("hl")); if(ln) ln.classList.add(L[i].c<80&&!corrected?"lo":"hl");}},reduced?0:k*140));
  const upd=()=>{const low=rows.filter(r=>r.c<80&&!(corrected&&r.err)).length; $("#lowv").textContent=low; $("#cerv").textContent=corrected?"1,8%":"6,4%";};
  setTimeout(()=>{upd(); $$("#parch .ln").forEach(e=>e.classList.remove("hl")); rows.filter(r=>r.c<80&&typeof r.i==="number"&&!corrected).forEach(r=>$(`#parch .ln[data-i="${r.i}"]`).classList.add("lo"));},reduced?0:rows.length*140+200);
  $("#fix").onclick=()=>{ if(corrected) return; corrected=true;
    tls.forEach((t,k)=>{const r=rows[k]; if(r.err){t.querySelector(".tx").innerHTML=`<span class="fix">${r.t}</span>`; const c=t.querySelector(".c"); c.textContent="✓"; c.className="c hi"; t.classList.remove("flag");}});
    $$("#parch .ln.lo").forEach(e=>{e.classList.remove("lo");e.classList.add("hl");});
    $("#fix").textContent="✓ Corrette dal paleografo"; upd(); };
};
/* 4 · Lettura e traduzione */
R[3]=()=>{
  ensureParch();
  right.innerHTML=`<div class="eyebrow">Passo 4 · Arricchimento del testo</div><h3>Dal latino abbreviato all'italiano di oggi</h3>
   <p>Le abbreviazioni vengono sciolte conservando sempre la lettura originale; poi il testo è tradotto. Prova le quattro letture.</p>
   <div class="seg" id="langSeg"><button data-l="dip">Diplomatica</button><button data-l="lat">Abbreviazioni sciolte</button><button data-l="it">Italiano</button><button data-l="en">English</button></div>
   <div class="reading" id="reading"></div>
   <div class="regesto" id="regesto"></div>`;
  const render=()=>{
    $$("#langSeg button").forEach(b=>b.classList.toggle("on",b.dataset.l===lang));
    const R=$("#reading");
    if(lang==="dip"){R.style.fontFamily="var(--hand)";R.innerHTML=L.map(l=>tokMark(l.t,l.d,"ab")).join("<br>")+`<p class="small muted" style="font-family:var(--sans);margin-top:10px">In evidenza le parole abbreviate: tratti sopra le lettere, sigle, troncamenti.</p>`;}
    else if(lang==="lat"){R.style.fontFamily="";R.innerHTML=L.map(l=>tokMark(l.d,l.t,"ab")).join("<br>")+`<p class="small muted" style="font-family:var(--sans);margin-top:10px">In evidenza le parole sciolte dal sistema.</p>`;}
    else {R.style.fontFamily="";const T=TR[lang];R.innerHTML=`<p>${T.h}</p><p><b>[1]</b> ${T.d1}</p><p><b>[2]</b> ${T.d2}</p><p class="small"><b>${T.v}</b></p><p class="small muted" style="font-family:var(--sans)">${lang==="it"?"Traduzione automatica simulata, riveduta. Ogni traduzione generata è segnalata come tale.":"Simulated machine translation, reviewed. Every generated translation is labelled as such."}</p>`;}
    $("#regesto").innerHTML=`<b>Regesti automatici</b><br>1 · ${AN.delibere[0].reg}<br>2 · ${AN.delibere[1].reg}`;
  };
  $$("#langSeg button").forEach(b=>b.onclick=()=>{lang=b.dataset.l;render();});
  render(); highlight([6,7,8,9,10,11,12,13,14,15,16]);
};
/* mappa Leaflet del passo 5: i luoghi citati, con le rotte da Venezia a quelli della delibera scelta */
let dmap=null, dlayer=null, dlast=null;
addEventListener("resize",()=>{ if(dmap&&dlast&&$("#demoMap")) leafletMap(dlast); }); // la mappa si riadatta se cambia la larghezza
const LAB={Zara:"bottom",Trieste:"top",Istria:"bottom",Pago:"left",Cervia:"left",Ravenna:"left",Parenzo:"left",Caorle:"top"};
function arc(a,b){ // curva morbida tra due punti [lon,lat]
  const mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2, dx=b[0]-a[0], dy=b[1]-a[1], cx=mx-dy*.18, cy=my+Math.abs(dx)*.18, pts=[];
  for(let i=0;i<=24;i++){const t=i/24,u=1-t; pts.push([u*u*a[1]+2*u*t*cy+t*t*b[1],u*u*a[0]+2*u*t*cx+t*t*b[0]]);}
  return pts;
}
function leafletMap(active){
  const LF=window.L; // in questo file "L" sono le righe della carta
  const host=$("#demoMap");
  if(!dmap){
    dmap=LF.map(host,{scrollWheelZoom:false,zoomSnap:.25,minZoom:5,maxZoom:10});
    dmap.attributionControl.setPrefix(false);
    LF.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'Luoghi citati nelle delibere 1–7 · © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(dmap);
    dlayer=LF.layerGroup().addTo(dmap);
  }
  dlayer.clearLayers();
  const ll=k=>[PL[k][1],PL[k][0]], act=Object.keys(PL).filter(k=>active.includes(k)&&k!=="Venezia");
  act.forEach(k=>LF.polyline(arc(PL.Venezia,PL[k]),{color:"#9b2c1f",weight:1.6,dashArray:"6 5",className:"rt",interactive:false}).addTo(dlayer));
  Object.keys(PL).forEach(k=>{ const ven=k==="Venezia", on=ven||active.includes(k);
    const m=LF.circleMarker(ll(k),{radius:ven?7:on?5.5:3.5,color:"#f4efe6",weight:1.5,fillColor:ven?"#1b1814":on?"#9b2c1f":"#6a5f51",fillOpacity:on?1:.55}).addTo(dlayer);
    m.bindTooltip(k,{permanent:on,direction:LAB[k]||"right",offset:[0,0],className:"map-lab"+(on?" on":"")}); });
  dlast=active;
  dmap.invalidateSize();
  dmap.fitBounds(LF.latLngBounds([ll("Venezia"),...act.map(ll)]).pad(.35),{maxZoom:8.5});
}
/* 5 · Entità e mappa */
R[4]=()=>{
  const draw=()=>{
    const d=AN.delibere[selDel-1];
    const places=d.ent.loc.map(x=>x);
    if(window.L){ if(!$("#demoMap")){ if(dmap){dmap.remove();dmap=null;} left.innerHTML=`<div class="mapbox" id="demoMap"></div>`; } leafletMap(places); }
    else left.innerHTML=`<div class="mapbox">${mapSVG(places)}</div>`; // senza Leaflet resta la mappa schematica
    right.innerHTML=`<div class="eyebrow">Passo 5 · Persone, luoghi, cariche, date</div><h3>Il testo diventa dati</h3>
     <p>Ogni nome viene estratto e collegato a liste d'autorità e dizionari geografici storici: <i>Iustinopolis</i> è Capodistria (Koper), <i>Iadra</i> è Zara (Zadar). Le identificazioni dubbie restano ipotesi esplicite.</p>
     <div class="seg" id="delSeg">${AN.delibere.map(x=>`<button data-n="${x.n}">${x.n}</button>`).join("")}</div>
     <div class="ent-legend"><span class="ent per">Persona</span><span class="ent loc">Luogo</span><span class="ent off">Carica / istituzione</span><span class="ent dat">Data</span></div>
     <div class="regesto" style="background:var(--paper);border:1px solid var(--rule)"><b style="color:var(--ink)">Delibera ${d.n} · ${d.data} · ${d.c}</b><br>${entText(d.reg,d.ent)}</div>
     <div class="ent-list">
      ${d.ent.per.map(n=>`<div><span class="ent per">${n}</span><small>persona · ${n==="Re d'Ungheria"?"Carlo Roberto d'Angiò (nota dell'editore)":"citata in "+d.c}</small></div>`).join("")}
      ${d.ent.loc.map(n=>`<div><span class="ent loc">${n}</span><small>luogo ${PL[n]?"· georeferenziato":"· da verificare"}</small></div>`).join("")}
      ${d.ent.off.map(n=>`<div><span class="ent off">${n}</span><small>carica / istituzione</small></div>`).join("")}
     </div>
     <p class="small muted" style="margin-top:12px"><b>Esito:</b> ${d.esito}</p>`;
    $$("#delSeg button").forEach(b=>{b.classList.toggle("on",+b.dataset.n===selDel);b.onclick=()=>{selDel=+b.dataset.n;draw();};});
  };
  draw();
};
/* 6 · Ricerca */
R[5]=()=>{
  ensureParch();
  right.innerHTML=`<div class="eyebrow">Passo 6 · Ricerca tollerante</div><h3>Cerca nell'archivio</h3>
   <p>Cerca in italiano: il sistema trova anche le grafie latine e storiche. <i>Capodistria</i> trova <i>Iustinopolis</i>; <i>Zara</i> trova <i>Iadre</i>.</p>
   <div class="ask"><input id="q" placeholder="Es. Capodistria, Zara, ducati, olio…" autocomplete="off"><button class="btn sm" id="qb">Cerca</button></div>
   <div class="chips">${["Capodistria","Zara","Ungheria","ducati","olio","Rimini"].map(c=>`<button class="chip" data-q="${c}">${c}</button>`).join("")}</div>
   <div id="sres" class="search-res"></div>`;
  const run=q=>{
    q=(q||"").trim(); if(!q) return;
    const key=q.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/^il |^la |^lo /,"");
    let vars=AN.varianti[key]||Object.entries(AN.varianti).find(([k,v])=>v.some(x=>x.toLowerCase()===key))?.[1]||[q];
    const re=new RegExp(`(${vars.map(v=>v.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")})`,"gi");
    const hits=AN.delibere.filter(d=>re.test(d.lat+" "+d.reg)); re.lastIndex=0;
    $("#sres").innerHTML=`<div class="variants">Varianti cercate: ${vars.join(" · ")}</div>`+
      (hits.length?hits.map(d=>`<div class="sr"><div class="h"><span>Reg. XIX · ${d.c} · delibera ${d.n}</span><span>${d.data}</span></div><div style="font-family:var(--serif);font-size:1.02rem">${d.lat.replace(re,"<mark>$1</mark>")}</div><div class="small muted" style="margin-top:4px">${d.reg.replace(re,"<mark>$1</mark>")}</div></div>`).join("")
       :`<div class="sr">Nessun risultato nelle 7 delibere indicizzate in questa demo.</div>`)+
      `<p class="small muted">${hits.length} risultati · 0,04 s su 7 delibere. Nell'archivio completo: 7–20 miliardi di passaggi indicizzati.</p>`;
    highlight(hits.some(h=>h.n===1)?[6,7,8,9,10]:hits.some(h=>h.n===2)?[11,12,13,14,15,16]:[]);
  };
  $("#qb").onclick=()=>run($("#q").value);
  $("#q").addEventListener("keydown",e=>{if(e.key==="Enter")run(e.target.value);});
  $$(".chip",right).forEach(c=>c.onclick=()=>{$("#q").value=c.dataset.q;run(c.dataset.q);});
  run("Capodistria"); $("#q").value="Capodistria";
};
/* 7 · Assistente */
const QA=[
 {q:"Che cosa decise il Senato sull'arrivo del re d'Ungheria?",k:["ungheria","re ","arbe","conti","dalma","croat"],lines:[11,12,13,14,15,16,17],
  a:`Il 9 marzo 1340 il Senato discusse le lettere dei conti di Arbe, Nona e Zara sul previsto arrivo del re d'Ungheria in Schiavonia <span class="cite" data-l="11-13">c.1r §2</span>. I conti croati, guidati da Paolo Curiaco, si dicevano pronti a opporsi al re se sostenuti da Venezia, e offrivano castelli al dominio.<br><br>Il Senato <b>non prese impegni militari</b>: ordinò al conte di Arbe di informarsi con discrezione, “come di sua iniziativa”, sulle intenzioni dei conti e sull'arrivo del re, e di riferire per lettera <span class="cite" data-l="14-16">c.1r §2</span>. Lettere analoghe furono inviate ai conti di Nona e di Zara.<br><br>La proposta passò con <b>44 voti</b>; quella alternativa di Marco Loredan, che chiedeva di attendere il messo Nicolino, ne ebbe <b>37</b>; 2 contrari, 3 astenuti <span class="cite" data-l="17">c.1r–1v</span>.`,
  s:"Fonti: ASVe, Senato, Deliberazioni miste, reg. XIX, c. 1r–1v, delibera 2 · ed. Leduc 2004, pp. 1–3"},
 {q:"Chi era Riccardo Malatesta e perché il Senato se ne occupò?",k:["malatesta","riccardo","ricardus","fiorentin","capodistria"],lines:[6,7,8,9,10],
  a:`Riccardo Malatesta era un <b>fiorentino che abitava a Capodistria con la famiglia da 28 anni</b> <span class="cite" data-l="6-8">c.1r §1</span>. Il podestà voleva applicargli le misure contro i fiorentini, che potevano risiedere nelle terre veneziane solo dopo 15 anni continui; Riccardo si era assentato due anni a Trieste per assistere una sorella malata.<br><br>Il Senato stabilì che <b>non fosse incluso nel processo</b> e potesse restare come gli altri esclusi, e ordinò di scriverlo al podestà <span class="cite" data-l="9-10">c.1r §1</span>.<br><br><span class="small">Nota: il testo non dice chi fosse Riccardo oltre a questo; il collegamento con la famiglia Malatesta di Rimini non è sostenuto dalla fonte.</span>`,
  s:"Fonti: ASVe, Senato, Deliberazioni miste, reg. XIX, c. 1r, delibera 1 · rinvio a reg. XVII, c. 83r (17 gennaio 1340)"},
 {q:"Quanto denaro doveva Venezia al comune di Cervia?",k:["cervia","denaro","ducati","soldi","debito","polenta","quanto"],lines:[],
  a:`Il comune di Venezia doveva a quello di Cervia <b>2.000 ducati</b>, da pagare alla festa di San Michele <span class="cite" data-l="">c.2r §6</span>. Il 16 marzo 1340, su supplica di Ostasio da Polenta, il Senato autorizzò a rinviare la scadenza: Cervia poteva promettere il pagamento a chi le avesse prestato il denaro.<br><br><span class="small">Il passo è in una carta successiva (c. 2r), non visibile nella ricostruzione a sinistra.</span>`,
  s:"Fonti: ASVe, Senato, Deliberazioni miste, reg. XIX, c. 2r, delibera 6"},
 {q:"Quanti senatori votarono sulla delibera dei conti dalmati?",k:["quanti","votar","voti","senatori","votanti"],lines:[17],
  a:`Sulla delibera 2 risultano <b>86 voti</b> espressi: 44 per la proposta Giustinian–Morosini, 37 per la proposta alternativa di Loredan, 2 contrari (<i>de non</i>) e 3 astenuti (<i>non sinceri</i>) <span class="cite" data-l="17">c.1r–1v</span>.<br><br><span class="small">Attenzione: è la somma dei voti registrati, non il numero dei membri del Senato, che il documento non riporta.</span>`,
  s:"Fonti: ASVe, Senato, Deliberazioni miste, reg. XIX, c. 1r–1v, delibera 2", votes:true},
 {q:"Quanti abitanti aveva Zara nel 1340?",k:["abitanti","popolazione","zara","quanti abitanti"],lines:[],
  a:`<span class="warn">Le fonti indicizzate non lo dicono.</span> Zara (<i>Iadra</i>) è citata nelle delibere 2 e 7, ma nessun passo riporta il numero degli abitanti.<br><br>Il sistema non completa a memoria: per rispondere servirebbero altri fondi (per esempio censimenti o registri fiscali) non presenti in questa demo.`,
  s:"Passi esaminati: delibere 2 e 7 · nessuno pertinente alla domanda"}
];
R[6]=()=>{
  ensureParch();
  right.innerHTML=`<div class="eyebrow">Passo 7 · L'assistente che cita le fonti</div><h3>Chiedi al Senato</h3>
   <p>Fai una domanda in italiano. L'assistente legge solo i passi recuperati, cita carta e delibera, e quando le fonti non bastano lo dice.</p>
   <div class="chips">${QA.map((x,i)=>`<button class="chip" data-i="${i}">${x.q}</button>`).join("")}</div>
   <div class="ask"><input id="qa" placeholder="Scrivi una domanda…" autocomplete="off"><button class="btn sm red" id="qab">Chiedi</button></div>
   <div class="chat" id="chat"></div>
   <div id="votebox"></div>`;
  const ask=(text)=>{
    text=(text||"").trim(); if(!text) return;
    const low=text.toLowerCase();
    let best=null,score=0; QA.forEach(x=>{const s=x.k.filter(k=>low.includes(k)).length+(x.q.toLowerCase()===low?10:0); if(s>score){score=s;best=x;}});
    if(low.includes("abitanti")||low.includes("popolazione")) best=QA[4];
    const chat=$("#chat");
    chat.innerHTML=`<div class="msg u">${text.replace(/</g,"&lt;")}</div><div class="msg a typing" id="ans">Cerco nei passi indicizzati…</div>`;
    $("#votebox").innerHTML="";
    const ans=$("#ans");
    setTimeout(()=>{
      if(!best||score===0){ans.classList.remove("typing");ans.innerHTML=`<span class="warn">Non ho trovato passi pertinenti.</span> In questa demo sono indicizzate solo le prime 7 delibere del registro XIX (9–16 marzo 1340). Prova una delle domande suggerite.`;highlight([]);return;}
      ans.classList.remove("typing");
      ans.innerHTML=best.a+`<div class="srcs">${best.s}</div>`;
      highlight(best.lines);
      $$(".cite",ans).forEach(c=>c.onclick=()=>{const r=c.dataset.l; if(!r) return; const [a,b]=r.split("-").map(Number); const arr=[]; for(let i=a;i<=(b||a);i++) arr.push(i); highlight(arr);});
      if(best===QA[0]||best.votes) votes();
    },reduced?0:900);
  };
  $$(".chip",right).forEach(c=>c.onclick=()=>{$("#qa").value=QA[+c.dataset.i].q;ask(QA[+c.dataset.i].q);});
  $("#qab").onclick=()=>ask($("#qa").value);
  $("#qa").addEventListener("keydown",e=>{if(e.key==="Enter")ask(e.target.value);});
};
function votes(){
  const V=[["Proposta Giustinian–Morosini (approvata)",44,"var(--teal)"],["Proposta Loredan: rinviare",37,"var(--gold)"],["Contrari (de non)",2,"var(--red)"],["Astenuti (non sinceri)",3,"var(--ink-3)"]];
  const seats=[]; V.forEach(([_,n,c])=>{for(let i=0;i<n;i++) seats.push(c);});
  $("#votebox").innerHTML=`<h4 style="font-size:1.25rem;margin-top:22px">Come votò il Senato · delibera 2</h4>
   <div class="seats">${seats.map(()=>`<i></i>`).join("")}</div>
   <div class="vote-viz">${V.map(([k,n,c])=>`<div class="vrow"><span>${k}</span><div class="track"><div class="fill" style="background:${c}" data-w="${n/44*100}"></div></div><b>${n}</b></div>`).join("")}</div>
   <p class="small muted" style="margin-top:10px">Con l'intero registro trascritto, lo stesso grafico si estende alle oltre 900 delibere dei sedici mesi: chi proponeva, con quali maggioranze, su quali temi.</p>`;
  const is=$$("#votebox .seats i");
  is.forEach((s,i)=>setTimeout(()=>s.style.background=seats[i],reduced?0:i*18));
  setTimeout(()=>$$("#votebox .fill").forEach(f=>f.style.width=f.dataset.w+"%"),50);
}

function go(i){
  step=clamp(i,0,STEPS.length-1);
  $$("button",stepsEl).forEach((b,k)=>{b.classList.toggle("on",k===step);b.classList.toggle("done",k<step);});
  if(step!==4 && !$("#parch")) left.innerHTML="";
  if(dmap && step!==4){ dmap.remove(); dmap=null; }
  if(step===4) left.innerHTML="";
  R[step]();
  requestAnimationFrame(placeMargins);
  $("#demoCount").textContent=`${step+1} / ${STEPS.length}`;
  $("#demoPrev").disabled=step===0; $("#demoPrev").style.opacity=step===0?.4:1;
  $("#demoNext").textContent=step===STEPS.length-1?"Ricomincia ↺":"Passo successivo →";
  $("#demoNext").onclick=()=>go(step===STEPS.length-1?0:step+1);
  right.scrollTop=0;
}
addEventListener("resize",()=>{placeMargins(); if(step===1) layoutBoxes();});
go(0);
if(document.fonts) document.fonts.ready.then(()=>{placeMargins(); if(step===1) layoutBoxes();});
})();
