/**
 * assets/js/tools/unit-converter.js
 * Length, weight, temperature, volume, area, speed, data, time, energy,
 * pressure and fuel economy. Type in any unit and see all the others.
 */
import { h, copy } from '../core/dom.js';

// factor = how many base units one of this unit is
const CATS = {
  length: { name: 'Length', base: 'm', units: [['mm', 'Millimetre', 0.001], ['cm', 'Centimetre', 0.01], ['m', 'Metre', 1], ['km', 'Kilometre', 1000], ['in', 'Inch', 0.0254], ['ft', 'Foot', 0.3048], ['yd', 'Yard', 0.9144], ['mi', 'Mile', 1609.344], ['nmi', 'Nautical mile', 1852]] },
  weight: { name: 'Weight', base: 'kg', units: [['mg', 'Milligram', 1e-6], ['g', 'Gram', 0.001], ['kg', 'Kilogram', 1], ['t', 'Tonne', 1000], ['oz', 'Ounce', 0.028349523125], ['lb', 'Pound', 0.45359237], ['st', 'Stone', 6.35029318], ['tola', 'Tola (gold)', 0.0116638038]] },
  temperature: { name: 'Temperature', units: [['c', 'Celsius °C'], ['f', 'Fahrenheit °F'], ['k', 'Kelvin K']] },
  volume: { name: 'Volume', base: 'l', units: [['ml', 'Millilitre', 0.001], ['l', 'Litre', 1], ['m3', 'Cubic metre', 1000], ['tsp', 'Teaspoon (US)', 0.00492892159375], ['tbsp', 'Tablespoon (US)', 0.01478676478125], ['floz', 'Fluid ounce (US)', 0.0295735295625], ['cup', 'Cup (US)', 0.2365882365], ['pt', 'Pint (US)', 0.473176473], ['gal', 'Gallon (US)', 3.785411784], ['galuk', 'Gallon (UK)', 4.54609]] },
  area: { name: 'Area', base: 'm2', units: [['cm2', 'Square centimetre', 1e-4], ['m2', 'Square metre', 1], ['km2', 'Square kilometre', 1e6], ['ha', 'Hectare', 1e4], ['in2', 'Square inch', 0.00064516], ['ft2', 'Square foot', 0.09290304], ['yd2', 'Square yard', 0.83612736], ['ac', 'Acre', 4046.8564224], ['mi2', 'Square mile', 2589988.110336]] },
  speed: { name: 'Speed', base: 'ms', units: [['ms', 'Metres per second', 1], ['kmh', 'Kilometres per hour', 1 / 3.6], ['mph', 'Miles per hour', 0.44704], ['kn', 'Knot', 1852 / 3600], ['fts', 'Feet per second', 0.3048]] },
  data: { name: 'Data', base: 'B', units: [['bit', 'Bit', 0.125], ['B', 'Byte', 1], ['KB', 'Kilobyte (1000)', 1e3], ['MB', 'Megabyte (1000²)', 1e6], ['GB', 'Gigabyte (1000³)', 1e9], ['TB', 'Terabyte (1000⁴)', 1e12], ['KiB', 'Kibibyte (1024)', 1024], ['MiB', 'Mebibyte (1024²)', 1048576], ['GiB', 'Gibibyte (1024³)', 1073741824], ['TiB', 'Tebibyte (1024⁴)', 1099511627776]] },
  time: { name: 'Time', base: 's', units: [['ms', 'Millisecond', 0.001], ['s', 'Second', 1], ['min', 'Minute', 60], ['h', 'Hour', 3600], ['d', 'Day', 86400], ['wk', 'Week', 604800], ['mo', 'Month (average)', 2629746], ['yr', 'Year (365.25 days)', 31557600]] },
  energy: { name: 'Energy', base: 'J', units: [['J', 'Joule', 1], ['kJ', 'Kilojoule', 1000], ['cal', 'Calorie', 4.184], ['kcal', 'Kilocalorie (food Calorie)', 4184], ['Wh', 'Watt-hour', 3600], ['kWh', 'Kilowatt-hour', 3.6e6], ['BTU', 'BTU', 1055.05585262]] },
  pressure: { name: 'Pressure', base: 'Pa', units: [['Pa', 'Pascal', 1], ['kPa', 'Kilopascal', 1000], ['bar', 'Bar', 1e5], ['psi', 'PSI', 6894.757293168], ['atm', 'Atmosphere', 101325], ['mmHg', 'mmHg', 133.322387415]] },
  fuel: { name: 'Fuel economy', units: [['kmpl', 'Kilometres per litre'], ['l100', 'Litres per 100 km'], ['mpg', 'Miles per gallon (US)'], ['mpguk', 'Miles per gallon (UK)']] },
};

