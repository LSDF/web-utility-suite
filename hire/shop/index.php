<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Odd Kiln sample</title>
<meta name="robots" content="noindex">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rethink+Sans:wght@400;500;600;700;800&display=swap">
<style>
:root{color-scheme:light;--blue:#1f3fd1;--deep:#14235f;--clay:#d9713f;--ice:#e6edff;--mute:#4c587f}
*{box-sizing:border-box;min-width:0}html{scroll-behavior:smooth}
body{margin:0;background:#fff;color:var(--deep);font:17px/1.55 "Rethink Sans",system-ui,sans-serif;overflow-x:clip}
h1,h2,h3,p{margin:0}h1,h2,h3{line-height:1.05;font-weight:800;text-wrap:balance}h2{font-size:clamp(30px,4.2vw,46px);letter-spacing:-.02em}
:focus-visible{outline:3px solid var(--clay);outline-offset:3px}svg{display:block;width:100%}
.demo{background:var(--deep);color:#fff;font-size:14px;padding:9px max(5vw,16px);text-align:center}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 22px;border:0;border-radius:99px;background:var(--deep);color:#fff;font:700 16px "Rethink Sans",sans-serif;text-decoration:none;cursor:pointer}.btn:hover{background:#26398a}
.hero{background:var(--blue);color:#fff;overflow:hidden}
.bar{display:flex;gap:20px;align-items:center;padding:18px max(5vw,16px)}.bar b{font-size:24px;font-weight:800;margin-right:auto}.bar .btn{background:#fff;color:var(--deep)}.bar .btn:hover{background:var(--ice)}
.hero h1{font-size:clamp(56px,13.4vw,206px);letter-spacing:-.055em;padding:12px max(5vw,16px) 0;line-height:.88}
.hero p{padding:22px max(5vw,16px) 0;font-size:20px;max-width:660px}
.hero svg{margin-top:-10px}
.band{padding:clamp(48px,7vw,88px) max(5vw,16px)}.in{max-width:1240px;margin:auto}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:36px 24px;margin-top:34px}
.item .pic{border-radius:22px;background:var(--ice);padding:16px}.item h3{font-size:22px;margin-top:16px}.item .r{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:12px}.item .r strong{font-size:24px}.item p{color:var(--mute);margin-top:5px}
.sw{display:flex;gap:4px;margin-top:10px}.sw button{width:44px;height:44px;padding:9px;border:0;background:none;cursor:pointer;border-radius:50%}.sw i{display:block;width:26px;height:26px;border-radius:50%;border:1px solid #14235f55}.sw [aria-pressed=true] i{box-shadow:0 0 0 3px #fff,0 0 0 6px var(--blue)}
.how{background:var(--clay);color:#2a0f04}.how .in{display:grid;grid-template-columns:1fr 1fr;gap:20px 60px;align-items:start}.how p+p{margin-top:12px}
dialog{border:0;padding:0;margin:0 0 0 auto;width:min(440px,100vw);max-width:none;height:100dvh;max-height:none;color:inherit}dialog::backdrop{background:#0a1440aa}
.cart{padding:24px;min-height:100%;display:flex;flex-direction:column}.cart header{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}.cart h2{font-size:30px}.cart ul{list-style:none;margin:0;padding:0}
.cart li{display:grid;grid-template-columns:72px 1fr auto;gap:14px;align-items:center;padding:14px 0;border-bottom:1px solid #d5def6}.cart li svg{background:var(--ice);border-radius:12px}.q{display:flex;align-items:center;gap:6px;margin-top:4px}.q button,.x{width:44px;height:44px;border:1px solid #a9b6dd;border-radius:50%;background:#fff;color:inherit;font:700 18px "Rethink Sans",sans-serif;cursor:pointer}.q span{min-width:24px;text-align:center}
.tot{margin-top:auto;padding-top:22px}.tot div{display:flex;justify-content:space-between;padding:5px 0}.tot .big{font-size:28px;font-weight:800}.tot .btn{width:100%;margin-top:14px;background:var(--blue)}#say{min-height:26px;margin-top:10px;font-size:16px}
footer{background:var(--deep);color:#d6def8}footer .in{display:flex;flex-wrap:wrap;gap:20px 48px;justify-content:space-between;align-items:center}footer h2{color:#fff;font-size:30px}footer p{margin-top:6px;max-width:48ch}footer .btn{background:#fff;color:var(--deep)}footer .btn:hover{background:var(--ice)}
@media(max-width:860px){.grid{grid-template-columns:1fr 1fr}.how .in{grid-template-columns:1fr}}@media(max-width:520px){.grid{grid-template-columns:1fr}.hero svg{width:190%;margin-left:-45%}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style>
</head>
<body>
<div class="demo">Sample online shop by Shehanly Digital. Odd Kiln, its pots and prices are made up.</div>
<header class="hero"><div class="bar"><b>Odd Kiln</b><button class="btn" type="button" id="open">Cart,&nbsp;<span id="count">0</span>&nbsp;items</button></div>
<h1>Pots with personality</h1><p>Thrown by hand in small batches, so no two are quite the same. Free delivery over $80.</p><div id="shelf"></div></header>
<main><section class="band"><div class="in"><h2>Pick a shape, then a glaze</h2><div class="grid" id="grid"></div></div></section>
<section class="band how"><div class="in"><h2>Wobbly on purpose</h2><div><p>Each pot is shaped on a wheel, dried for a week and fired twice. The glaze runs where it wants to.</p><p>Everything is safe for the dishwasher and the microwave. If a pot breaks on its way to you, we send another.</p></div></div></section></main>
<dialog id="dlg" aria-label="Your cart"><div class="cart"><header><h2>Your cart</h2><button class="x" type="button" id="close" aria-label="Close cart">&times;</button></header><ul id="list"></ul><div class="tot" id="tot"></div></div></dialog>
<footer class="band"><div class="in"><div><h2>Want a shop like this?</h2><p>Shehanly Digital builds online shops for makers and small brands, with your own products, photos and prices.</p></div><a class="btn" href="/hire/#brief">Message Shehanly Digital</a></div></footer>
<script>{
const $=i=>document.getElementById(i),G=[['Tomato','#e4492f','#b02f1b'],['Butter','#ffd15c','#e0a52c'],['Moss','#3f8a5f','#28613f'],['Cream','#fff3dc','#e5d2ae']];
// Each shape: outline on a 200x200 board, standing on y=184, and an optional handle or stem.
const P=[
{n:'Morning mug',p:24,d:'Holds a big coffee.',s:'M52 70q-4 60 8 114h76q12-54 8-114z',m:[98,70,46],h:'<path d="M142 92q44-6 40 30t-48 36" fill="none" stroke="C" stroke-width="15"/>',g:0},
{n:'Long-neck vase',p:46,d:'For one good branch.',s:'M84 24q2 50-4 66-32 20-32 56 0 28 20 38h64q20-10 20-38 0-36-32-56-6-16-4-66z',m:[100,24,16],h:'',g:1},
{n:'Low bowl',p:34,d:'Pasta, fruit or keys.',s:'M20 104q8 62 52 80h56q44-18 52-80z',m:[100,104,80],h:'',g:3},
{n:'Belly jug',p:52,d:'Pours without a drip.',s:'M66 46q4 28-8 46-22 28-14 60 6 24 22 32h68q18-8 22-32 6-32-16-60-10-18-6-46l-34 6z',m:[100,46,34],h:'<path d="M138 62q48 4 42 50-4 30-32 38" fill="none" stroke="C" stroke-width="13"/>',g:2},
{n:'Planter with feet',p:38,d:'Has a hole and a tray.',s:'M42 66l12 100h92l12-100z',m:[100,66,58],h:'<path d="M66 160l-6 24h16l4-24zM134 160l6 24h-16l-4-24z" fill="C"/>',g:0},
{n:'Lidded jar',p:44,d:'Keeps cookies honest.',s:'M50 84q-10 50 6 100h88q16-50 6-100z',m:null,h:'<path d="M44 84q4-34 56-36 52 2 56 36z" fill="C"/><circle cx="100" cy="42" r="13" fill="C"/>',g:1}];
let u=0;const pot=(i,g,x='')=>{const q=P[i],[,c,k]=G[g],id='c'+(u++);return `${x}<g><ellipse cx="102" cy="185" rx="66" ry="6" fill="#14235f" opacity=".16"/>${q.h.replaceAll('"C"',`"${c}"`)}<clipPath id="${id}"><path d="${q.s}"/></clipPath><g clip-path="url(#${id})"><path d="${q.s}" fill="#c98a5e"/><path d="M0 0h200v138q-12 14-24 2t-24 8-26-4-26 10-26-12-26 8-24-6-24 2z" fill="${c}"/><path d="M128 0h72v200h-86q22-90 14-200z" fill="${k}" opacity=".45"/></g>${q.m?`<ellipse cx="${q.m[0]}" cy="${q.m[1]}" rx="${q.m[2]}" ry="${Math.max(5,q.m[2]*.15)}" fill="${k}"/>`:''}</g>`};
const svg=(i,g,l)=>`<svg viewBox="0 0 200 200" ${l?`role="img" aria-label="${l}"`:'aria-hidden="true"'}>${pot(i,g)}</svg>`;
const row=[[2,0,.95],[1,3,1.35],[0,1,.9],[3,0,1.2],[4,3,1],[5,2,1.05],[1,1,1.1],[0,3,.85]];let x=20;
$('shelf').innerHTML=`<svg viewBox="0 0 1500 300" role="img" aria-label="A shelf of handmade pots in red, yellow, green and cream">${row.map(([i,g,s])=>{const o=`<g transform="translate(${x} ${262-185*s}) scale(${s})">${pot(i,g)}</g>`;x+=182*s;return o}).join('')}<rect y="260" width="1500" height="18" fill="#d9713f"/><rect y="278" width="1500" height="22" fill="#14235f"/></svg>`;
const pick=P.map(p=>p.g),cart=new Map(),usd=n=>'$'+n;
$('grid').innerHTML=P.map((p,i)=>`<article class="item" data-i="${i}"><div class="pic">${svg(i,p.g,p.n)}</div><h3>${p.n}</h3><p>${p.d}</p><div class="sw" role="group" aria-label="Glaze for ${p.n}">${G.map((g,k)=>`<button type="button" data-g="${k}" aria-pressed="${k===p.g}" aria-label="${g[0]}" title="${g[0]}"><i style="background:${g[1]}"></i></button>`).join('')}</div><div class="r"><strong>${usd(p.p)}</strong><button class="btn" type="button" data-add>Add to cart</button></div></article>`).join('');
const draw=(m='')=>{let n=0,t=0;$('list').innerHTML=[...cart].map(([k,q])=>{const [i,g]=k.split('-').map(Number);n+=q;t+=q*P[i].p;return `<li>${svg(i,g)}<div><b>${P[i].n}</b><br>${G[g][0]}<div class="q"><button type="button" data-k="${k}" data-d="-1" aria-label="One less ${P[i].n}">-</button><span>${q}</span><button type="button" data-k="${k}" data-d="1" aria-label="One more ${P[i].n}">+</button></div></div><b>${usd(q*P[i].p)}</b></li>`}).join('')||'<li style="display:block">Your cart is empty. Go find a pot you like.</li>';
$('count').textContent=n;const s=t&&t<80?9:0;$('tot').innerHTML=n?`<div><span>Pots</span><span>${usd(t)}</span></div><div><span>Delivery</span><span>${s?usd(s):'Free'}</span></div>${s?`<p>Add ${usd(80-t)} more for free delivery.</p>`:''}<div class="big"><span>Total</span><span>${usd(t+s)}</span></div><button class="btn" type="button" id="pay">Check out</button><p id="say" role="status">${m}</p>`:''};
$('grid').addEventListener('click',e=>{const a=e.target.closest('.item'),b=e.target.closest('button');if(!b)return;const i=+a.dataset.i;if(b.dataset.g){pick[i]=+b.dataset.g;a.querySelector('.pic').innerHTML=svg(i,pick[i],P[i].n);a.querySelectorAll('[data-g]').forEach(z=>z.setAttribute('aria-pressed',z===b))}else{const k=i+'-'+pick[i];cart.set(k,(cart.get(k)||0)+1);draw();$('dlg').showModal()}});
$('list').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k,d=b.dataset.d,q=cart.get(k)+ +d;q>0?cart.set(k,q):cart.delete(k);draw();($('list').querySelector(`[data-k="${k}"][data-d="${d}"]`)||$('close')).focus()});
$('tot').addEventListener('click',e=>{if(e.target.id==='pay')$('say').textContent='Sample only, nothing was ordered. A real shop asks for the address and payment here.'});
$('open').addEventListener('click',()=>$('dlg').showModal());$('close').addEventListener('click',()=>$('dlg').close());$('dlg').addEventListener('click',e=>{if(e.target===$('dlg'))$('dlg').close()});draw();
}</script>
</body>
</html>
