/* Prova su documenti reali: quattro carte dei Memoriali di Bologna (1405).
   Immagini in assets/memoriali, traduzioni AI in js/memoriali-testi.js. */
(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const T=AN.memTesti;
const host=$("#memViewer"); if(!host||!T) return;

const CARTE=[
  {id:"106",fot:"105",titolo:"Una vendita di terra e una dote",
   atti:[
    {tipo:"Intestazione del registro",txt:"Il notaio Nicolò fu Simone Loci apre il libro dei Memoriali del 1405, invocando i santi protettori di Bologna.",find:"Questo è il libro delle memorie"},
    {d:"1405-01-10",tipo:"Vendita di terra",lire:50,txt:"Andrea fu Guido de Libris vende a Menghino di Sidaglino sei tornature e due terzi di terra arata e alberata a Castagnoli Maggiore, località Campo Segato.",find:"Nell'anno 1405, tredicesima indizione, il decimo giorno"},
    {d:"1405-01-05",tipo:"Dote",lire:50,txt:"I fratelli Domenico e Compagno dei Possenti ricevono da donna Bitina la dote di Franceschina, futura moglie di Domenico: denaro, un letto con coperte e lenzuola, utensili di casa.",find:"Nell’anno 1405, tredicesima indizione, il quinto giorno"}]},
  {id:"107",fot:"106",titolo:"Il monastero di San Michele in Bosco vende un terreno",
   atti:[
    {tipo:"Chiusura di un atto",txt:"Le parti giurano sui Vangeli; testimoni e notaio Giovanni Francischini de Malvasia.",find:"privilegio per ferie"},
    {d:"1405-01-21",tipo:"Vendita del monastero",lire:200,txt:"Il priore frate Ugolino e i frati di San Michele in Bosco, con licenza dell'abate generale, vendono a Pietro fu Mengoli quaranta tornature a Ronco, nella corte di Terra Marani, a cinque lire la tornatura.",find:"Millequattrocentoquinto. Indizione tredicesima, il ventunesimo"}]},
  {id:"108",fot:"107",titolo:"Le garanzie della vendita: pena del doppio, in nove città",
   atti:[
    {tipo:"Garanzia contro le liti",txt:"Seguito del contratto di San Michele in Bosco: i frati difenderanno il compratore da qualsiasi causa, entro tre giorni dalla notifica.",find:"La cosa venduta e ogni sua parte"},
    {tipo:"Pena del doppio",txt:"Se il patto viene violato, i venditori pagano il doppio del prezzo, più danni e spese, a Bologna come a Venezia o Firenze.",find:"Inoltre, promettono e convengono solennemente"}]},
  {id:"109",fot:"108",titolo:"Un messale per San Isaia e una dote di 200 lire",
   atti:[
    {d:"1405-02-18",tipo:"Lascito di un messale",lire:46,txt:"L'esecutore testamentario di ser Antonio Guastavillani consegna a don Tommaso, rettore di San Isaia, un messale in pergamena legato in legno e cuoio rosso, con lo stemma della famiglia.",find:"Nell'anno millequattrocentocinque, indizione tredicesima, il diciottesimo"},
    {d:"1405-01-26",tipo:"Confessione di dote",lire:200,txt:"Giovanni de' Truffanini dichiara di aver ricevuto, anche tramite il banco del cambiavalute Giorgio Bonadore, le 200 lire di dote della moglie Margherita, figlia di un lanaiolo.",find:"Nell'anno millequattrocentocinque, indizione tredicesima, il ventiseiesimo"}]}
];

const FLAGS=[
  {c:"106",l:"en",find:"Andrea was Guido de Libris",h:"Una parola breve, un errore di senso",
   p:"In inglese “Andrea fu Guido” diventa <i>“Andrea was Guido”</i>: il modello ha letto <i>fu</i> come verbo. Nei documenti notarili significa “figlio del defunto”. La versione italiana è corretta."},
  {c:"106",l:"it",find:"stimata in trenta tre lire bolognesi",h:"I conti non tornano",
   p:"Dote di Franceschina: 17 lire in contanti, un letto da 33 e utensili da 33 non fanno 50. Un numero è stato letto male, oppure i 33 valgono per letto e utensili insieme. Va controllato sull'originale."},
  {c:"107",l:"it",find:"frate erede bene dei fratelli Jachis di Bani",h:"Un nome abbreviato non sciolto",
   p:"Nell'elenco dei frati compare “frate erede bene dei fratelli Jachis di Bani, detto Nicola”. Qui il modello non ha riconosciuto un nome abbreviato e ha prodotto una frase senza senso."}
];

const ORIG=[["Bologna",6],["Spagna"],["Borgogna"],["Francia"],["Germania"],["Piemonte"],["Milano"],["Genova"],["Padova"],["Perugia"],["Camerino"],["Montepulciano"]];

const MESI=["gen","feb","mar"];
const fmtD=d=>{const [y,m,g]=d.split("-");return `${+g} ${MESI[m-1]} ${y}`;};
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

let cur=0, lang="it", mark=null;
const pic=$("#memPic"), box=$("#memImg"), lens=$("#memLens"), text=$("#memText");

/* schede */
$("#memTabs").innerHTML=CARTE.map((c,i)=>`<button role="tab" aria-selected="${i===0}" data-i="${i}"><img src="assets/memoriali/${c.id}-t.jpg" alt="" loading="lazy"><span>Fotogramma ${c.fot}</span></button>`).join("");
$$("#memTabs button").forEach(b=>b.addEventListener("click",()=>show(+b.dataset.i)));

/* lingua */
$$(".mem-lang button").forEach(b=>b.addEventListener("click",()=>{lang=b.dataset.l;mark=null;renderText();}));

function renderText(){
  $$(".mem-lang button").forEach(b=>{const on=b.dataset.l===lang;b.classList.toggle("on",on);b.setAttribute("aria-selected",on);});
  let raw=T[CARTE[cur].id][lang];
  let hit=-1;
  if(mark){ hit=raw.indexOf(mark); if(hit>=0) raw=raw.slice(0,hit)+"\u0001"+mark+"\u0002"+raw.slice(hit+mark.length); }
  const paras=raw.split(/\n\s*\n/).filter(s=>s.trim());
  const lines=raw.split("\n").filter(s=>s.trim());
  const perRiga=paras.length===1&&lines.length>12;
  const fix=s=>esc(s).replace("\u0001",'<mark id="memMark">').replace("\u0002","</mark>");
  text.className="mem-text"+(perRiga?" righe":"");
  text.innerHTML=(perRiga?`<p class="mem-note">Questa carta è stata tradotta riga per riga, seguendo l'andamento del manoscritto.</p><ol>${lines.map(l=>`<li>${fix(l)}</li>`).join("")}</ol>`:paras.map(p=>`<p>${fix(p)}</p>`).join(""));
  const m=$("#memMark",text);   /* .mem-text è position:relative, quindi offsetTop è interno al riquadro */
  text.scrollTop=m?Math.max(0,m.offsetTop-24):0;
}

function show(i,opts={}){
  cur=i; const c=CARTE[i];
  $$("#memTabs button").forEach((b,j)=>{b.classList.toggle("on",j===i);b.setAttribute("aria-selected",j===i);});
  box.style.backgroundImage=`url(assets/memoriali/${c.id}-t.jpg)`;
  pic.src=`assets/memoriali/${c.id}.jpg`;
  pic.alt=`Fotogramma ${c.fot} del microfilm dei Memoriali di Bologna, anno 1405: una pagina fitta di scrittura notarile corsiva`;
  $("#memFull").href=pic.src;
  lens.style.backgroundImage=`url(${pic.src})`;
  $("#memKicker").textContent=`Memoriali di Bologna · 1405 · fotogramma ${c.fot}`;
  $("#memTitle").textContent=c.titolo;
  $("#memActs").innerHTML=c.atti.map((a,j)=>`<button data-j="${j}"><span class="d">${a.d?fmtD(a.d):"—"}</span><span class="t">${a.tipo}${a.lire?` · <b>${a.lire} lire</b>`:""}</span><span class="x">${a.txt}</span></button>`).join("");
  $$("#memActs button").forEach(b=>b.addEventListener("click",()=>pickAct(+b.dataset.j)));
  lang=opts.lang||"it"; mark=opts.find||null;
  renderText();
}
function pickAct(j){
  $$("#memActs button").forEach((b,k)=>b.classList.toggle("on",k===j));
  lang="it"; mark=CARTE[cur].atti[j].find; renderText();
}

/* lente */
const ZOOM=2.6;
function moveLens(e){
  const r=box.getBoundingClientRect(), ir=pic.getBoundingClientRect();
  const x=e.clientX-ir.left, y=e.clientY-ir.top;
  if(x<0||y<0||x>ir.width||y>ir.height){lens.style.opacity=0;return;}
  const L=lens.offsetWidth/2;
  lens.style.opacity=1;
  lens.style.left=(e.clientX-r.left-L)+"px"; lens.style.top=(e.clientY-r.top-L)+"px";
  lens.style.backgroundSize=`${ir.width*ZOOM}px ${ir.height*ZOOM}px`;
  lens.style.backgroundPosition=`${-(x*ZOOM-L)}px ${-(y*ZOOM-L)}px`;
}
const fine=window.matchMedia("(hover:hover) and (pointer:fine)").matches;
if(fine){
  box.addEventListener("mousemove",moveLens);
  box.addEventListener("mouseleave",()=>lens.style.opacity=0);
}else{
  $("#memHint").textContent="Apri la carta a piena risoluzione e allarga con le dita per leggere la scrittura.";
}

/* linea del tempo */
(function(){
  const ev=[]; CARTE.forEach((c,i)=>c.atti.forEach((a,j)=>{ if(a.d) ev.push({...a,i,j}); }));
  const t0=Date.UTC(1405,0,1), t1=Date.UTC(1405,1,22), W=760, H=212, X=d=>{const [y,m,g]=d.split("-");return 40+(Date.UTC(+y,m-1,+g)-t0)/(t1-t0)*(W-80);};
  ev.sort((a,b)=>a.d<b.d?-1:1);
  const ticks=[["1405-01-01","1 gen"],["1405-01-15","15 gen"],["1405-02-01","1 feb"],["1405-02-15","15 feb"]];
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Linea del tempo dei cinque atti datati, gennaio e febbraio 1405">`;
  s+=`<line x1="30" x2="${W-30}" y1="120" y2="120" class="ax"/>`;
  ticks.forEach(([d,l])=>{const x=X(d);s+=`<line x1="${x}" x2="${x}" y1="116" y2="124" class="ax"/><text x="${x}" y="142" class="tk">${l}</text>`;});
  ev.forEach((e,k)=>{const x=X(e.d), r=5+Math.sqrt(e.lire)*1.5, up=k%2===0;
    s+=`<g class="ev" tabindex="0" role="button" data-i="${e.i}" data-j="${e.j}" aria-label="${fmtD(e.d)}: ${e.tipo}, ${e.lire} lire. Apri la carta">`+
       `<circle cx="${x}" cy="120" r="${r}"/>`+
       `<text x="${x}" y="${up?120-r-22:120+r+34}" class="lb">${e.tipo}</text>`+
       `<text x="${x}" y="${up?120-r-8:120+r+48}" class="lv">${fmtD(e.d)} · ${e.lire} lire</text></g>`;});
  s+=`</svg>`;
  const tl=$("#memTl"); tl.innerHTML=s;
  $$(".ev",tl).forEach(g=>{const go=()=>{show(+g.dataset.i);pickAct(+g.dataset.j);host.scrollIntoView({behavior:"smooth",block:"start"});};
    g.addEventListener("click",go); g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go();}});});
})();

/* origini dei frati */
$("#memOrig").innerHTML=ORIG.map(([n,k])=>`<span>${n}${k?` <b>×${k}</b>`:""}</span>`).join("");

/* errori da verificare */
$("#memFlags").innerHTML=FLAGS.map((f,i)=>`<li><b>${f.h}</b><p>${f.p}</p><button class="btn sm ghost" data-i="${i}">Vedi nel testo, fotogramma ${CARTE.find(c=>c.id===f.c).fot} →</button></li>`).join("");
$$("#memFlags button").forEach(b=>b.addEventListener("click",()=>{const f=FLAGS[+b.dataset.i];
  show(CARTE.findIndex(c=>c.id===f.c),{lang:f.l,find:f.find}); host.scrollIntoView({behavior:"smooth",block:"start"});}));

show(0);
})();