function convert(cat, from, value) {
  const c = CATS[cat];
  if (cat === 'temperature') {
    const k = from === 'c' ? value + 273.15 : from === 'f' ? (value - 32) * 5 / 9 + 273.15 : value;
    return { c: k - 273.15, f: (k - 273.15) * 9 / 5 + 32, k };
  }
  if (cat === 'fuel') {
    const kmpl = from === 'kmpl' ? value : from === 'l100' ? 100 / value : from === 'mpg' ? value * 1.609344 / 3.785411784 : value * 1.609344 / 4.54609;
    return { kmpl, l100: 100 / kmpl, mpg: kmpl * 3.785411784 / 1.609344, mpguk: kmpl * 4.54609 / 1.609344 };
  }
  const base = value * c.units.find((u) => u[0] === from)[2];
  const out = {};
  c.units.forEach((u) => { out[u[0]] = base / u[2]; });
  return out;
}

function fmt(n) {
  if (!isFinite(n)) return '—';
  if (n === 0) return '0';
  const a = Math.abs(n);
  if (a >= 1e15 || a < 1e-6) return n.toExponential(6).replace(/\.?0+e/, 'e');
  return parseFloat(n.toPrecision(10)).toLocaleString('en-US', { maximumFractionDigits: 10 });
}

export function mount(root) {
  let cat = 'length';
  const catBox = h('div', { class: 'flex flex-wrap gap-2', role: 'tablist' });
  const grid = h('div', { class: 'mt-4 grid gap-2 sm:grid-cols-2' });
  const inputs = {};
  let lastFrom = null;

  function drawCats() {
    catBox.textContent = '';
    Object.entries(CATS).forEach(([k, c]) => catBox.append(h('button', { type: 'button', class: 'chip', role: 'tab', 'aria-pressed': String(k === cat), 'aria-selected': String(k === cat), text: c.name, onclick: () => { cat = k; drawCats(); drawUnits(); } })));
  }
  function drawUnits() {
    grid.textContent = '';
    Object.keys(inputs).forEach((k) => delete inputs[k]);
    CATS[cat].units.forEach(([key, name]) => {
      const inp = h('input', { class: 'field mono', type: 'text', inputmode: 'decimal', id: 'u-' + key, autocomplete: 'off' });
      inp.addEventListener('input', () => update(key));
      inp.addEventListener('focus', () => inp.select());
      inputs[key] = inp;
      grid.append(h('div', { class: 'unit-row' }, h('label', { class: 'label mb-0', for: 'u-' + key, text: name }),
        h('div', { class: 'flex gap-2' }, inp, h('button', { type: 'button', class: 'btn btn-ghost btn-sm', 'aria-label': 'Copy ' + name, text: 'Copy', onclick: () => copy(inp.value) }))));
    });
    const first = CATS[cat].units[cat === 'temperature' ? 0 : Math.min(2, CATS[cat].units.length - 1)][0];
    inputs[first].value = cat === 'temperature' ? '25' : cat === 'fuel' ? '15' : '1';
    update(first);
  }
  function update(from) {
    lastFrom = from;
    const raw = inputs[from].value.replace(/,/g, '').trim();
    const v = parseFloat(raw);
    if (raw === '' || isNaN(v)) { Object.entries(inputs).forEach(([k, el]) => { if (k !== from) el.value = ''; }); return; }
    const res = convert(cat, from, v);
    Object.entries(inputs).forEach(([k, el]) => { if (k !== from) el.value = fmt(res[k]); });
  }

  root.append(catBox, grid, h('p', { class: 'hint mt-3', text: 'Type in any box and every other unit updates. US cups and gallons differ from UK ones; both are shown where it matters.' }));
  drawCats(); drawUnits();
  return () => {};
}
