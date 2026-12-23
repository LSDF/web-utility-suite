/** kit-units.js - two-way unit converters. One line per everyday pair. */
import { h, field, copy } from '../core/dom.js';
import { fmt } from './shared/kit.js';

const L = 'Length', W = 'Weight', V = 'Volume', A = 'Area', S = 'Speed', D = 'Data', T = 'Time', E = 'Energy', P = 'Power', R = 'Pressure', F = 'Force and torque', G = 'Angle', H = 'Frequency', C = 'Cooking';
/* key: [slug part, name, symbol, size in the base unit, group, what it is] */
const U = {
  mm: ['mm', 'millimetres', 'mm', 0.001, L], cm: ['cm', 'centimetres', 'cm', 0.01, L], m: ['meters', 'metres', 'm', 1, L], km: ['km', 'kilometres', 'km', 1000, L],
  in: ['inches', 'inches', 'in', 0.0254, L], ft: ['feet', 'feet', 'ft', 0.3048, L], yd: ['yards', 'yards', 'yd', 0.9144, L], mi: ['miles', 'miles', 'mi', 1609.344, L], nmi: ['nautical-miles', 'nautical miles', 'nmi', 1852, L], mil: ['mil', 'mils (thousandths of an inch)', 'mil', 0.0000254, L], um: ['microns', 'microns', 'µm', 1e-6, L], ly: ['light-years', 'light years', 'ly', 9460730472580800, L],
  mg: ['mg', 'milligrams', 'mg', 1e-6, W], mcg: ['mcg', 'micrograms', 'mcg', 1e-9, W], g: ['grams', 'grams', 'g', 0.001, W], kg: ['kg', 'kilograms', 'kg', 1, W], t: ['tonnes', 'metric tonnes', 't', 1000, W], oz: ['oz', 'ounces', 'oz', 0.028349523125, W], lb: ['lbs', 'pounds', 'lb', 0.45359237, W], st: ['stone', 'stone', 'st', 6.35029318, W], ust: ['us-tons', 'US short tons', 'ton', 907.18474, W], ct: ['carats', 'carats (gemstones)', 'ct', 0.0002, W], ozt: ['troy-ounces', 'troy ounces', 'oz t', 0.0311034768, W], tola: ['tola', 'tola', 'tola', 0.0116638038, W], gr: ['grains', 'grains', 'gr', 0.00006479891, W],
  ml: ['ml', 'millilitres', 'ml', 0.001, V], l: ['liters', 'litres', 'L', 1, V], gal: ['gallons', 'US gallons', 'gal', 3.785411784, V], ukgal: ['uk-gallons', 'UK gallons', 'UK gal', 4.54609, V], floz: ['fl-oz', 'US fluid ounces', 'fl oz', 0.0295735295625, V], cup: ['cups', 'US cups', 'cups', 0.2365882365, V], tbsp: ['tablespoons', 'US tablespoons', 'tbsp', 0.01478676478125, V], tsp: ['teaspoons', 'US teaspoons', 'tsp', 0.00492892159375, V], pt: ['pints', 'US pints', 'pt', 0.473176473, V], qt: ['quarts', 'US quarts', 'qt', 0.946352946, V], m3: ['cubic-meters', 'cubic metres', 'm³', 1000, V], ft3: ['cubic-feet', 'cubic feet', 'ft³', 28.316846592, V], yd3: ['cubic-yards', 'cubic yards', 'yd³', 764.554857984, V], in3: ['cubic-inches', 'cubic inches', 'in³', 0.016387064, V], bbl: ['barrels', 'oil barrels', 'bbl', 158.987294928, V],
  sqm: ['square-meters', 'square metres', 'm²', 1, A], sqft: ['square-feet', 'square feet', 'sq ft', 0.09290304, A], acre: ['acres', 'acres', 'ac', 4046.8564224, A], ha: ['hectares', 'hectares', 'ha', 10000, A], km2: ['square-km', 'square kilometres', 'km²', 1e6, A], mi2: ['square-miles', 'square miles', 'sq mi', 2589988.110336, A], in2: ['square-inches', 'square inches', 'sq in', 0.00064516, A], cm2: ['square-cm', 'square centimetres', 'cm²', 0.0001, A], yd2: ['square-yards', 'square yards', 'sq yd', 0.83612736, A], cent: ['cents-land', 'cents (land in South India)', 'cent', 40.468564224, A], perch: ['perches', 'perches (land in Sri Lanka)', 'perch', 25.29285264, A],
  kmh: ['kmh', 'kilometres per hour', 'km/h', 1 / 3.6, S], mph: ['mph', 'miles per hour', 'mph', 0.44704, S], ms: ['meters-per-second', 'metres per second', 'm/s', 1, S], kn: ['knots', 'knots', 'kn', 1852 / 3600, S], fps: ['feet-per-second', 'feet per second', 'ft/s', 0.3048, S], mach: ['mach', 'Mach (at sea level, 15 °C)', 'Mach', 340.294, S],
  bit: ['bits', 'bits', 'bit', 0.125, D], byte: ['bytes', 'bytes', 'B', 1, D], kb: ['kb', 'kilobytes', 'KB', 1e3, D], mb: ['mb', 'megabytes', 'MB', 1e6, D], gb: ['gb', 'gigabytes', 'GB', 1e9, D], tb: ['tb', 'terabytes', 'TB', 1e12, D], gib: ['gib', 'gibibytes', 'GiB', 1073741824, D], mib: ['mib', 'mebibytes', 'MiB', 1048576, D], tib: ['tib', 'tebibytes', 'TiB', 1099511627776, D], mbps: ['mbps', 'megabits per second', 'Mbps', 125000, D], mBs: ['mb-per-second', 'megabytes per second', 'MB/s', 1e6, D], gbps: ['gbps', 'gigabits per second', 'Gbps', 1.25e8, D],
  msec: ['milliseconds', 'milliseconds', 'ms', 0.001, T], s: ['seconds', 'seconds', 's', 1, T], min: ['minutes', 'minutes', 'min', 60, T], hr: ['hours', 'hours', 'h', 3600, T], day: ['days', 'days', 'days', 86400, T], wk: ['weeks', 'weeks', 'weeks', 604800, T], mon: ['months', 'average months', 'months', 2629746, T], yr: ['years', 'average years', 'years', 31556952, T],
  j: ['joules', 'joules', 'J', 1, E], kj: ['kj', 'kilojoules', 'kJ', 1000, E], cal: ['calories', 'small calories', 'cal', 4.184, E], kcal: ['kcal', 'food calories (kcal)', 'kcal', 4184, E], wh: ['watt-hours', 'watt-hours', 'Wh', 3600, E], kwh: ['kwh', 'kilowatt-hours', 'kWh', 3.6e6, E], btu: ['btu', 'BTU', 'BTU', 1055.05585262, E],
  w: ['watts', 'watts', 'W', 1, P], kw: ['kw', 'kilowatts', 'kW', 1000, P], hp: ['hp', 'mechanical horsepower', 'hp', 745.699871582, P], ps: ['ps', 'metric horsepower (PS)', 'PS', 735.49875, P], btuh: ['btu-per-hour', 'BTU per hour', 'BTU/h', 0.29307107017, P], tr: ['tons-of-cooling', 'tons of cooling (AC)', 'TR', 3516.8528420667, P], mw: ['mw', 'megawatts', 'MW', 1e6, P],
  psi: ['psi', 'pounds per square inch', 'psi', 6894.757293168, R], bar: ['bar', 'bar', 'bar', 1e5, R], kpa: ['kpa', 'kilopascals', 'kPa', 1000, R], mpa: ['mpa', 'megapascals', 'MPa', 1e6, R], atm: ['atm', 'atmospheres', 'atm', 101325, R], mmhg: ['mmhg', 'millimetres of mercury', 'mmHg', 133.322387415, R], inhg: ['inhg', 'inches of mercury', 'inHg', 3386.389, R], hpa: ['hpa', 'hectopascals (millibars)', 'hPa', 100, R],
  nm: ['nm-torque', 'newton-metres', 'N·m', 1, F], ftlb: ['ft-lbs', 'foot-pounds', 'ft·lb', 1.3558179483314, F], inlb: ['inch-lbs', 'inch-pounds', 'in·lb', 0.1129848290276, F], kgm: ['kgf-m', 'kilogram-force metres', 'kgf·m', 9.80665, F],
  deg: ['degrees', 'degrees', '°', Math.PI / 180, G], rad: ['radians', 'radians', 'rad', 1, G],
  hz: ['hz', 'hertz', 'Hz', 1, H], rpm: ['rpm', 'revolutions per minute', 'rpm', 1 / 60, H], mhz: ['mhz', 'megahertz', 'MHz', 1e6, H], ghz: ['ghz', 'gigahertz', 'GHz', 1e9, H],
};
const N = { n: ['newtons', 'newtons', 'N', 1], lbf: ['pounds-force', 'pounds-force', 'lbf', 4.4482216152605], kgf: ['kgf', 'kilograms-force', 'kgf', 9.80665] };
Object.keys(N).forEach((k) => { U[k] = [...N[k], F]; });

