const $=s=>document.querySelector(s);
let lang="en",allWorks=[],shown=9,activeFilter="all",artist={},buma={},exhibitions=[];
const copy={
en:{navWorks:"Works",navBuma:"The World of Buma",navAbout:"About",navExhibitions:"Exhibitions",navContact:"Contact",heroEyebrow:"FINE ART · YOGYAKARTA, INDONESIA",heroIntro:"A painterly world shaped by biomorphic forms, curious encounters, and the quiet instinct to explore.",exploreWorks:"Explore selected works",worldKicker:"THE WORLD OF BUMA",worldTitle:"A small being<br>in a <em>vast world.</em>",readStatement:"Read the artist statement ↗",worksKicker:"SELECTED & RECENT WORKS",worksTitle:"Paintings <em>& explorations</em>",worksNote:"Select a work to discover its details.",filterAll:"All works",filterAvailable:"Available",filterSold:"Sold",showMore:"Load more works ↓",aboutKicker:"ABOUT THE ARTIST",aboutTitle:"Looking closer<br>at <em>life forms.</em>",educationLabel:"EDUCATION",basedLabel:"BASED IN",exhibitionsKicker:"EXHIBITION HISTORY",exhibitionsTitle:"In good<br><em>company.</em>",exhibitionsNote:"Selected exhibitions, collaborations, and presentations.",contactKicker:"GET IN TOUCH",contactEyebrow:"FOR COLLECTORS, CURATORS & THE CURIOUS",contactTitle:"For conversations<br>about <em>art & ideas.</em>",detailMedium:"MEDIUM",detailSize:"DIMENSIONS",detailStatus:"STATUS",detailPrice:"PRICE",available:"AVAILABLE",sold:"SOLD"},
id:{navWorks:"Karya",navBuma:"Dunia Buma",navAbout:"Tentang",navExhibitions:"Pameran",navContact:"Kontak",heroEyebrow:"SENI RUPA · YOGYAKARTA, INDONESIA",heroIntro:"Dunia lukisan yang dibentuk oleh wujud biomorfik, perjumpaan yang penuh rasa ingin tahu, dan dorongan untuk menjelajah.",exploreWorks:"Jelajahi karya pilihan",worldKicker:"DUNIA BUMA",worldTitle:"Sosok kecil<br>di <em>dunia luas.</em>",readStatement:"Baca pernyataan seniman ↗",worksKicker:"KARYA PILIHAN & TERBARU",worksTitle:"Lukisan <em>& eksplorasi</em>",worksNote:"Pilih karya untuk melihat detailnya.",filterAll:"Semua karya",filterAvailable:"Tersedia",filterSold:"Terjual",showMore:"Tampilkan karya lainnya ↓",aboutKicker:"TENTANG SENIMAN",aboutTitle:"Mengamati lebih dekat<br><em>bentuk kehidupan.</em>",educationLabel:"PENDIDIKAN",basedLabel:"BERDOMISILI",exhibitionsKicker:"RIWAYAT PAMERAN",exhibitionsTitle:"Bertemu dalam<br><em>ruang seni.</em>",exhibitionsNote:"Pilihan pameran, kolaborasi, dan presentasi karya.",contactKicker:"HUBUNGI",contactEyebrow:"UNTUK KOLEKTOR, KURATOR & SIAPA PUN YANG TERTARIK",contactTitle:"Mari berbincang<br>tentang <em>seni & gagasan.</em>",detailMedium:"MEDIA",detailSize:"DIMENSI",detailStatus:"STATUS",detailPrice:"HARGA",available:"TERSEDIA",sold:"TERJUAL"}
};
const tr=k=>copy[lang][k]||k;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function renderWorks(){
 const list=allWorks.filter(w=>activeFilter==="all"||String(w.year)===activeFilter||w.status===activeFilter),items=list.slice(0,shown);
 $("#artGrid").innerHTML=items.map(w=>`<article class="art-card" data-index="${allWorks.indexOf(w)}" tabindex="0"><div class="art-thumb"><img loading="lazy" src="${esc(w.image)}" alt="${esc(w.title)} by Adwin Lambert"><span class="art-status">${w.status==="sold"?tr("sold"):tr("available")}</span></div><div class="art-caption"><div><h3>${esc(w.title)}</h3><p>${esc(w.dimensions||"")}${w.medium?" · "+esc(w.medium):""}</p></div><span class="art-year">${esc(w.year)}</span></div></article>`).join("");
 $("#showMore").hidden=items.length>=list.length;$("#showMore").textContent=tr("showMore");
 document.querySelectorAll(".art-card").forEach(el=>{const open=()=>openWork(+el.dataset.index);el.addEventListener("click",open);el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open()}})});
}
function openWork(i){
 const w=allWorks[i];if(!w)return;
 $("#dialogImg").src=w.image||"";$("#dialogImg").alt=w.title||"Artwork";
 $("#dialogYear").textContent=`${lang==="id"?"TAHUN":"YEAR"} · ${w.year||""}`;
 $("#dialogTitle").textContent=w.title||"";$("#dialogDescription").textContent=lang==="id"?(w.description_id||""):(w.description_en||"");
 $("#dialogMedium").textContent=w.medium||"—";$("#dialogSize").textContent=w.dimensions||"—";
 $("#dialogStatus").textContent=w.status==="sold"?tr("sold"):tr("available");
 $("#priceRow").hidden=!w.price;$("#dialogPrice").textContent=w.price||"";$("#artDialog").showModal();
}
function renderExhibitions(){
 const groups={};exhibitions.forEach(e=>(groups[e.year]??=[]).push(e));
 $("#exhibitionList").innerHTML=Object.keys(groups).sort((a,b)=>b-a).map(y=>`<div class="exhibition-year"><strong>${esc(y)}</strong><div class="exhibition-items">${groups[y].map(e=>`<div class="exhibition-item"><h3>${esc(e.title)}</h3><p>${esc([e.type,e.venue,e.location].filter(Boolean).join(" · "))}</p></div>`).join("")}</div></div>`).join("");
}
function applyLang(){
 document.documentElement.lang=lang;
 document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;if(copy[lang][k])el.innerHTML=tr(k)});
 $("#bumaText").textContent=lang==="id"?(buma.body_id||buma.subtitle_id||""):(buma.body_en||buma.subtitle_en||"");
 $("#artistStatement").textContent=lang==="id"?(artist.statement_id||""):(artist.statement_en||"");
 $("#education").textContent=lang==="id"?(artist.education_id||""):(artist.education_en||"");
 $("#langSwitch").textContent=lang==="en"?"EN / ID":"ID / EN";renderWorks();
}
async function init(){
 try{
  const files=["data/artworks.json","data/artist.json","data/buma.json","data/exhibitions.json"];
  const [a,p,b,e]=await Promise.all(files.map(u=>fetch(u).then(r=>{if(!r.ok)throw Error("Cannot load "+u);return r.json()})));
  allWorks=Array.isArray(a.artworks)?a.artworks:[];artist=p||{};buma=b||{};exhibitions=Array.isArray(e.exhibitions)?e.exhibitions:[];
  const featured=allWorks.find(w=>w.featured&&w.status!=="sold")||allWorks[0];
  if(featured){$("#heroImage").src=featured.image;$("#heroImage").alt=featured.title+" — Adwin Lambert";$("#heroTitle").textContent=featured.title;$("#heroMeta").textContent=[featured.year,featured.dimensions].filter(Boolean).join(" · ")}
  const portrait=allWorks.find(w=>(w.title||"").toLowerCase()==="portrait of buma")||featured;
  if(portrait){$("#artistImage").src=portrait.image;$("#artistImage").alt=portrait.title+" by Adwin Lambert";$("#artistImageNote").textContent=portrait.title}
  if(artist.email){$("#contactEmail").href="mailto:"+artist.email;$("#contactEmail").textContent=artist.email+" ↗"}
  if(artist.instagram)$("#instagramLink").href=artist.instagram;
  $("#yearNow").textContent=new Date().getFullYear();applyLang();renderExhibitions();
 }catch(err){$("#artGrid").innerHTML="<p>Portfolio content could not be loaded. Please refresh.</p>";console.error(err)}
}
$("#langSwitch").addEventListener("click",()=>{lang=lang==="en"?"id":"en";applyLang()});
document.querySelectorAll(".filter").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));btn.classList.add("active");activeFilter=btn.dataset.filter;shown=9;renderWorks()}));
$("#showMore").addEventListener("click",()=>{shown+=9;renderWorks()});
$("#dialogClose").addEventListener("click",()=>$("#artDialog").close());
$("#artDialog").addEventListener("click",e=>{if(e.target===$("#artDialog"))$("#artDialog").close()});
$("#menuToggle").addEventListener("click",()=>$("#mainNav").classList.toggle("open"));
document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>$("#mainNav").classList.remove("open")));
init();
