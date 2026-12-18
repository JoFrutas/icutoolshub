import medicines from './medicines.json' with {type:'json'}
const tasks = {
  vent: [
    ['Desmame · SBT', 'Weaning · SBT', 'Destete · PRE', 'wean', 'prova espontanea ventilacao'],
    ['Extubação', 'Extubation', 'Extubación', 'extubation', 'cuff leak'],
    ['Mecânica', 'Mechanics', 'Mecánica', 'mechanics', 'pressao peep pplat driving power'],
    ['Modos', 'Modes', 'Modos', 'modes', 'servo volume pressure'],
  ],
  dial: [
    ['Citrato', 'Citrate', 'Citrato', 'citrate', 'anticoagulacao calcio ionizado monitorizacao'],
    ['Critérios de TSR', 'KRT criteria', 'Criterios de TRS', 'criteria', 'urgência indicacao toxina'],
  ],
  hemo: [
    ['PiCCO', 'PiCCO', 'PiCCO', 'picco', 'svri gedi'],
    ['Comparar T0/T1', 'Compare T0/T1', 'Comparar T0/T1', 'compare', 'fluidos plr fluid'],
  ],
  ecorx: [
    ['Coração · VTI', 'Heart · VTI', 'Corazón · VTI', '#organ=cardiaco&section=measurements', 'echo foco focus tapse pcr'],
    ['Pulmão', 'Lung', 'Pulmón', '#organ=pulmao&section=measurements', 'linhas b pneumotorax b lines'],
    ['VCI', 'IVC', 'VCI', '#organ=vci-volume&section=measurements', 'vexus ivc'],
    ['Atlas', 'Atlas', 'Atlas', '#organ=rim-bexiga&section=atlas', 'rim bexiga renal lra aki bladder'],
    ['Doppler', 'Doppler', 'Doppler', '#organ=olho-neuro&section=measurements', 'dtc tcd onsd'],
  ],
  dose: [
    ['Ceftolozano/tazobactam','Ceftolozane/tazobactam','Ceftolozano/tazobactam','#/drug/ceftolozano-tazobactam','ceftalozano ceftalozane ceftolazano zerbaxa antipseudomonas'],
    ['KCl', 'KCl', 'KCl', '#/drug/potassium-chloride', 'potassio potasio potassium'],
    ['Noradrenalina', 'Noradrenaline', 'Noradrenalina', '#/drug/norepinephrine', 'noradrenalina norepinephrine bomba pump'],
    ['NaCl 3%', 'NaCl 3%', 'NaCl 3%', '#/drug/cloreto-de-sodio-3', 'salina sodio hiponatremia'],
    ['Cefiderocol', 'Cefiderocol', 'Cefiderocol', '#/drug/cefiderocol', 'antibiotico'],
    ['Nimodipina', 'Nimodipine', 'Nimodipino', '#/drug/nimodipina', 'hsa sah'],
  ],
}
const extras = {
  abg:'ph paco2 pf lactato lactate compensacao alcalose acidose anion gap winter stewart',
  dial:'crrt heparina cvvh hdf tsr dose entregue ihd sled hipercaliemia potassio',
  nutr:'calorias proteina dieta kcal nutricao enterica realimentacao refeeding sng',
  hemo:'scvo2 co2 choque shock hipoperfusao',
  dose:'farmacologia medicamentos infusao perfusao dose drogas diluicao',
}
export const normalise = text => text.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[+\/–-]/gu,' ').replace(/\s+/gu,' ').trim()
const drugRoutes = new Set(medicines.map(r=>r[3]))
const index = medicines.map(r=>({row:r,words:normalise(r.slice(0,3).join(' ')+' '+r[4]),names:r.slice(0,3).map(normalise)}))
export function target(app, lang, route='') {
  const url = new URL(app.url)
  url.searchParams.set('lang', ['pt','en','es'].includes(lang) ? lang : 'pt')
  if (tasks[app.key]?.some(t=>t[3]===route) || (app.key==='dose' && drugRoutes.has(route))) {
    if(route.startsWith('#')) url.hash=route
    else url.searchParams.set('tab',route)
  }
  return url.href
}
export function lookup(app, copy, lang, query) {
  const words = normalise(query).split(/\s+/)
  const common = normalise([app.name,copy.sub,copy.desc,...copy.tags,extras[app.key]].join(' '))
  const entries = tasks[app.key] || []
  const hits = entries.filter(row=>words.every(w=>common.includes(w)||normalise(row.join(' ')).includes(w)))
  const term=normalise(query)
  const locale=['pt','en','es'].indexOf(lang)
  if(app.key==='dose' && term.length>=3){
    const rank = entry => entry.names.includes(term) ? 0 : entry.names.some(n=>n.startsWith(term)) ? 1 : 2
    const matches=index.filter(e=>words.every(w=>e.words.includes(w)))
      .sort((a,b)=>rank(a)-rank(b)||b.row[5]-a.row[5])
    for(const {row} of matches){
      if(hits.length>=12)break
      if(!hits.some(h=>h[3]===row[3]))hits.push(row)
    }
  }
  if(!hits.length && !words.every(w=>common.includes(w))) return null
  return hits.map(row=>({
    name:row[locale] + (row[5]===0 ? [' · sem dose',' · no dose',' · sin dosis'][locale] : ''),
    href:target(app,lang,row[3]),
  }))
}