/* Every pair makes two pages: a to b and b to a. "where" says when people need it. */
const PAIRS = `cm in|clothes, screens and furniture sizes
mm in|drill bits, screws and technical drawings
m ft|room sizes, heights and building plans
cm ft|body height
ft in|height and carpentry
km mi|road trips, running and car mileage
m yd|fabric, football and golf
mm cm|school work and measuring
cm m|sewing, flooring and school work
m km|walking distance and maps
mi ft|land and aviation distances
yd ft|fabric and garden work
nmi km|sailing and flights
nmi mi|sailing and flights
m mi|running tracks and swimming
m in|room and TV sizes
kg lb|body weight, luggage and gym plates
g oz|recipes, parcels and food labels
kg st|body weight in the UK
lb oz|baby weight, parcels and recipes
g kg|shopping and recipes
mg g|labels and laboratory work
mcg mg|vitamin and supplement labels
kg t|freight and building materials
st lb|body weight in the UK and US
kg oz|parcels and luggage
g lb|recipes and shipping
ct g|diamonds and gemstones
ozt g|gold and silver prices
tola g|gold in the Gulf, India and Pakistan
ust lb|gravel, scrap and trucks in the US
t lb|shipping and freight
l gal|fuel, fish tanks and buckets
ml floz|drinks and bottles
ml cup|recipes
l ml|recipes and school work
ml tbsp|recipes
ml tsp|recipes
cup floz|recipes and drinks
cup tbsp|recipes
tbsp tsp|recipes
l cup|recipes and drinking water
m3 l|water tanks and pools
ft3 l|fridge and boot space
ft3 m3|shipping and air volume
gal ft3|pools and tanks
qt l|car oil and cooking
pt ml|milk, beer and recipes
ukgal l|fuel in older UK cars
in3 ml|engine size
yd3 m3|concrete, soil and mulch
gal qt|cooking and car fluids
sqft sqm|flats, villas and flooring
acre sqm|land plots
acre ha|farms and land
ha sqm|land plots
km2 mi2|cities and countries
acre sqft|land and housing plots
in2 cm2|paper, tiles and labels
yd2 sqft|carpet and fabric
sqm yd2|carpet and land
cent sqft|house plots in Kerala and Tamil Nadu
perch sqm|house plots in Sri Lanka
perch sqft|house plots in Sri Lanka
kmh mph|speed limits and car dashboards
ms kmh|physics problems and wind speed
ms mph|physics problems and wind speed
kn mph|boats, aircraft and wind
kn kmh|boats, aircraft and wind
mb gb|phone storage and data plans
gb tb|hard drives and cloud storage
kb mb|email attachments and upload limits
byte kb|file sizes
bit byte|computer science homework
mbps mBs|internet speed against download speed
gib gb|why a new drive looks smaller than the box says
mib mb|software and memory sizes
gbps mbps|network and fibre plans
s min|timers and videos
min hr|timesheets and travel
hr day|deadlines and shifts
day wk|pregnancy, projects and holidays
wk mon|pregnancy and project plans
day mon|contracts and notice periods
mon yr|loans, leases and ages
day yr|ages and warranties
s hr|video length and machine time
msec s|programming and sport timing
hr wk|working hours
j cal|physics and chemistry
kcal kj|food labels
kwh j|electricity and physics
kwh btu|heating and energy bills
btu kj|heating and cooling
wh kwh|solar, batteries and appliances
kw hp|cars, pumps and motors
w hp|motors and tools
kw ps|cars sold in Europe and Japan
hp ps|cars sold in Europe and Japan
btuh w|air conditioners
btuh kw|air conditioners and heaters
tr kw|air conditioners and chillers
tr btuh|choosing an air conditioner
w kw|appliances and bills
psi bar|tyres, coffee machines and pumps
bar kpa|weather and tyres
psi kpa|car tyres
atm psi|diving and chemistry
mmhg kpa|chemistry and instruments
psi mpa|concrete strength and hydraulics
atm bar|diving and chemistry
atm kpa|chemistry and gas laws
bar mpa|hydraulics
nm ftlb|wheel nuts and engine bolts
inlb nm|bicycles and small bolts
n lbf|engineering
deg rad|trigonometry
hz rpm|motors and fans
mhz ghz|processors and Wi-Fi`;

