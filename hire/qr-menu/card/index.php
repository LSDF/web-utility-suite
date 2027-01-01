<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Table card, a QR menu sample</title>
<meta name="robots" content="noindex">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gabarito:wght@400;500;700;800&family=Noto+Sans+Sinhala:wght@500&display=swap">
<style>
*{box-sizing:border-box}body{margin:0;background:#dcecf3;color:#0b2536;font:18px/1.45 Gabarito,system-ui,sans-serif;padding:24px 16px 40px;display:grid;justify-items:center;gap:24px}
p,h1,h2{margin:0}.note{max-width:46ch;text-align:center}
.card{width:min(105mm,100%);aspect-ratio:105/148;background:#0f3d5c;color:#fff;padding:7% 8%;display:flex;flex-direction:column;justify-content:space-between;container-type:inline-size;print-color-adjust:exact;-webkit-print-color-adjust:exact}
.card h1{font-size:15cqw;font-weight:800;line-height:.88;letter-spacing:-.02em}.top{display:flex;justify-content:space-between;align-items:flex-start}.top svg{width:25cqw}
.qr{background:#fff;align-self:center;width:78cqw}.qr svg{display:block;width:100%;height:auto}
.card h2{font-size:8.4cqw;line-height:1.05;color:#ffd447}.card p{font-size:5cqw;line-height:1.35}[lang=si]{font-family:"Noto Sans Sinhala",sans-serif}
.btns{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}.btn{display:inline-flex;align-items:center;min-height:50px;padding:0 22px;border:0;border-radius:6px;background:#0f3d5c;color:#fff;font:700 18px Gabarito,sans-serif;text-decoration:none;cursor:pointer}.btn.b{background:#ffd447;color:#0b2536}:focus-visible{outline:3px solid #ee5a24;outline-offset:3px}
@page{size:105mm 148mm;margin:0}@media print{body{padding:0;background:none;display:block}.note,.btns{display:none}.card{width:105mm;height:148mm}}
</style>
</head>
<body>
<p class="note">This is the card for the table. Scan it with your phone to try it. Tin Kite Cafe is made up.</p>
<div class="card"><div class="top"><h1>Tin<br>Kite<br>Cafe</h1><svg viewBox="76 8 144 166" aria-hidden="true"><path d="M150 14L214 84 128 166 84 70z" fill="#ffd447"/><path d="M150 14L214 84 84 70z" fill="#ee5a24"/><path d="M84 70L128 166 139 76z" fill="#dcecf3"/><path d="M150 14L128 166M84 70l130 14" stroke="#0b2536" stroke-width="3"/></svg></div>
<div class="qr"><svg role="img" aria-label="QR code that opens the sample menu" viewBox="0 0 41 41" class="segno"><path fill="#fff" d="M0 0h41v41h-41z"/><path class="qrline" stroke="#0b2536" d="M4 4.5h7m2 0h1m1 0h1m1 0h1m1 0h2m1 0h1m3 0h1m1 0h1m1 0h7m-33 1h1m5 0h1m3 0h2m1 0h8m1 0h1m1 0h1m1 0h1m5 0h1m-33 1h1m1 0h3m1 0h1m1 0h7m2 0h3m1 0h4m1 0h1m1 0h3m1 0h1m-33 1h1m1 0h3m1 0h1m1 0h1m1 0h1m3 0h5m2 0h1m1 0h1m2 0h1m1 0h3m1 0h1m-33 1h1m1 0h3m1 0h1m2 0h1m1 0h3m2 0h3m1 0h3m3 0h1m1 0h3m1 0h1m-33 1h1m5 0h1m2 0h3m1 0h1m1 0h10m1 0h1m5 0h1m-33 1h7m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h7m-24 1h3m3 0h2m2 0h2m2 0h1m-21 1h2m1 0h2m2 0h1m1 0h1m1 0h1m1 0h5m2 0h1m5 0h2m-30 1h1m2 0h1m2 0h1m1 0h5m4 0h3m1 0h2m1 0h1m1 0h2m1 0h1m-31 1h1m1 0h2m2 0h4m1 0h1m2 0h5m2 0h3m3 0h1m3 0h2m-31 1h4m1 0h2m1 0h1m4 0h3m1 0h2m2 0h2m2 0h2m1 0h3m-33 1h2m1 0h1m2 0h2m3 0h2m1 0h1m1 0h1m1 0h2m2 0h1m1 0h1m1 0h2m1 0h1m1 0h2m-33 1h1m3 0h1m4 0h8m2 0h1m1 0h1m1 0h1m1 0h1m1 0h1m2 0h2m-32 1h5m1 0h1m4 0h3m1 0h2m2 0h1m4 0h1m1 0h1m1 0h3m-31 1h1m6 0h1m1 0h1m3 0h3m2 0h1m4 0h1m1 0h1m1 0h1m1 0h2m-27 1h1m1 0h2m1 0h2m1 0h5m1 0h3m4 0h4m3 0h1m-33 1h1m1 0h1m1 0h1m2 0h1m1 0h2m2 0h1m1 0h5m1 0h2m1 0h1m1 0h1m1 0h2m1 0h2m-33 1h2m2 0h6m4 0h1m2 0h1m3 0h3m4 0h3m1 0h1m-33 1h1m1 0h1m4 0h2m3 0h3m2 0h1m1 0h2m1 0h3m1 0h5m-31 1h2m1 0h1m1 0h2m1 0h1m1 0h1m3 0h1m2 0h1m4 0h1m1 0h1m2 0h1m1 0h1m2 0h1m-33 1h4m3 0h4m1 0h1m1 0h1m1 0h5m1 0h2m3 0h2m-29 1h1m1 0h1m2 0h2m2 0h1m2 0h5m2 0h1m1 0h3m2 0h1m2 0h4m-33 1h1m1 0h1m1 0h1m10 0h2m2 0h2m2 0h1m3 0h2m1 0h1m1 0h1m-33 1h3m1 0h3m2 0h2m1 0h1m2 0h2m1 0h3m1 0h8m-22 1h1m4 0h1m1 0h3m3 0h1m2 0h1m3 0h2m-30 1h7m1 0h2m1 0h3m2 0h2m2 0h1m2 0h2m1 0h1m1 0h2m-30 1h1m5 0h1m4 0h3m3 0h1m1 0h1m3 0h2m3 0h4m-32 1h1m1 0h3m1 0h1m1 0h1m2 0h1m1 0h2m2 0h3m1 0h1m1 0h7m1 0h1m-32 1h1m1 0h3m1 0h1m1 0h5m4 0h1m1 0h2m1 0h4m1 0h1m1 0h2m1 0h1m-33 1h1m1 0h3m1 0h1m6 0h3m7 0h1m4 0h2m1 0h2m-33 1h1m5 0h1m2 0h1m1 0h2m2 0h2m1 0h1m1 0h1m4 0h2m3 0h3m-33 1h7m3 0h2m2 0h3m1 0h2m3 0h2m3 0h1"/></svg></div>
<div><h2>Scan to see our menu</h2><p lang="si">මෙනු එක බලන්න scan කරන්න</p></div></div>
<div class="btns"><button class="btn" onclick="print()">Print the card</button><a class="btn b" href="/hire/qr-menu/">Open the menu</a></div>
<p class="note">Want this for your tables? <a href="/hire/#brief" style="color:inherit">Ask Shehanly Digital</a>.</p>
</body>
</html>
