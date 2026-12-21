// Valida os dados clínicos e lista itens SUSPEITOS para revisão médica.
// Uso: node scripts/validate.mjs [--json]   (sai com código 1 se houver erro estrutural)
import { readFileSync, writeFileSync } from 'node:fs';
const load = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));
const patho = load('pathologies.json'), meds = load('meds.json'), peds = load('peds.json');

const ROUTES = new Set(['VO','EV','IM','SC','TOP','Tópico','VO/SL','IM/SC','EV/VO','SNG','TOP/IVAG','OFT','IN','IVAG','INAL','OTO','NEB','SL','VR','EV/BIC','BIC EV','VO/SNG','VO/SNE']);
const findings = []; let structural = 0;
const add = (sev, file, item, msg) => { findings.push({ sev, file, item, msg }); if (sev === 'ERRO') structural++; };

// ---- estrutura
const ids = new Map();
patho.forEach((p, i) => {
  if (!p.id || !p.title) add('ERRO', 'pathologies', `#${i}`, 'sem id/title');
  if (ids.has(p.id)) add('ERRO', 'pathologies', p.id, 'id duplicado');
  ids.set(p.id, 1);
});
const pids = new Set();
peds.forEach((p, i) => {
  if (!p.id || !p.name) add('ERRO', 'peds', `#${i}`, 'sem id/name');
  if (pids.has(p.id)) add('ERRO', 'peds', p.id, 'id duplicado');
  pids.add(p.id);
});

// ---- meds
const byName = new Map();
meds.forEach((m, i) => {
  const tag = `${m.name} [${m.cat?.slice(0, 20)}]`;
  for (const k of ['cat', 'route', 'name', 'posology']) if (!m[k]) add('ERRO', 'meds', tag, `campo "${k}" vazio`);
  if (m.route && !ROUTES.has(m.route)) add('REVISAR', 'meds', tag, `route fora da lista fechada: "${m.route}" (provável coluna deslocada)`);
  if (/\b0 mg\b/i.test(m.name || '') || /\b0 (mg|g|mcg)\b/.test(m.presentation || ''))
    add('REVISAR', 'meds', tag, `dose "0 mg": possível vírgula decimal perdida (ex.: 0,5 mg)`);
  if (/^\s*5 mg\b/.test(m.presentation || '') && /\b0 mg\b/.test(m.name || ''))
    add('REVISAR', 'meds', tag, 'par "0 mg"/"5 mg": provável 0,5 mg');
  const pres = (m.presentation || '').toLowerCase(), r = m.route === 'Tópico' ? 'TOP' : m.route;
  const mism = [
    [/colírio|oftálm/, 'OFT'], [/otológ|ótico|otologic/, 'OTO'], [/retal|supositório|enema/, 'VR', ['VR', 'TOP']],
    [/anal\b|pomada|creme/, 'TOP'], [/ampola|frasco-ampola|\bfa\b/, null],
  ];
  for (const [re, want, alt = []] of mism) {
    if (want && re.test(pres) && r && ROUTES.has(r) && r !== want && !alt.includes(r) && !pres.includes(' ou ') && !pres.includes(' / ') && !(want === 'TOP' && ['OFT','IVAG','OTO','TOP'].includes(r)))
      add('REVISAR', 'meds', tag, `apresentação "${m.presentation}" não combina com via ${r} (esperado ${want})`);
  }
  if (m.name === 'Heparina não fracionada' || /heparina n[ãa]o fracionada|\bHNF\b/i.test(m.name || ''))
    if (r === 'VO') add('REVISAR', 'meds', tag, 'HNF com via VO');
  const key = `${m.name}|${m.route}`;
  if (!byName.has(key)) byName.set(key, []);
  byName.get(key).push(m);
});
for (const [name, arr] of byName) {
  if (arr.length < 2) continue;
  const sig = new Set(arr.map((a) => `${a.route}|${a.presentation}|${a.posology}`));
  if (sig.size < arr.length) add('REVISAR', 'meds', name, `duplicata idêntica (${arr.length}x)`);
  else if (new Set(arr.map((a) => a.posology)).size > 1 && new Set(arr.map((a) => a.cat)).size === 1)
    add('REVISAR', 'meds', name, `${arr.length} entradas com posologias divergentes na mesma categoria`);
}

// ---- peds
peds.forEach((p) => {
  if (/\b0 mg\b/.test(`${p.name} ${p.presentation} ${p.dose}`)) add('REVISAR', 'peds', p.name, 'dose "0 mg" suspeita');
});

// ---- relatório
const rev = findings.filter((f) => f.sev === 'REVISAR');
console.log(`Patologias: ${patho.length} | Medicamentos: ${meds.length} | Pediatria: ${peds.length}`);
console.log(`Erros estruturais: ${structural} | Itens para revisão clínica: ${rev.length}\n`);
for (const f of findings) console.log(`[${f.sev}] ${f.file} — ${f.item}: ${f.msg}`);
if (process.argv.includes('--json')) writeFileSync(new URL('../validation-report.json', import.meta.url), JSON.stringify(findings, null, 2));
process.exit(structural ? 1 : 0);