const base = (k) => U[k];
const linear = (a, b) => { const f = base(a)[3] / base(b)[3]; return { to: (x) => x * f, back: (y) => y / f, rule: (f >= 1 || !Number.isInteger(+(1 / f).toPrecision(12))) ? 'multiply by ' + fmt(f) : 'divide by ' + fmt(1 / f) }; };

const mk = (slug, a, b, maths, where, group) => ({ slug, a, b, ...maths, where, group });
const list = [];
PAIRS.split('\n').forEach((row) => {
  const [keys, where] = row.split('|');
  const [x, y] = keys.split(' ');
  [[x, y], [y, x]].forEach(([p, q]) => list.push(mk(U[p][0] + '-to-' + U[q][0], U[p], U[q], linear(p, q), where, U[p][4])));
});

/* Not simple multiplication */
const c = ['celsius', 'degrees Celsius', '°C'], f = ['fahrenheit', 'degrees Fahrenheit', '°F'], k = ['kelvin', 'kelvin', 'K'];
const TEMP = [[c, f, (x) => x * 9 / 5 + 32, 'multiply by 9/5, then add 32'], [f, c, (x) => (x - 32) * 5 / 9, 'subtract 32, then multiply by 5/9'], [c, k, (x) => x + 273.15, 'add 273.15'], [k, c, (x) => x - 273.15, 'subtract 273.15'], [f, k, (x) => (x - 32) * 5 / 9 + 273.15, 'subtract 32, multiply by 5/9, then add 273.15'], [k, f, (x) => (x - 273.15) * 9 / 5 + 32, 'subtract 273.15, multiply by 9/5, then add 32']];
TEMP.forEach(([a, b, to, rule]) => list.push(mk(a[0] + '-to-' + b[0], a, b, { to, back: TEMP.find((t) => t[0] === b && t[1] === a)[2], rule, temp: true }, a === k || b === k ? 'science and school work' : 'weather, ovens and body temperature', 'Temperature')));

