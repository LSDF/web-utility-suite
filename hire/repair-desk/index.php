<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Repair desk system sample</title>
<meta name="robots" content="noindex">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;600;700&display=swap">
<style>
:root{color-scheme:light;--ink:#10231f;--teal:#0b7a6b;--dark:#073b34;--line:#d3dedb;--mute:#506661;--wait:#ffdf8a;--work:#b9dcff;--ready:#b7ebc6}
*{box-sizing:border-box;min-width:0}body{margin:0;background:#eef4f2;color:var(--ink);font:16px/1.5 "Schibsted Grotesk",system-ui,sans-serif}
h1,h2,p{margin:0}h1{font-size:28px;line-height:1.2}h2{font-size:19px}:focus-visible{outline:3px solid #f08a24;outline-offset:2px}
.demo{background:var(--dark);color:#fff;font-size:14px;padding:9px 16px;text-align:center}
.app{max-width:1360px;margin:auto;padding:22px max(2.4vw,14px) 48px}
.hd{display:flex;flex-wrap:wrap;gap:14px 24px;align-items:center;margin-bottom:20px}.hd div{margin-right:auto}.hd p{color:var(--mute)}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 20px;border:0;border-radius:8px;background:var(--teal);color:#fff;font:600 16px "Schibsted Grotesk",sans-serif;text-decoration:none;cursor:pointer}.btn:hover{background:#096357}.btn.lt{background:#fff;color:var(--ink);border:1px solid #93aaa4}.btn.lt:hover{background:#e3ecea}.btn.sm{min-height:44px;padding:0 14px;font-size:15px}
.stats{display:grid;grid-template-columns:repeat(4,1fr);background:var(--dark);color:#fff;border-radius:12px;margin-bottom:20px}.stats div{padding:18px 22px}.stats div+div{border-left:1px solid #28594f}.stats b{display:block;font-size:36px;line-height:1.1}.stats span{color:#c4dcd6}
.cols{display:grid;grid-template-columns:minmax(0,1fr) 310px;gap:20px;align-items:start}.box{background:#fff;border-radius:12px;padding:20px}
.tools{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:8px}.tools input{flex:1 1 220px}
input,select{height:46px;padding:0 12px;border:1px solid #80968f;border-radius:8px;background:#fff;color:inherit;font:inherit;width:100%}.tools select{width:auto}
table{width:100%;border-collapse:collapse}th{text-align:left;font-size:14px;color:var(--mute);font-weight:600}td,th{padding:12px 10px;border-bottom:1px solid var(--line);vertical-align:middle}td small{display:block;color:var(--mute);font-size:14px}td:last-child{text-align:right}
.st{display:inline-block;border-radius:6px;padding:3px 10px;font-weight:600;font-size:15px;white-space:nowrap}.s0{background:var(--wait)}.s1{background:var(--work)}.s2{background:var(--ready)}.s3{background:#e3e8e7}
.stock{list-style:none;margin:12px 0 0;padding:0}.stock li{padding:11px 0;border-bottom:1px solid var(--line)}.stock div{display:flex;justify-content:space-between;gap:10px}.meter{height:8px;border-radius:9px;background:#dfe9e6;margin-top:7px;overflow:hidden}.meter i{display:block;height:100%;background:var(--teal)}.low .meter i{background:#c8361d}.low b{color:#a52a14}
#say{min-height:26px;margin-top:12px;color:var(--mute)}
dialog{border:0;border-radius:14px;padding:24px;width:min(480px,calc(100vw - 24px));color:inherit}dialog::backdrop{background:#04211dbb}dialog form{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px}dialog label{font-weight:600;font-size:15px}dialog label input,dialog label select{margin-top:5px;font-weight:400}.f{grid-column:1/-1}.act{display:flex;gap:10px}
footer{background:var(--dark);color:#c4dcd6;padding:44px max(2.4vw,16px)}footer div{max-width:1300px;margin:auto;display:flex;flex-wrap:wrap;gap:18px 40px;justify-content:space-between;align-items:center}footer h2{color:#fff;font-size:26px}footer p{max-width:56ch;margin-top:4px}footer .btn{background:#ffdf8a;color:var(--ink)}footer .btn:hover{background:#ffeab3}
@media(max-width:940px){.cols{grid-template-columns:1fr}.stats{grid-template-columns:1fr 1fr}.stats div:nth-child(3){border-left:0}.stats div:nth-child(n+3){border-top:1px solid #28594f}}
@media(max-width:620px){thead{position:absolute;clip-path:inset(50%);height:1px;overflow:hidden}tr{display:grid;grid-template-columns:1fr auto;gap:4px 12px;padding:14px 0;border-bottom:1px solid var(--line)}td{border:0;padding:0}td:last-child{grid-column:1/-1;text-align:left;margin-top:8px}.stats div{padding:14px 16px}.stats b{font-size:29px}}
</style>
</head>
<body>
<div class="demo">Sample business system by Shehanly Digital. The shop, customers and prices are made up. Your changes disappear when you reload.</div>
<main class="app"><header class="hd"><div><h1>Repair desk</h1><p>Pedal and Chain, bike repairs</p></div><button class="btn" type="button" id="new">Add a repair</button></header>
<section class="stats" id="stats" aria-label="Today"></section>
<div class="cols"><section class="box"><div class="tools"><input type="search" id="q" placeholder="Search a name, bike or number" aria-label="Search repairs"><select id="flt" aria-label="Show"><option value="">All repairs</option><option value="0">Waiting</option><option value="1">In work</option><option value="2">Ready</option><option value="3">Collected</option></select></div>
<table><thead><tr><th>Customer</th><th>Repair</th><th>Status</th><th>Price</th><th>Next step</th></tr></thead><tbody id="rows"></tbody></table><p id="say" role="status"></p></section>
<aside class="box"><h2>Parts in stock</h2><ul class="stock" id="stock"></ul></aside></div></main>
<dialog id="dlg" aria-labelledby="dt"><h2 id="dt">Add a repair</h2><form id="f" method="dialog"><label class="f">Customer<input name="n" required maxlength="40"></label><label class="f">Bike<input name="b" required maxlength="40" placeholder="Red city bike"></label><label class="f">Repair<select name="r" id="r"></select></label><div class="act f"><button class="btn" value="ok">Save repair</button><button class="btn lt" type="button" id="no">Cancel</button></div></form></dialog>
<footer><div><section><h2>Still running your shop on paper?</h2><p>Shehanly Digital builds systems like this for your own way of working: orders, customers, stock and payments in one place.</p></section><a class="btn" href="/hire/#brief">Message Shehanly Digital</a></div></footer>
<script>{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ST=['Waiting','In work','Ready','Collected'],NX=['Start work','Mark ready','Paid and collected'],P=[['Inner tube',7,20],['Brake pads',12,20],['Chain',3,10],['Tire',2,10],['Cable set',9,15]],R=[['New inner tube',18,0],['New brake pads',32,1],['New chain',45,2],['New tire',40,3],['Gears tuned',38,4],['Full check',60,-1]];
let J=[[1041,'Elena Marsh','Blue touring bike',5,3],[1042,'Tomas Reid','Black road bike',2,2],[1043,'Aisha Noor','Green kids bike',0,2],[1044,'Ben Okafor','Folding bike',1,1],[1045,'Lucia Ferro','White city bike',4,1],[1046,'Sam Whitlock','Mountain bike',3,0],[1047,'Hana Sato','Yellow cargo bike',1,0]].map(([id,n,b,r,s])=>({id,n,b,r,s}));let cash=60;
$('r').innerHTML=R.map((r,i)=>`<option value="${i}">${r[0]}, $${r[1]}</option>`).join('');
const draw=()=>{const q=$('q').value.trim().toLowerCase(),f=$('flt').value,c=s=>J.filter(j=>j.s===s).length;
$('stats').innerHTML=[[c(0),'waiting'],[c(1),'in work'],[c(2),'ready to collect'],['$'+cash,'taken today']].map(x=>`<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('');
$('rows').innerHTML=J.filter(j=>(f===''||j.s==f)&&(j.id+' '+j.n+' '+j.b+' '+R[j.r][0]).toLowerCase().includes(q)).sort((a,b)=>(a.s===3)-(b.s===3)||b.s-a.s||a.id-b.id).map(j=>`<tr><td><b>${esc(j.n)}</b><small>No. ${j.id}</small></td><td>${R[j.r][0]}<small>${esc(j.b)}</small></td><td><span class="st s${j.s}">${ST[j.s]}</span></td><td>$${R[j.r][1]}</td><td>${j.s<3?`<button class="btn lt sm" type="button" data-id="${j.id}" aria-label="${NX[j.s]}, ${esc(j.n)}">${NX[j.s]}</button>`:''}</td></tr>`).join('')||'<tr><td colspan="5">No repairs match. Try another name.</td></tr>';
$('stock').innerHTML=P.map(p=>`<li class="${p[1]<4?'low':''}"><div><span>${p[0]}</span><b>${p[1]}${p[1]<4?', order soon':''}</b></div><div class="meter"><i style="width:${Math.min(100,p[1]/p[2]*100)}%"></i></div></li>`).join('')};
$('rows').addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(!b)return;const j=J.find(x=>x.id==b.dataset.id),r=R[j.r],p=P[r[2]];
if(j.s===0&&p&&p[1]<1){$('say').textContent=`No ${p[0].toLowerCase()} left. Order more before you start this repair.`;return}
if(j.s===0&&p)p[1]--;if(j.s===2)cash+=r[1];j.s++;draw();$('say').textContent=j.s===1?`Started ${j.n}'s repair.`+(p?` One ${p[0].toLowerCase()} taken from stock.`:''):j.s===2?`${j.n}'s bike is ready. A real system can message the customer now.`:`${j.n} paid $${r[1]}.`;($('rows').querySelector(`[data-id="${j.id}"]`)||$('q')).focus({preventScroll:true})});
$('q').addEventListener('input',draw);$('flt').addEventListener('change',draw);$('new').addEventListener('click',()=>{$('f').reset();$('dlg').showModal()});$('no').addEventListener('click',()=>$('dlg').close());
$('f').addEventListener('submit',()=>{const d=new FormData($('f')),n=String(d.get('n')).trim(),b=String(d.get('b')).trim();if(!n||!b)return;J.push({id:Math.max(...J.map(j=>j.id))+1,n,b,r:+d.get('r'),s:0});$('q').value='';$('flt').value='';draw();$('say').textContent=`Added ${n}.`});draw();
}</script>
</body>
</html>
