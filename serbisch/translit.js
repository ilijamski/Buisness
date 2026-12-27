// Latein ↔ Kyrillisch (serbisch)
const CYR = { lj: 'љ', nj: 'њ', dž: 'џ', a: 'а', b: 'б', v: 'в', g: 'г', d: 'д', đ: 'ђ', e: 'е', ž: 'ж', z: 'з', i: 'и', j: 'ј', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', r: 'р', s: 'с', t: 'т', ć: 'ћ', u: 'у', f: 'ф', h: 'х', c: 'ц', č: 'ч', š: 'ш' };
const LAT = Object.fromEntries(Object.entries(CYR).map(([a, b]) => [b, a]));
const toCyr = s => s.replace(/dž|lj|nj|[a-zčćžšđ]/gi, c => { const x = CYR[c.toLowerCase()]; return x ? (c[0] === c[0].toLowerCase() ? x : x.toUpperCase()) : c; });
const toLat = s => s.replace(/[Ѐ-ӿ]/g, c => { const x = LAT[c.toLowerCase()]; return x ? (c === c.toLowerCase() ? x : x[0].toUpperCase() + x.slice(1)) : c; });
if (typeof module !== 'undefined') module.exports = { toCyr, toLat };
