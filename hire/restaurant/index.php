<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Red Lantern Kitchen sample</title>
<meta name="robots" content="noindex">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Shrikhand&display=swap">
<style>
:root{color-scheme:light;--red:#c9341f;--deep:#7d1a10;--cream:#fff4df;--leaf:#1f5b3a;--sun:#ffc145;--ink:#2b110b;--mute:#6b4a40}
*{box-sizing:border-box;min-width:0}html{scroll-behavior:smooth}
body{margin:0;background:var(--cream);color:var(--ink);font:17px/1.55 Figtree,system-ui,sans-serif;overflow-x:clip}
h1,h2,h3,p{margin:0}h1,h2{font-family:Shrikhand,Georgia,serif;font-weight:400;line-height:1.08;text-wrap:balance}
h1{font-size:clamp(40px,5.6vw,66px)}h2{font-size:clamp(31px,4.2vw,46px)}h3{font-size:19px;line-height:1.3}
.band{padding:clamp(46px,6vw,84px) max(5vw,16px)}.in{max-width:1180px;margin:auto}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:0 24px;border:0;border-radius:12px;background:var(--sun);color:var(--ink);font:700 17px Figtree,sans-serif;text-decoration:none;cursor:pointer}
.btn:hover{background:#ffd275}.btn:disabled{opacity:.55;cursor:default}:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
.demo{background:var(--ink);color:#fff;font-size:14px;padding:9px max(5vw,16px);text-align:center}
.hero{background:var(--red);color:#fff;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);min-height:min(78vh,700px);overflow:hidden}
.say{padding:20px 24px 50px max(5vw,16px,calc(50vw - 590px));display:flex;flex-direction:column}
nav{display:flex;flex-wrap:wrap;gap:0 22px;align-items:center}nav a{color:#fff;font-weight:600;text-decoration:none;padding:10px 0}nav a:hover{text-decoration:underline;text-underline-offset:5px}
.say>div{margin:auto 0;padding:34px 0}.say p{font-size:20px;margin:18px 0 26px;max-width:34ch}.btns{display:flex;flex-wrap:wrap;gap:12px}
.ghost{background:transparent;color:#fff;box-shadow:inset 0 0 0 2px #fff}.ghost:hover{background:var(--deep)}
.now{margin-top:20px!important;font-size:16px!important;font-weight:600}
.hero svg{display:block;width:100%;height:100%;min-height:340px}
.menu{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:clamp(26px,4vw,56px);align-items:start}
.tabs{display:flex;flex-wrap:wrap;gap:8px;margin:24px 0 8px}.tabs button{min-height:44px;padding:0 16px;border:2px solid var(--deep);border-radius:12px;background:none;color:var(--deep);font:600 16px Figtree,sans-serif;cursor:pointer}.tabs button[aria-pressed=true]{background:var(--deep);color:#fff}
.dish{display:grid;grid-template-columns:78px minmax(0,1fr) auto;gap:18px;align-items:center;padding:18px 0;border-bottom:1px solid #e8cfae}.dish svg{width:78px;height:78px;display:block}.dish p{color:var(--mute);font-size:16px}.dish b{font-size:18px}
.q{display:flex;align-items:center;gap:4px}.q button{width:44px;height:44px;border:0;border-radius:12px;background:var(--red);color:#fff;font:700 22px/1 Figtree,sans-serif;cursor:pointer}.q button:hover{background:var(--deep)}.q span{min-width:26px;text-align:center;font-weight:700}
.order{background:var(--leaf);color:#fff;border-radius:18px;padding:24px;position:sticky;top:16px}.order h2{font-size:30px}.order ul{list-style:none;margin:16px 0;padding:0}.order li{display:flex;justify-content:space-between;gap:12px;padding:7px 0}
.sum{display:flex;justify-content:space-between;align-items:baseline;border-top:2px solid #ffffff59;padding:14px 0;font-weight:700}.sum b{font-size:32px}
label{display:block;font-weight:600;margin-bottom:14px}input,select{display:block;width:100%;min-height:48px;margin-top:5px;padding:9px 12px;border:1px solid #a3796b;border-radius:10px;background:#fff;color:var(--ink);font:16px Figtree,sans-serif}
.order .btn{width:100%}.out{white-space:pre-wrap;background:#fff;color:var(--ink);border-radius:12px;padding:14px;margin-top:14px;font:15px/1.5 Figtree,sans-serif}.note{font-size:15px;margin-top:10px}
#table{background:var(--sun)}.two{display:grid;grid-template-columns:1fr 1fr;gap:clamp(28px,5vw,80px)}.fields{display:grid;grid-template-columns:1fr 1fr;gap:0 16px;margin-top:24px}.dark{background:var(--deep);color:#fff}.dark:hover{background:var(--ink)}
.hours{width:100%;border-collapse:collapse;margin-top:24px}.hours td{padding:11px 10px;border-bottom:1px solid #b57f1e}.hours td:last-child{text-align:right}.hours .today{background:var(--ink);color:#fff;font-weight:700}
footer{background:var(--deep);color:#fff}footer p{max-width:56ch;margin:14px 0 24px}
@media(max-width:900px){.hero{grid-template-columns:minmax(0,1fr)}.say{padding-bottom:10px}.hero svg{height:min(92vw,520px)}.menu,.two{grid-template-columns:minmax(0,1fr)}.order{position:static}}
@media(max-width:520px){.dish{grid-template-columns:56px minmax(0,1fr)}.dish svg{width:56px;height:56px}.q{grid-column:2}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style>
</head>
<body>
<div class="demo">Sample website by Shehanly Digital. Red Lantern Kitchen, its dishes, prices and address are made up.</div>
<header class="hero">
<div class="say"><nav aria-label="Main"><a href="#menu">Menu</a><a href="#table">Book a table</a><a href="#table">Opening times</a></nav>
<div><h1>Red Lantern Kitchen</h1><p>Fish from the morning market, grilled over coconut shells and served with all the sides.</p><div class="btns"><a class="btn" href="#menu">Order for pickup</a><a class="btn ghost" href="#table">Book a table</a></div><p class="now" id="now"></p></div></div>
<svg viewBox="0 0 760 700" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A red table from above with grilled fish on a leaf, a bowl of curry, rice, lime and a lit lantern">
<defs>
<radialGradient id="glow"><stop offset="0" stop-color="#ffb14a" stop-opacity=".85"/><stop offset="1" stop-color="#c9341f" stop-opacity="0"/></radialGradient>
<linearGradient id="fish" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e79a4c"/><stop offset="1" stop-color="#a4521f"/></linearGradient>
<linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3f8f55"/><stop offset="1" stop-color="#1f5b3a"/></linearGradient>
<radialGradient id="cur" cx=".4" cy=".35"><stop offset="0" stop-color="#f7a531"/><stop offset="1" stop-color="#d06a12"/></radialGradient>
<g id="lime"><circle r="34" fill="#6fa834"/><circle r="29" fill="#f2f6c4"/><g fill="#b9d65a"><path id="w" d="M0-4L9-24A26 26 0 0 0-9-24z"/><use href="#w" transform="rotate(60)"/><use href="#w" transform="rotate(120)"/><use href="#w" transform="rotate(180)"/><use href="#w" transform="rotate(240)"/><use href="#w" transform="rotate(300)"/></g></g>
<g id="chili"><path d="M0 0C30-22 74-20 104 14 70 4 34 14 6 18z" fill="#f0432a"/><path d="M6 18C34 14 70 4 104 14 72 12 38 24 8 24z" fill="#a81d10"/><path d="M4 8q-20-2-26-16" stroke="#2f7a45" stroke-width="8" fill="none" stroke-linecap="round"/></g>
</defs>
<rect width="760" height="700" fill="#c9341f"/><circle cx="640" cy="90" r="330" fill="url(#glow)"/>
<g stroke="#b32a17" stroke-width="5"><path d="M0 140h760M0 300h760M0 470h760M0 620h760"/></g>
<g transform="translate(370 372)">
<ellipse cx="16" cy="24" rx="296" ry="206" fill="#8f1f12"/><ellipse rx="292" ry="200" fill="#fff4df"/><ellipse rx="258" ry="170" fill="#f3dfbd"/><ellipse cy="-5" rx="258" ry="166" fill="#fffaf0"/>
<g transform="rotate(-9)"><path d="M-236 14C-150-112 110-128 240-22 130 104-120 120-236 14z" fill="url(#leaf)"/><path d="M-236 14C-90 0 90-14 240-22" stroke="#8cc487" stroke-width="5" fill="none"/><g stroke="#2d7447" stroke-width="3"><path d="M-150 8l40-62M-90 4l40-78M-30 0l38-84M40-6l34-80M104-12l26-62M-150 8l54 54M-90 4l56 74M-30 0l56 80M40-6l52 72M104-12l42 52"/></g>
<path d="M-168 20C-120-58 40-70 116-8 40 66-110 80-168 20z" fill="#123d26" opacity=".45" transform="translate(8 14)"/>
<path d="M-172 10C-118-68 44-76 118-14L188-64C178-28 178 12 192 48L118 4C44 62-112 76-172 10z" fill="url(#fish)"/>
<path d="M-172 10C-112 76 44 62 118 4 40 34-90 46-172 10z" fill="#7a3714" opacity=".55"/><path d="M-40-58C-10-92 40-90 62-46z" fill="#a4521f"/>
<g stroke="#4a1d0b" stroke-width="9" stroke-linecap="round"><path d="M-72-42l-24 78M-26-50l-26 92M22-48l-26 88M66-36l-20 62"/></g><path d="M-112-34q-22 40 4 76" stroke="#7a3714" stroke-width="6" fill="none"/><circle cx="-134" cy="-2" r="11" fill="#fff4df"/><circle cx="-135" cy="-2" r="6" fill="#2b110b"/></g>
<use href="#lime" transform="translate(-196 96)"/><use href="#lime" transform="translate(-146 126) scale(.86) rotate(24)"/>
<g fill="#4f9d4a"><path d="M170 84q28-30 44 2-26 22-44-2zM194 108q34-10 34 20-30 8-34-20zM152 112q-4 34 26 34 6-30-26-34z"/></g>
</g>
<g transform="translate(600 150)"><circle cx="12" cy="18" r="116" fill="#8f1f12"/><circle r="114" fill="#1f5b3a"/><circle r="98" fill="#123d26"/><circle r="92" fill="url(#cur)"/><g fill="#ffd9a0"><path d="M-40-20q26-30 50 0-6 24-26 24-24 0-24-24zM14 26q26-24 46 4-8 22-26 20-20-2-20-24zM-52 34q20-20 38 0-4 18-20 18-18 0-18-18z"/></g><path d="M-60-40C-20-74 40-66 62-28" stroke="#fff0c9" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/><g fill="#3f8f55"><circle cx="30" cy="-30" r="8"/><circle cx="-8" cy="54" r="7"/><circle cx="52" cy="-2" r="6"/></g></g>
<g transform="translate(136 134)"><circle cx="12" cy="18" r="98" fill="#8f1f12"/><circle r="96" fill="#ffc145"/><circle r="82" fill="#e59d1c"/><path d="M-70 8C-74-46-30-76 8-70 56-64 78-22 68 22 56 64 6 78-32 62-56 52-68 34-70 8z" fill="#fffaf0"/><path d="M68 22C56 64 6 78-32 62-56 52-68 34-70 8-40 44 20 52 68 22z" fill="#eadcc0"/><g stroke="#d9c7a2" stroke-width="5" stroke-linecap="round"><path d="M-30-30l12 5M6-42l12-4M32-14l10 7M-42 4l12-3M-6-8l12 4M10 20l12-5M-22 30l11 5"/></g><path d="M-6-14q20-24 40-2-18 20-40 2z" fill="#3f8f55"/></g>
<use href="#chili" transform="translate(598 566) rotate(-18)"/><use href="#chili" transform="translate(628 610) rotate(8) scale(.86)"/>
<g transform="translate(92 606)"><circle cx="8" cy="12" r="62" fill="#8f1f12"/><circle r="60" fill="#fff4df"/><circle r="48" fill="#a81d10"/><path d="M-30-14C-12-34 20-32 32-10" stroke="#f0785f" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="#ffc145"><circle cx="-10" cy="10" r="4"/><circle cx="12" cy="16" r="4"/><circle cx="4" cy="-8" r="4"/><circle cx="24" cy="4" r="3"/></g></g>
</svg>
</header>
<main>
<section class="band" id="menu"><div class="in menu"><div><h2>Pick your dinner</h2><div class="tabs" id="tabs" role="group" aria-label="Show dishes"></div><div id="dishes"></div></div>
<aside class="order" aria-label="Your order"><h2>Your order</h2><ul id="lines"></ul><div class="sum"><span>Total</span><b id="total"></b></div><label>Pickup time<select id="when"></select></label><button class="btn" id="send" type="button">Prepare order</button><div class="out" id="out" hidden></div><p class="note" id="said" role="status"></p></aside></div></section>
<section class="band" id="table"><div class="in two"><div><h2>Book a table</h2><form id="book"><div class="fields"><label>Date<input type="date" id="date" required></label><label>Time<select id="time"></select></label><label>People<select id="people"></select></label><label>Your name<input id="name" maxlength="60" autocomplete="name" required></label></div><button class="btn dark">Prepare table request</button></form><div class="out" id="tout" hidden></div><p class="note" id="tsaid" role="status"></p></div>
<div><h2>Come and eat</h2><table class="hours" id="hours"></table><p style="margin-top:18px">14 Harbour Lane, beside the old fish market.<br>Phone 555 0142</p></div></div></section>
</main>
<footer class="band"><div class="in"><h2>Want a site like this for your restaurant?</h2><p>Shehanly Digital builds websites for restaurants, cafes and small hotels, with your own dishes, photos and prices.</p><a class="btn" href="/hire/#brief">Message Shehanly Digital</a></div></footer>
<script>{
const $=i=>document.getElementById(i),usd=n=>'$'+n.toFixed(2),pad=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const D=[['Whole grilled snapper','Lime, chili and garlic, on a banana leaf',14.5,'Seafood','fish'],['Coconut prawn curry','Roasted spices, coconut milk, steamed rice',12,'Seafood','curry'],['Charcoal chicken','Half a chicken, tamarind glaze, burnt lime',11,'Grill','grill'],['Black pepper beef','Seared strips, peppers and onion',12.5,'Grill','grill'],['Jackfruit curry','Slow-cooked young jackfruit, dark spices',9,'Vegetarian','veg'],['Dhal and flatbread','Red lentils, curry leaves, two warm flatbreads',7.5,'Vegetarian','curry'],['Mango and lime salad','Green mango, peanuts, mint',6.5,'Vegetarian','veg'],['Coconut custard','Palm sugar, cardamom, roasted cashew',5,'Sweet','sweet']];
const pic={fish:'<path d="M14 40C26 22 48 22 58 38l12-10v24L58 42C48 58 26 58 14 40z" fill="#c26a2c"/><path d="M30 30l-5 20M40 29l-5 23M50 32l-4 17" stroke="#4a1d0b" stroke-width="3"/><circle cx="22" cy="38" r="2.5" fill="#fff"/>',curry:'<circle cx="39" cy="39" r="24" fill="#e2831d"/><circle cx="32" cy="35" r="7" fill="#ffd9a0"/><circle cx="47" cy="43" r="8" fill="#ffd9a0"/><circle cx="43" cy="27" r="4" fill="#3f8f55"/>',grill:'<path d="M18 44c-2-16 14-26 28-20 14 5 18 20 8 28-10 9-34 8-36-8z" fill="#8a3d17"/><path d="M28 28l18 24M38 24l16 22M22 38l14 18" stroke="#3a1508" stroke-width="4"/>',veg:'<path d="M18 46c0-20 18-30 40-28 0 22-16 36-34 32z" fill="#3f8f55"/><path d="M20 52c8-14 20-24 34-30" stroke="#bfe0a8" stroke-width="3" fill="none"/>',sweet:'<path d="M20 48c0-16 6-24 19-24s19 8 19 24z" fill="#f3c25b"/><path d="M22 34c4-7 9-10 17-10s13 3 17 10c-8 8-26 8-34 0z" fill="#8a3d17"/>'};
const H=[['Sunday',12,21],['Monday',0,0],['Tuesday',12,22],['Wednesday',12,22],['Thursday',12,22],['Friday',12,23],['Saturday',12,23]],t=new Date(),n={0:1,5:2,7:1};let f='All';
const clock=h=>(h%12||12)+(h<12?' am':' pm');
const menu=()=>{$('tabs').innerHTML=['All','Seafood','Grill','Vegetarian','Sweet'].map(x=>`<button type="button" aria-pressed="${x===f}" data-f="${x}">${x}</button>`).join('');
$('dishes').innerHTML=D.map((d,i)=>f!=='All'&&d[3]!==f?'':`<div class="dish"><svg viewBox="0 0 78 78" aria-hidden="true"><circle cx="41" cy="42" r="36" fill="#e8cfae"/><circle cx="39" cy="39" r="37" fill="#fff"/><circle cx="39" cy="39" r="30" fill="#fbeed6"/>${pic[d[4]]}</svg><div><h3>${d[0]}</h3><p>${d[1]}</p><b>${usd(d[2])}</b></div><div class="q"><button type="button" data-i="${i}" data-s="-1" aria-label="Remove one ${d[0]}">&minus;</button><span>${n[i]||0}</span><button type="button" data-i="${i}" data-s="1" aria-label="Add one ${d[0]}">+</button></div></div>`).join('')};
const cart=()=>{const k=Object.keys(n).filter(i=>n[i]);$('lines').innerHTML=k.length?k.map(i=>`<li><span>${n[i]} × ${D[i][0]}</span><span>${usd(n[i]*D[i][2])}</span></li>`).join(''):'<li>Nothing yet. Add a dish from the menu.</li>';$('total').textContent=usd(k.reduce((a,i)=>a+n[i]*D[i][2],0));$('send').disabled=!k.length;$('out').hidden=true;$('said').textContent=''};
$('tabs').onclick=e=>{const b=e.target.closest('[data-f]');if(b){f=b.dataset.f;menu();$('tabs').querySelector(`[data-f="${f}"]`).focus()}};
$('dishes').onclick=e=>{const b=e.target.closest('[data-i]');if(b){const{i,s}=b.dataset;n[i]=Math.max(0,Math.min(20,(n[i]||0)+ +s));b.parentNode.querySelector('span').textContent=n[i];cart()}};
$('when').innerHTML=['In 30 minutes','In 45 minutes','In 1 hour','This evening at 7:00 pm','This evening at 8:00 pm'].map(x=>`<option>${x}</option>`).join('');
$('send').onclick=()=>{const k=Object.keys(n).filter(i=>n[i]);$('out').textContent='Pickup order\n'+k.map(i=>`${n[i]} × ${D[i][0]}`).join('\n')+`\nTotal: ${$('total').textContent}\nPickup: ${$('when').value}`;$('out').hidden=false;$('said').textContent='Sample only, nothing was sent. On a real site this goes to the restaurant.'};
$('people').innerHTML=[...Array(10)].map((_,i)=>`<option${i===1?' selected':''}>${i+1}</option>`).join('');
const times=()=>{const d=new Date($('date').value+'T12:00'),h=H[d.getDay()]||H[2],o=[];for(let x=h[1];x<h[2]-1;x+=.5)o.push(`${Math.floor(x)%12||12}:${x%1?'30':'00'} ${x<12?'am':'pm'}`);$('time').innerHTML=o.length?o.map(x=>`<option${x==='7:00 pm'?' selected':''}>${x}</option>`).join(''):'<option value="">Closed on Mondays</option>';$('tout').hidden=true;$('tsaid').textContent=''};
const tm=new Date(t);tm.setDate(t.getDate()+1);if(tm.getDay()===1)tm.setDate(tm.getDate()+1);$('date').min=iso(t);$('date').value=iso(tm);$('date').onchange=times;times();
$('book').onsubmit=e=>{e.preventDefault();if(!$('time').value){$('tsaid').textContent='We are closed on Mondays. Choose another day.';return}const d=new Date($('date').value+'T12:00');$('tout').textContent=`Table request\nName: ${$('name').value.trim()}\nDate: ${d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}\nTime: ${$('time').value}\nPeople: ${$('people').value}`;$('tout').hidden=false;$('tsaid').textContent='Sample only, nothing was sent. On a real site this goes to the restaurant.'};
$('hours').innerHTML=[2,3,4,5,6,0,1].map(i=>`<tr${i===t.getDay()?' class="today"':''}><td>${H[i][0]}</td><td>${H[i][2]?clock(H[i][1])+' to '+clock(H[i][2]):'Closed'}</td></tr>`).join('');
const h=H[t.getDay()],x=t.getHours();$('now').textContent=!h[2]?'Closed today. Open tomorrow from 12 pm.':x<h[1]?`Opens today at ${clock(h[1])}`:x<h[2]?`Open now, until ${clock(h[2])}`:'Closed for tonight.';
menu();cart();
}</script>
</body>
</html>
