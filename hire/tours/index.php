<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Highline Day Trips sample</title>
<meta name="robots" content="noindex">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;500;600&display=swap">
<style>
:root{color-scheme:light;--pine:#0f3d33;--night:#08261f;--lime:#d3f36b;--mist:#e3efe8;--sun:#ff9d5c;--mute:#476158}
*{box-sizing:border-box;min-width:0}html{scroll-behavior:smooth}
body{margin:0;background:#fff;color:var(--night);font:18px/1.55 Barlow,system-ui,sans-serif;overflow-x:clip}
h1,h2,h3,p{margin:0}h1,h2,h3{font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:700;line-height:1;text-wrap:balance}h2{font-size:clamp(36px,5vw,58px)}h3{font-size:32px}
:focus-visible{outline:3px solid var(--sun);outline-offset:3px}
.demo{background:var(--night);color:#fff;font-size:14px;padding:9px max(5vw,16px);text-align:center}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:0 24px;border:0;border-radius:6px;background:var(--lime);color:var(--night);font:600 18px Barlow,sans-serif;text-decoration:none;cursor:pointer}.btn:hover{background:#e2fa93}
.hero{position:relative;background:#ffcf9e;overflow:hidden}.hero>svg{display:block;width:100%;height:clamp(600px,84vh,800px)}
.over{position:absolute;inset:0;padding:18px max(5vw,16px);text-align:center;color:var(--night)}
nav{display:flex;flex-wrap:wrap;gap:4px 24px;align-items:center}nav b{font:700 27px "Barlow Condensed",sans-serif;margin-right:auto}nav a{color:inherit;font-weight:600;text-decoration:none;padding:8px 0}nav a:hover{text-decoration:underline;text-underline-offset:5px}
.over h1{font-size:clamp(50px,7vw,100px);margin:clamp(16px,4vh,40px) auto 0;max-width:15ch;line-height:.92}.over p{font-size:20px;font-weight:500;margin:16px auto 22px;max-width:40ch}
.band{padding:clamp(48px,7vw,92px) max(5vw,16px)}.in{max-width:1180px;margin:auto}
.flt{display:flex;flex-wrap:wrap;gap:10px;margin:24px 0 8px}.flt button{min-height:44px;padding:0 18px;border:2px solid var(--pine);border-radius:6px;background:#fff;color:var(--pine);font:600 17px Barlow,sans-serif;cursor:pointer}.flt [aria-pressed=true]{background:var(--pine);color:#fff}
.trip{display:grid;grid-template-columns:150px minmax(0,1fr) 220px auto;gap:28px;align-items:center;padding:26px 0;border-bottom:2px solid var(--mist)}.trip .hr{font:700 48px/1 "Barlow Condensed",sans-serif;white-space:nowrap;color:#1c7a5f}.trip .hr small{display:block;font:500 16px Barlow,sans-serif;color:var(--mute)}.trip p{color:var(--mute);margin-top:4px}.trip svg{width:100%;display:block}.trip .btn{background:var(--pine);color:#fff}.trip .btn:hover{background:#1c5b4d}.trip.on{background:var(--mist);margin:0 -20px;padding:26px 20px;border-radius:10px}
#plan{background:var(--pine);color:#fff}.plan{display:grid;grid-template-columns:1fr 1fr;gap:clamp(28px,6vw,88px);align-items:start}
.plan label,.cnt{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:14px 0;border-bottom:1px solid #3a6a5e;font-weight:500}.plan input[type=date]{height:50px;padding:0 12px;border:0;border-radius:6px;font:17px Barlow,sans-serif;color:var(--night);background:#fff}.plan input[type=checkbox]{width:26px;height:26px;margin:0;accent-color:var(--lime)}
.cnt div{display:flex;align-items:center;gap:8px}.cnt button{width:46px;height:46px;border:0;border-radius:6px;background:#fff;color:var(--night);font:600 24px Barlow,sans-serif;cursor:pointer}.cnt button:disabled{opacity:.4;cursor:not-allowed}.cnt output{min-width:34px;text-align:center;font-weight:600;font-size:22px}
.bill{background:var(--lime);color:var(--night);border-radius:10px;padding:30px}.bill .n{font:700 clamp(70px,9vw,112px)/.95 "Barlow Condensed",sans-serif;margin:10px 0}.bill .btn{background:var(--night);color:#fff;width:100%;margin-top:18px}.bill .btn:hover{background:#17473c}#say{min-height:28px;margin-top:12px}
footer{background:var(--night);color:#cfe0d8}footer .in{display:flex;flex-wrap:wrap;gap:20px 48px;justify-content:space-between;align-items:center}footer h2{color:#fff;font-size:38px}footer p{margin-top:6px;max-width:48ch}
@media(max-width:860px){.trip{grid-template-columns:112px 1fr;gap:14px 18px}.trip .hr{font-size:38px}.trip.on{margin:0 -16px;padding:26px 16px}.trip svg{grid-column:1/-1;max-height:90px}.trip .btn{grid-column:1/-1}.plan{grid-template-columns:1fr}nav b{width:100%;text-align:left}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style>
</head>
<body>
<div class="demo">Sample website by Shehanly Digital. Highline Day Trips, its routes and prices are made up.</div>
<header class="hero"><svg viewBox="0 0 1400 800" preserveAspectRatio="xMidYMax slice" role="img" aria-label="A small train crossing a stone bridge between green hills at sunrise">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6bd"/><stop offset=".7" stop-color="#ff9d5c"/></linearGradient></defs><rect width="1400" height="800" fill="url(#s)"/><circle cx="1080" cy="400" r="84" fill="#fff6dc"/>
<path d="M0 470l150-120 110 84 170-170 190 176 130-92 170 130 160-150 150 120 170-90v500H0z" fill="#e58a6a"/><path d="M430 264l70 65-38 8-22 34-30-30-42-16zM1080 328l54 43-36 4-20 20-34-32z" fill="#fff6dc"/>
<path d="M0 560q180-120 380-50t420-20 600 10v400H0z" fill="#5f9a7a"/><path d="M0 610q220-90 460 0t940-60v350H0z" fill="#2c7a5f"/>
<path d="M280 800V588h840v212h-60V690a45 45 0 0 0-90 0v110h-50V690a45 45 0 0 0-90 0v110h-50V690a45 45 0 0 0-90 0v110h-50V690a45 45 0 0 0-90 0v110h-50V690a45 45 0 0 0-90 0v110h-50V690a45 45 0 0 0-90 0v110z" fill="#f3dcc0"/><path d="M270 580h860v18H270z" fill="#b98c6b"/>
<g><rect x="800" y="516" width="190" height="56" rx="8" fill="#d8402f"/><path d="M990 516h22q34 6 38 56h-60z" fill="#d8402f"/><path d="M1000 526h12q16 6 20 22h-32z" fill="#fff6dc"/><rect x="600" y="516" width="190" height="56" rx="8" fill="#d8402f"/><rect x="400" y="516" width="190" height="56" rx="8" fill="#d8402f"/><path d="M400 552h650v8H400z" fill="#ffe6bd"/>
<g fill="#fff6dc"><path d="M416 526h28v20h-28zM456 526h28v20h-28zM496 526h28v20h-28zM536 526h28v20h-28zM616 526h28v20h-28zM656 526h28v20h-28zM696 526h28v20h-28zM736 526h28v20h-28zM816 526h28v20h-28zM856 526h28v20h-28zM896 526h28v20h-28zM936 526h28v20h-28z"/></g><g fill="#08261f"><circle cx="436" cy="574" r="9"/><circle cx="552" cy="574" r="9"/><circle cx="636" cy="574" r="9"/><circle cx="752" cy="574" r="9"/><circle cx="836" cy="574" r="9"/><circle cx="1000" cy="574" r="9"/></g></g>
<path d="M0 640q160-40 330 60t380 100H0zM1400 610q-190 0-330 90t-300 100h630z" fill="#0f3d33"/><g fill="#08261f"><path d="M60 740l44-130 44 130zM140 770l36-110 36 110zM1230 730l50-150 50 150zM1160 770l36-108 36 108zM1320 760l34-104 34 104z"/></g></svg>
<div class="over"><nav aria-label="Main"><b>Highline Day Trips</b><a href="#trips">Trips</a><a href="#plan">Price for your group</a></nav><h1>Up by train, back by dinner</h1><p>Small guided walks in the hills, with lunch and tickets sorted.</p><a class="btn" href="#trips">See the trips</a></div></header>
<main><section class="band" id="trips"><div class="in"><h2>How far do you want to walk?</h2><div class="flt" id="flt" role="group" aria-label="Filter trips by walking"></div><div id="list"></div></div></section>
<section class="band" id="plan"><div class="in plan"><div><h2>Plan your day</h2><p style="margin:10px 0 18px" id="pn"></p>
<label>Day<input type="date" id="date"></label><div class="cnt"><span>Adults</span><div><button type="button" data-w="a" data-d="-1" aria-label="One adult less">-</button><output id="a">2</output><button type="button" data-w="a" data-d="1" aria-label="One adult more">+</button></div></div><div class="cnt"><span>Children under 12, half price</span><div><button type="button" data-w="c" data-d="-1" aria-label="One child less">-</button><output id="c">0</output><button type="button" data-w="c" data-d="1" aria-label="One child more">+</button></div></div><label>Pickup from your hotel, $15 for the group<input type="checkbox" id="pick"></label><label>Rent walking boots, $6 each<input type="checkbox" id="boot"></label></div>
<div class="bill"><h3>Price for everyone</h3><div class="n" id="sum"></div><p id="why"></p><button class="btn" type="button" id="go">Ask for this day</button><p id="say" role="status"></p></div></div></section></main>
<footer class="band"><div class="in"><div><h2>Want a site like this for your tours?</h2><p>Shehanly Digital builds websites for guides, drivers and tour companies, with your own trips and prices.</p></div><a class="btn" href="/hire/#brief">Message Shehanly Digital</a></div></footer>
<script>{
const $=i=>document.getElementById(i),L=['Any distance','Easy','Medium','Hard'],T=[{n:'Tea terraces and the old station',d:'Flat paths, a tasting and the slow train home.',k:4,h:6,l:1,p:42,s:'M0 60Q50 48 100 56T220 50'},{n:'Three waterfalls loop',d:'Wooden steps, spray and a swim if you dare.',k:9,h:8,l:2,p:55,s:'M0 66C25 62 35 34 55 36S85 56 105 48 135 22 150 26 185 50 220 38'},{n:'Cloud ridge at sunrise',d:'A 4 am start. The view makes up for it.',k:14,h:10,l:3,p:68,s:'M0 70Q40 66 70 40T130 6 170 24 220 60'},{n:'Village kitchens walk',d:'Three stops, three cooks, no need for dinner.',k:5,h:5,l:1,p:49,s:'M0 58Q40 40 80 54T150 46 220 56'}];
let f=0,t=1;const n={a:2,c:0};$('flt').innerHTML=L.map((x,i)=>`<button type="button" data-f="${i}" aria-pressed="${!i}">${x}</button>`).join('');
const list=()=>{$('list').innerHTML=T.map((x,i)=>f&&x.l!==f?'':`<article class="trip${i===t?' on':''}"><div class="hr">${x.k} km<small>${x.h} hours in total</small></div><div><h3>${x.n}</h3><p>${x.d}</p></div><svg viewBox="0 0 220 80" role="img" aria-label="Height of the walk, ${L[x.l].toLowerCase()}"><path d="${x.s}V80H0z" fill="#bfe0cf"/><path d="${x.s}" fill="none" stroke="#1c7a5f" stroke-width="4"/></svg><button class="btn" type="button" data-t="${i}" aria-label="Choose ${x.n}, $${x.p} each">Choose, $${x.p}</button></article>`).join('')};
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),d0=new Date();d0.setDate(d0.getDate()+1);$('date').min=iso(d0);d0.setDate(d0.getDate()+13);$('date').value=iso(d0);
const calc=()=>{const x=T[t],g=n.a+n.c,b=n.a*x.p+n.c*x.p/2,off=g>=6?Math.round(b*.1):0,s=b-off+($('pick').checked?15:0)+($('boot').checked?6*g:0);$('pn').textContent=`${x.n}, ${x.k} km, ${x.h} hours`;$('a').textContent=n.a;$('c').textContent=n.c;$('sum').textContent='$'+(s%1?s.toFixed(2):s);$('why').textContent=`${g} ${g>1?'people':'person'}, lunch and train tickets included.`+(off?` You save $${off} as a group of 6 or more.`:g>3?` Bring ${6-g} more and everyone gets 10% off.`:'');
document.querySelectorAll('.cnt button').forEach(b=>{const v=n[b.dataset.w]+ +b.dataset.d;b.disabled=v<(b.dataset.w==='a'?1:0)||g+ +b.dataset.d>12});$('say').textContent=''};
$('flt').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;f=+b.dataset.f;$('flt').querySelectorAll('button').forEach(z=>z.setAttribute('aria-pressed',z===b));list()});
$('list').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){t=+b.dataset.t;list();calc();$('plan').scrollIntoView()}});
$('plan').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(b){n[b.dataset.w]+=+b.dataset.d;calc()}});$('plan').addEventListener('change',calc);
$('go').addEventListener('click',()=>{const v=$('date').value;$('say').textContent=!v||v<$('date').min?'Choose a day from tomorrow on.':'Sample only, nothing was sent. On a real site the guide gets your request.'});list();calc();
}</script>
</body>
</html>