const mpg = ['mpg', 'miles per US gallon', 'mpg'], ukm = ['uk-mpg', 'miles per UK gallon', 'UK mpg'], kml = ['km-per-liter', 'kilometres per litre', 'km/L'], l100 = ['liters-per-100km', 'litres per 100 km', 'L/100 km'];
const inv = (n) => ({ to: (x) => n / x, back: (y) => n / y, rule: 'divide ' + fmt(n) + ' by the value' });
const mul = (n) => ({ to: (x) => x * n, back: (y) => y / n, rule: 'multiply by ' + fmt(n) });
const KML = 1.609344 / 3.785411784, UKK = 1.609344 / 4.54609;
[[mpg, l100, inv(100 / KML)], [l100, mpg, inv(100 / KML)], [ukm, l100, inv(100 / UKK)], [l100, ukm, inv(100 / UKK)], [kml, l100, inv(100)], [l100, kml, inv(100)], [mpg, kml, mul(KML)], [kml, mpg, mul(1 / KML)]].forEach(([a, b, m]) => list.push(mk(a[0] + '-to-' + b[0], a, b, m, 'comparing car fuel use', 'Fuel economy')));

/* Cooking: grams in one level US cup (common baking averages) */
[['flour', 'plain flour', 120], ['sugar', 'white sugar', 200], ['butter', 'butter', 227], ['rice', 'uncooked white rice', 185], ['milk', 'milk', 244], ['honey', 'honey', 340], ['brown-sugar', 'packed brown sugar', 213], ['powdered-sugar', 'icing (powdered) sugar', 120], ['oats', 'rolled oats', 90], ['cocoa-powder', 'cocoa powder', 85]].forEach(([s, name, g]) => {
  const cu = ['cups', 'US cups of ' + name, 'cups'], gr = ['grams', 'grams of ' + name, 'g'];
  list.push(mk('cups-to-grams-' + s, cu, gr, { ...mul(g), food: g }, 'baking from recipes that use the other system', C), mk('grams-to-cups-' + s, gr, cu, { ...mul(1 / g), rule: 'divide by ' + g, food: g }, 'baking from recipes that use the other system', C));
});

