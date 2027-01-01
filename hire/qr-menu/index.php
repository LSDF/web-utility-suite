<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tin Kite Cafe menu, a QR menu sample</title>
<meta name="description" content="A sample QR menu by Shehanly Digital. Guests scan the code on the table and the menu opens on their phone.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0f3d5c">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gabarito:wght@400;500;700;800&family=Noto+Sans+Sinhala:wght@400;500&display=swap">
<style>
:root{color-scheme:light;--sky:#dcecf3;--deep:#0f3d5c;--ink:#0b2536;--mute:#48616f;--kite:#ee5a24;--lemon:#ffd447;--line:#b4cedb}
*{box-sizing:border-box;min-width:0}html{scroll-behavior:smooth;scroll-padding-top:70px}
body{margin:0;background:var(--sky);color:var(--ink);font:18px/1.45 Gabarito,system-ui,sans-serif;overflow-x:clip}
body.has{padding-bottom:84px}
h1,h2,h3,p{margin:0}.in{max-width:640px;margin:auto;padding:0 20px}
[lang=si]{font-family:"Noto Sans Sinhala",sans-serif}
:focus-visible{outline:3px solid var(--kite);outline-offset:3px}
.demo{background:var(--ink);color:#fff;font-size:14px;padding:9px 16px;text-align:center}
header{background:var(--deep);color:#fff;position:relative;overflow:hidden}
header .in{position:relative;padding-top:34px;padding-bottom:38px}
header svg{position:absolute;right:max(-30px,calc(50% - 350px));top:0;width:250px;height:100%}
h1{font-size:clamp(50px,15vw,76px);font-weight:800;line-height:.88;letter-spacing:-.02em}
header p{margin-top:18px;max-width:22ch;font-size:18px}.open{display:block;white-space:nowrap;font-weight:700;color:var(--lemon)}
nav{position:sticky;top:0;z-index:2;background:var(--sky);border-bottom:2px solid var(--deep)}
nav .in{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;padding:0 12px}nav .in::-webkit-scrollbar{display:none}
nav a{flex:none;color:var(--ink);font-weight:500;text-decoration:none;padding:15px 10px 12px;border-bottom:5px solid transparent}nav a[aria-current]{border-color:var(--kite);font-weight:700}
.veg{display:flex;align-items:center;gap:12px;margin-top:22px;min-height:44px;font-weight:500;cursor:pointer}.veg input{width:24px;height:24px;margin:0;accent-color:var(--deep)}
.today{background:var(--lemon);border-radius:6px;padding:20px;margin-top:16px;display:grid;grid-template-columns:1fr auto;gap:4px 16px;align-items:center}.today h2{font-size:28px;line-height:1.05}.today p{grid-column:1}.today .add{grid-row:1/span 3;grid-column:2}
section h2{font-size:36px;font-weight:800;letter-spacing:-.01em;margin:42px 0 4px}section h2 span{display:block;font-size:17px;font-weight:400;color:var(--mute);letter-spacing:0}
ul{list-style:none;margin:0;padding:0}
.dish{display:grid;grid-template-columns:1fr auto 48px;gap:0 14px;align-items:center;padding:16px 0;border-bottom:1px solid var(--line)}
.dish h3{font-size:20px;font-weight:700;line-height:1.2}.dish [lang=si]{font-size:15px;color:var(--mute)}.dish p{font-size:16px;color:var(--mute)}
.price{font-weight:700;font-size:19px;white-space:nowrap;font-variant-numeric:tabular-nums}.tag{color:#1d6b3c;font-size:15px;font-weight:500}.hot{color:#b53a0c}
.add{width:48px;height:48px;border:0;border-radius:50%;background:var(--deep);color:#fff;font:700 24px/1 Gabarito,sans-serif;cursor:pointer}.add:hover{background:var(--ink)}.add.on{background:var(--kite);color:var(--ink);font-size:20px}
.out h3,.out .price{text-decoration:line-through;color:var(--mute)}.gone{font-size:15px;font-weight:700;color:#a3320a;grid-column:2/4;text-align:right}
.bar{position:fixed;inset:auto 0 0;z-index:3;background:var(--ink);color:#fff;border:0;width:100%;min-height:68px;padding:10px 20px;font:700 19px Gabarito,sans-serif;cursor:pointer}.bar span{max-width:600px;margin:auto;display:flex;justify-content:space-between;gap:16px}.bar[hidden]{display:none}
dialog{border:0;border-radius:10px;padding:24px;width:min(520px,calc(100vw - 24px));max-height:88vh;color:var(--ink);background:#fff}dialog::backdrop{background:#0b2536cc}dialog h2{font-size:30px}dialog li{display:grid;grid-template-columns:1fr auto;gap:4px 14px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line);font-size:20px}
.q{display:flex;align-items:center;gap:8px}.q button{width:44px;height:44px;border:2px solid var(--deep);border-radius:50%;background:none;color:var(--deep);font:700 22px/1 Gabarito,sans-serif;cursor:pointer}.q b{min-width:24px;text-align:center}
.sum{display:flex;justify-content:space-between;font-size:26px;font-weight:800;padding:16px 0}.btn{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:0 22px;border:0;border-radius:6px;background:var(--lemon);color:var(--ink);font:700 18px Gabarito,sans-serif;text-decoration:none;cursor:pointer}dialog .btn{width:100%;background:var(--deep);color:#fff}
.soft{color:var(--mute);font-size:16px;margin:28px 0}
footer{background:var(--deep);color:#fff;padding:38px 0 44px;margin-top:20px}footer h2{font-size:32px;line-height:1.05;text-wrap:balance}footer p{margin:12px 0 20px}footer a:not(.btn){color:#fff;display:inline-block;padding:12px 0;margin-left:16px}
@media(prefers-reduced-motion:no-preference){header svg g.fly{animation:fly 7s ease-in-out infinite alternate;transform-origin:130px 110px}@keyframes fly{from{transform:rotate(-4deg)}to{transform:rotate(5deg) translateY(8px)}}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style>
</head>
<body>
<div class="demo">Sample QR menu by Shehanly Digital. Tin Kite Cafe, its dishes and prices are made up.</div>
<header><svg viewBox="0 0 250 260" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g class="fly"><path d="M150 14L214 84 128 166 84 70z" fill="#ffd447"/><path d="M150 14L214 84 84 70z" fill="#ee5a24"/><path d="M84 70L128 166 139 76z" fill="#dcecf3"/><path d="M150 14L128 166M84 70l130 14" stroke="#0b2536" stroke-width="3"/><path d="M128 166c-34 22 20 34-8 58s-46 8-62 40" stroke="#dcecf3" stroke-width="3" fill="none"/><path d="M118 184l-18-8 4 20zM118 184l18 8-4-20z" fill="#ee5a24"/><path d="M110 232l-20-2 10 16zM110 232l18 6-8-18z" fill="#ffd447"/></g></svg>
<div class="in"><h1>Tin<br>Kite<br>Cafe</h1><p>Short eats, kottu and very good tea. <span class="open">Open 7 am to 10 pm</span></p></div></header>
<nav aria-label="Menu sections"><div class="in" id="nav"></div></nav>
<main class="in"><label class="veg"><input type="checkbox" id="veg"> Show only vegetarian dishes</label>
<div class="today" id="today"></div><div id="menu"></div>
<p class="soft">Please tell us about any food allergy before you order. Prices are in rupees and include tax.</p></main>
<button class="bar" id="bar" hidden><span><span id="count"></span><span id="total"></span></span></button>
<dialog id="list" aria-labelledby="lh"><h2 id="lh">Show this to your waiter</h2><ul id="lines"></ul><div class="sum"><span>Total</span><span id="sum"></span></div><p class="soft" style="margin:0 0 16px">This sample doesn't send an order.</p><button class="btn" id="close">Back to the menu</button></dialog>
<footer><div class="in"><h2>Want a menu like this on your tables?</h2><p>We put in your own dishes, prices, colours and photos. When a price changes, the printed code stays the same.</p><a class="btn" href="/hire/#brief">Ask Shehanly Digital</a><a href="/hire/qr-menu/card/">See the table card</a></div></footer>
<script>{
// name, Sinhala name, text, price, v: vegetarian, h: hot, x: sold out
const M=[['Breakfast','until 11 am',[['String hoppers','ඉඳි ආප්ප','Ten, with dhal and pol sambol',380,'v'],['Egg hopper','බිත්තර ආප්ප','One crisp hopper with a soft egg',180,''],['Pol roti','පොල් රොටි','Two, with lunu miris',300,'vh'],['Kiribath','කිරිබත්','Milk rice with lunu miris or jaggery',350,'v']]],
['Short eats','from the glass case',[['Fish bun','මාළු පාන්','Baked this morning',120,''],['Vegetable roti','එළවළු රොටි','Folded, with pepper and leeks',130,'vh'],['Chicken roll','චිකන් රෝල්ස්','Crumbed and fried',180,'h'],['Ulundu vadai','උළුඳු වඩේ','Two, with coconut chutney',200,'vx']]],
['Kottu and rice','from 11 am',[['Chicken kottu','චිකන් කොත්තු','Chopped roti, egg, leeks and curry gravy',950,'h'],['Cheese kottu','චීස් කොත්තු','With vegetables and plenty of cheese',1100,'v'],['Rice and curry','බත් සහ කරි','Red rice, fish, three vegetables, papadam',750,'h'],['Vegetable fried rice','එළවළු ෆ්‍රයිඩ් රයිස්','With chili paste on the side',700,'v']]],
['Drinks','all day',[['Plain tea','තේ','Strong, with ginger if you like',80,'v'],['Milk tea','කිරි තේ','Pulled, with a good foam',150,'v'],['Iced coffee','අයිස් කෝපි','Sweet, milky and very cold',350,'v'],['King coconut','තැඹිලි','Opened when you order',200,'v'],['Lime juice','දෙහි බීම','With salt, sugar or both',250,'v']]],
['Sweet','',[['Watalappan','වටලප්පන්','Coconut milk, jaggery and cashew',400,'v'],['Curd and treacle','කිරි සහ පැණි','Buffalo curd with kithul treacle',350,'v']]]];
const T={n:'Prawn kottu',t:'Today only, with a cup of plain tea',p:1350},$=i=>document.getElementById(i),rs=n=>'Rs '+n.toLocaleString('en-US'),P={},n={};let veg=false;
const btn=i=>`<button class="add${n[i]?' on':''}" data-add="${i}" aria-label="Add ${P[i][0]}${n[i]?', '+n[i]+' in your list':''}">${n[i]||'+'}</button>`;
M.forEach((s,a)=>s[2].forEach((d,b)=>P[a+'-'+b]=[d[0],d[3]]));P.t=[T.n,T.p];
$('nav').innerHTML=M.map((s,a)=>`<a href="#s${a}">${s[0]}</a>`).join('');
const draw=()=>{$('today').hidden=veg;$('today').style.display=veg?'none':'';$('today').innerHTML=`<h2>${T.n}</h2><p>${T.t}</p><p class="price">${rs(T.p)}</p>${btn('t')}`;
$('menu').innerHTML=M.map((s,a)=>{const l=s[2].map((d,b)=>veg&&!d[4].includes('v')?'':`<li class="dish${d[4].includes('x')?' out':''}"><div><h3>${d[0]}</h3><span lang="si">${d[1]}</span><p>${d[2]}${d[4].includes('v')?' <span class="tag">Vegetarian</span>':''}${d[4].includes('h')?' <span class="tag hot">Spicy</span>':''}</p></div>${d[4].includes('x')?'<span class="gone">Sold out today</span>':`<span class="price">${rs(d[3])}</span>${btn(a+'-'+b)}`}</li>`).join('');return `<section id="s${a}"><h2>${s[0]}${s[1]?`<span>${s[1]}</span>`:''}</h2><ul>${l||'<li class="dish"><p>Nothing vegetarian here today.</p></li>'}</ul></section>`}).join('');look()};
const cart=()=>{const k=Object.keys(n).filter(i=>n[i]),c=k.reduce((a,i)=>a+n[i],0),t=rs(k.reduce((a,i)=>a+n[i]*P[i][1],0));$('bar').hidden=!c;document.body.classList.toggle('has',!!c);$('count').textContent=`See your list (${c})`;$('total').textContent=$('sum').textContent=t;
$('lines').innerHTML=k.map(i=>`<li><span>${P[i][0]}</span><span class="q"><button data-s="-1" data-i="${i}" aria-label="One less ${P[i][0]}">&minus;</button><b>${n[i]}</b><button data-s="1" data-i="${i}" aria-label="One more ${P[i][0]}">+</button></span></li>`).join('');if(!c&&$('list').open)$('list').close()};
document.querySelector('main').onclick=e=>{const b=e.target.closest('[data-add]');if(!b)return;const i=b.dataset.add;n[i]=Math.min(20,(n[i]||0)+1);b.outerHTML=btn(i);document.querySelector(`[data-add="${i}"]`).focus({preventScroll:true});cart()};
$('lines').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;const{i,s}=b.dataset;n[i]=Math.max(0,Math.min(20,n[i]+ +s));cart();const f=$('lines').querySelector(`[data-i="${i}"][data-s="${s}"]`);if(f)f.focus()};
$('bar').onclick=()=>$('list').showModal();$('close').onclick=()=>$('list').close();$('list').onclose=draw;
$('veg').onchange=e=>{veg=e.target.checked;draw()};
const look=()=>{let c=0;M.forEach((_,a)=>{const s=$('s'+a);if(s&&s.getBoundingClientRect().top<140)c=a});if(innerHeight+scrollY>=document.querySelector('main').offsetTop+document.querySelector('main').offsetHeight)c=M.length-1;[...$('nav').children].forEach((x,a)=>{if(a===c){if(!x.hasAttribute('aria-current')){x.setAttribute('aria-current','true');$('nav').scrollTo({left:x.offsetLeft-$('nav').offsetLeft-60})}}else x.removeAttribute('aria-current')})};
addEventListener('scroll',look,{passive:true});draw();cart();
}</script>
</body>
</html>