/** Names the way people type them: cm, kg, lbs, MB, kWh, Inches, Fahrenheit. */
const FORM = { kb: 'KB', mb: 'MB', gb: 'GB', tb: 'TB', gib: 'GiB', mib: 'MiB', mbps: 'Mbps', gbps: 'Gbps', kw: 'kW', kwh: 'kWh', kj: 'kJ', btu: 'BTU', psi: 'PSI', kpa: 'kPa', mpa: 'MPa', atm: 'atm', bar: 'Bar', hz: 'Hz', rpm: 'RPM', mhz: 'MHz', ghz: 'GHz', mmhg: 'mmHg', mpg: 'MPG', uk: 'UK', us: 'US', hp: 'HP', ps: 'PS', kcal: 'kcal', lbs: 'lbs', mcg: 'mcg', kmh: 'km/h', mph: 'mph', fl: 'fl', '100km': '100 km', per: 'per', of: 'of' };
const short = (s) => ({ 'nm-torque': 'Nm', 'cents-land': 'Cents (Land)', 'ft-lbs': 'ft-lbs', 'inch-lbs': 'inch-lbs' }[s] || s.split('-').map((w) => FORM[w] || (w.length <= 2 ? w : w[0].toUpperCase() + w.slice(1))).join(' '));
const big = (s) => s[0].toUpperCase() + s.slice(1);
export const defs = list.map((d) => ({
  ...d, kind: 'unit', category: 'Unit Converters',
  nav: d.food ? (d.a[0] === 'cups' ? 'Cups to Grams: ' : 'Grams to Cups: ') + big((d.a[0] === 'cups' ? d.a : d.b)[1].replace('US cups of ', '')) : short(d.a[0]) + ' to ' + short(d.b[0]),
}));
export const steps = (d) => (d.temp ? [-10, 0, 10, 20, 25, 30, 37, 100, 180, 200] : d.a[0].startsWith('grams') && d.food ? [25, 50, 75, 100, 150, 200, 250, 300, 400, 500] : d.food ? [0.25, 0.333, 0.5, 0.667, 0.75, 1, 1.5, 2, 3, 4] : /economy/.test(d.group) ? [4, 5, 6, 8, 10, 12, 15, 20, 30, 40] : [1, 2, 3, 5, 10, 20, 50, 100, 500, 1000]);

function mountUnit(d) {
  return (root) => {
    const start = d.temp ? 25 : d.food && d.a[0] === 'grams' ? 100 : /economy/.test(d.group) ? 10 : 1;
    const plain = (n) => (isFinite(n) ? String(Number(n.toPrecision(10))) : '');
    const a = field({ type: 'number', step: 'any', inputmode: 'decimal', id: 'k-a', value: String(start) });
    const b = field({ type: 'number', step: 'any', inputmode: 'decimal', id: 'k-b' });
    const say = h('p', { class: 'mt-4 text-lg font-semibold', 'aria-live': 'polite' });
    const show = () => { const x = parseFloat(a.value), y = parseFloat(b.value); say.textContent = isFinite(x) && isFinite(y) ? fmt(x) + ' ' + d.a[2] + ' = ' + fmt(d.to(x)) + ' ' + d.b[2] : 'Type a number in either box.'; };
    a.addEventListener('input', () => { b.value = plain(d.to(parseFloat(a.value))); show(); });
    b.addEventListener('input', () => { a.value = plain(d.back(parseFloat(b.value))); show(); });
    b.value = plain(d.to(start));
    const cell = (t, tag) => h(tag || 'td', { class: 'border-b border-slate-200 px-3 py-2 text-left dark:border-slate-700', text: t });
    root.append(
      h('div', { class: 'grid gap-4 sm:grid-cols-2' }, h('div', {}, h('label', { class: 'label', for: 'k-a', text: big(d.a[1]) }), a), h('div', {}, h('label', { class: 'label', for: 'k-b', text: big(d.b[1]) }), b)),
      say, h('p', { class: 'hint mt-1', text: 'How: ' + d.rule + '.' + (d.food ? ' Weights are averages for a level cup, so a kitchen scale is more exact.' : '') }),
      h('div', { class: 'mt-3 flex flex-wrap gap-2' }, h('button', { type: 'button', class: 'btn btn-primary btn-sm', text: 'Copy answer', onclick: () => copy(say.textContent) }),
        h('a', { class: 'btn btn-ghost btn-sm', href: '/' + defs.find((x) => x.a[0] === d.b[0] && x.b[0] === d.a[0] && x.food === d.food && (!d.food || x.slug.split('-').slice(3).join() === d.slug.split('-').slice(3).join())).slug, text: 'Swap direction' })),
      h('table', { class: 'mt-5 w-full text-sm' }, h('thead', {}, h('tr', {}, cell(big(d.a[1]), 'th'), cell(big(d.b[1]), 'th'))), h('tbody', {}, steps(d).map((x) => h('tr', {}, cell(fmt(x) + ' ' + d.a[2]), cell(fmt(d.to(x)) + ' ' + d.b[2]))))));
    show();
    return () => {};
  };
}
export const tools = Object.fromEntries(defs.map((d) => [d.slug, mountUnit(d)]));
