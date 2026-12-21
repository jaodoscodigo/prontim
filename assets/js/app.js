    'use strict';

    const SESSION_STORAGE_KEY = 'prontim_state_v1';
    const CUSTOM_DB_STORAGE_KEY = 'prontim_custom_db_v1';
    // migração das chaves antigas
    try {
      [['plantaofacil_state_v1', SESSION_STORAGE_KEY], ['plantaofacil_custom_db_v1', CUSTOM_DB_STORAGE_KEY]].forEach(([o, n]) => {
        const v = localStorage.getItem(o);
        if (v !== null && localStorage.getItem(n) === null) localStorage.setItem(n, v);
        if (v !== null) localStorage.removeItem(o);
      });
    } catch (e) {}
    const $ = (id) => document.getElementById(id);

    const CARDINAL_SYMPTOMS = [
      { id: 'respiratorio', label: 'Sintomas Respiratórios / ORL / Via Aérea', icon: 'ph-lungs' },
      { id: 'cardiovascular', label: 'Dor Torácica / Cardiovascular / Choque', icon: 'ph-heartbeat' },
      { id: 'gastro_urinario', label: 'Dor Abdominal / TGI / Urinário', icon: 'ph-first-aid-kit' },
      { id: 'neuro_dor', label: 'Cefaleia / Convulsão / Dor Musculoesquelética', icon: 'ph-brain' },
      { id: 'metabolico_aps', label: 'Endócrino / Pele / Saúde Mental / Mulher & APS', icon: 'ph-activity' },
      { id: 'infeccioso', label: 'Sepse / Infecções Graves', icon: 'ph-virus' }
    ];

    const EXAM_SYSTEMS = {
      'Geral': ['BEG, LOTE, corado, hidratado, acianótico, anictérico, afebril.', 'REG, consciente, orientado, hidratado, leve desconforto.', 'MEG, sonolento, hipocorado, desidratado, mal estado geral.'],
      'ACV': ['RCR em 2T, BNF, sem sopros ou extrassístoles.', 'RCR em 2T, taquicárdico, sem sopros.', 'RRI em 2T, sem sopros (sugestivo de FA).'],
      'AR': ['MV+ bilateralmente, sem ruídos adventícios.', 'MV+ bilateralmente, com sibilos expiratórios difusos.', 'MV+ diminuído em bases, estertores crepitantes bibasais.'],
      'ABD': ['Flácido, indolor à palpação, RHA+, sem visceromegalias ou irritação peritoneal.', 'Globoso, doloroso difusamente à palpação, sem sinais de peritonite.', 'Distendido, timpânico, RHA diminuídos.'],
      'EXT': ['Bem perfundidas, TEC < 3s, sem edemas ou empastamento de panturrilhas.', 'Edema assimétrico em MMII (+/4+), sinal de Homans positivo.', 'Frias, TEC > 3s, pulsos finos.'],
      'NEURO': ['Glasgow 15, pupilas isocóricas e fotorreagentes, sem déficits motores focais.', 'Glasgow ___, pupilas isocóricas, sem rigidez de nuca.', 'Déficit motor focal em dimídio ___.']
    };

    const DVA_CONFIG = {
      nora64: { grp: 'Vasoativos', short: 'Noradrenalina 16 mg/250 mL — 64 mcg/mL', label: 'Noradrenalina 4 amp (16 mg) + SG 5% 234 mL [64 mcg/mL]', conc: 64, unit: 'mcg/kg/min', ref: 'Faixa usual: 0,05 a 2,0 mcg/kg/min', perKg: true, factor: 60 },
      nora80: { grp: 'Vasoativos', short: 'Noradrenalina 20 mg/250 mL — 80 mcg/mL', label: 'Noradrenalina 5 amp (20 mg) + SG 5% 230 mL [80 mcg/mL]', conc: 80, unit: 'mcg/kg/min', ref: 'Faixa usual: 0,05 a 2,0 mcg/kg/min', perKg: true, factor: 60 },
      adre: { grp: 'Vasoativos', short: 'Adrenalina 10 mg/250 mL — 40 mcg/mL', label: 'Adrenalina 10 amp (10 mg) + SG 5% 240 mL [40 mcg/mL]', conc: 40, unit: 'mcg/kg/min', ref: 'Faixa usual: 0,05 a 1,0 mcg/kg/min', perKg: true, factor: 60 },
      dopa: { grp: 'Vasoativos', short: 'Dopamina 250 mg/250 mL — 1.000 mcg/mL', label: 'Dopamina 5 amp (250 mg/50 mL) + SG 5% 200 mL [1.000 mcg/mL]', conc: 1000, unit: 'mcg/kg/min', ref: 'Faixa usual: 2 a 20 mcg/kg/min', perKg: true, factor: 60 },
      vaso: { grp: 'Vasoativos', short: 'Vasopressina 20 UI/100 mL — 0,2 UI/mL', label: 'Vasopressina 20 UI + SF 0,9% 99 mL [0,2 UI/mL]', conc: 0.2, unit: 'UI/min', ref: 'Faixa usual: 0,01 a 0,04 UI/min', perKg: false, factor: 60 },
      dobuta: { grp: 'Vasoativos', short: 'Dobutamina 500 mg/250 mL — 2.000 mcg/mL', label: 'Dobutamina 2 amp (500 mg/40 mL) + SG 5% 210 mL [2.000 mcg/mL]', conc: 2000, unit: 'mcg/kg/min', ref: 'Faixa usual: 2,5 a 20 mcg/kg/min', perKg: true, factor: 60 },
      mil: { grp: 'Vasoativos', short: 'Milrinona 20 mg/100 mL — 200 mcg/mL', label: 'Milrinona 1 amp (20 mg/20 mL) + SG 5% 80 mL [200 mcg/mL]', conc: 200, unit: 'mcg/kg/min', ref: 'Faixa usual: 0,25 a 0,75 mcg/kg/min', perKg: true, factor: 60 },
      ntg: { grp: 'Vasodilatadores / anti-hipertensivos', short: 'Nitroglicerina 50 mg/250 mL — 200 mcg/mL', label: 'Nitroglicerina (Tridil) 50 mg/10 mL + SG 5% 240 mL [200 mcg/mL]', conc: 200, unit: 'mcg/min', ref: 'Faixa usual: 5 a 200 mcg/min', perKg: false, factor: 60 },
      nps: { grp: 'Vasodilatadores / anti-hipertensivos', short: 'Nitroprussiato 50 mg/250 mL — 200 mcg/mL', label: 'Nitroprussiato (Nipride) 50 mg + SG 5% 250 mL [200 mcg/mL] — proteger da luz', conc: 200, unit: 'mcg/kg/min', ref: 'Faixa usual: 0,25 a 10 mcg/kg/min', perKg: true, factor: 60 },
      esmo: { grp: 'Vasodilatadores / anti-hipertensivos', short: 'Esmolol puro 10 mg/mL', label: 'Esmolol puro 100 mg/10 mL [10.000 mcg/mL]', conc: 10000, unit: 'mcg/kg/min', ref: 'Faixa usual: 50 a 300 mcg/kg/min', perKg: true, factor: 60 },
      amio: { grp: 'Antiarrítmicos', short: 'Amiodarona 900 mg/250 mL — 3,6 mg/mL', label: 'Amiodarona 6 amp (900 mg/18 mL) + SG 5% 232 mL [3,6 mg/mL] — somente SG 5%', conc: 3.6, unit: 'mg/min', ref: 'Esquema: 1 mg/min por 6 h, depois 0,5 mg/min (900 mg/24 h)', perKg: false, factor: 60 },
      fenta: { grp: 'Sedação / analgesia', short: 'Fentanil puro 50 mcg/mL', label: 'Fentanil puro 50 mL [50 mcg/mL]', conc: 50, unit: 'mcg/kg/h', ref: 'Faixa usual: 0,5 a 3 mcg/kg/h', perKg: true, factor: 1 },
      mida: { grp: 'Sedação / analgesia', short: 'Midazolam 150 mg/150 mL — 1 mg/mL', label: 'Midazolam 150 mg (30 mL) + SF 0,9% 120 mL [1 mg/mL]', conc: 1, unit: 'mg/kg/h', ref: 'Faixa usual: 0,02 a 0,2 mg/kg/h', perKg: true, factor: 1 },
      prop: { grp: 'Sedação / analgesia', short: 'Propofol 1% puro — 10 mg/mL', label: 'Propofol 1% puro [10 mg/mL]', conc: 10, unit: 'mg/kg/h', ref: 'Faixa usual: 0,3 a 4 mg/kg/h (5 a 65 mcg/kg/min)', perKg: true, factor: 1 },
      dex: { grp: 'Sedação / analgesia', short: 'Dexmedetomidina 400 mcg/100 mL — 4 mcg/mL', label: 'Dexmedetomidina 2 amp (400 mcg) + SF 0,9% 96 mL [4 mcg/mL]', conc: 4, unit: 'mcg/kg/h', ref: 'Faixa usual: 0,2 a 1,4 mcg/kg/h', perKg: true, factor: 1 },
      keta: { grp: 'Sedação / analgesia', short: 'Cetamina 500 mg/250 mL — 2 mg/mL', label: 'Cetamina 10 mL (500 mg) + SG 5% 240 mL [2 mg/mL]', conc: 2, unit: 'mg/kg/h', ref: 'Faixa usual: 0,1 a 0,5 mg/kg/h (analgesia); até 1–2 mg/kg/h (sedação)', perKg: true, factor: 1 },
      morf: { grp: 'Sedação / analgesia', short: 'Morfina 100 mg/100 mL — 1 mg/mL', label: 'Morfina 10 amp (100 mg/10 mL) + SF 0,9% 90 mL [1 mg/mL]', conc: 1, unit: 'mg/h', ref: 'Faixa usual: 1 a 10 mg/h', perKg: false, factor: 1 },
      cisa: { grp: 'Sedação / analgesia', short: 'Cisatracúrio 100 mg/100 mL — 1 mg/mL', label: 'Cisatracúrio 100 mg (50 mL de 2 mg/mL) + SF 0,9% 50 mL [1.000 mcg/mL]', conc: 1000, unit: 'mcg/kg/min', ref: 'Faixa usual: 0,5 a 3 mcg/kg/min', perKg: true, factor: 60 },
      ins: { grp: 'Outros', short: 'Insulina regular 100 UI/100 mL — 1 UI/mL', label: 'Insulina regular 100 UI + SF 0,9% 100 mL [1 UI/mL]', conc: 1, unit: 'UI/kg/h', ref: 'Faixa usual (CAD/hiperglicemia): 0,05 a 0,14 UI/kg/h; ajustar por glicemia', perKg: true, factor: 1 },
      hnf: { grp: 'Outros', short: 'Heparina 25.000 UI/250 mL — 100 UI/mL', label: 'Heparina não fracionada 25.000 UI (5 mL) + SG 5% 245 mL [100 UI/mL]', conc: 100, unit: 'UI/kg/h', ref: 'Faixa usual: 12 a 18 UI/kg/h (ajustar por TTPa/anti-Xa)', perKg: true, factor: 1 },
      furo: { grp: 'Outros', short: 'Furosemida 200 mg/100 mL — 2 mg/mL', label: 'Furosemida 10 amp (200 mg/20 mL) + SF 0,9% 80 mL [2 mg/mL]', conc: 2, unit: 'mg/h', ref: 'Faixa usual: 5 a 40 mg/h', perKg: false, factor: 1 },
      octr: { grp: 'Outros', short: 'Octreotida 600 mcg/100 mL — 6 mcg/mL', label: 'Octreotida 6 amp (600 mcg/6 mL) + SF 0,9% 94 mL [6 mcg/mL]', conc: 6, unit: 'mcg/h', ref: 'Faixa usual: 25 a 50 mcg/h', perKg: false, factor: 1 },
      panto: { grp: 'Outros', short: 'Pantoprazol 80 mg/100 mL — 0,8 mg/mL', label: 'Pantoprazol 2 amp (80 mg) + SF 0,9% 100 mL [0,8 mg/mL]', conc: 0.8, unit: 'mg/h', ref: 'Esquema (HDA): 8 mg/h após bolus de 80 mg', perKg: false, factor: 1 }
    };

    function populateDvaSelect() {
      const sel = $('dvaDrug'); if (!sel) return;
      const groups = {};
      Object.entries(DVA_CONFIG).forEach(([k, c]) => { (groups[c.grp] = groups[c.grp] || []).push(`<option value="${k}">${c.short}</option>`); });
      sel.innerHTML = Object.entries(groups).map(([g, o]) => `<optgroup label="${g}">${o.join('')}</optgroup>`).join('');
    }


    function parseNumericRange(str) {
      if (!str) return null;
      const m = String(str).replace(',', '.').match(/(\d+(?:\.\d+)?)\s*(?:-|a|–|to)\s*(\d+(?:\.\d+)?)/i);
      if (m) return [parseFloat(m[1]), parseFloat(m[2])];
      const s = String(str).replace(',', '.').match(/(\d+(?:\.\d+)?)/);
      if (s) return [parseFloat(s[1]), parseFloat(s[1])];
      return null;
    }

    function calculatePediatricItem(item, weightKg) {
      const w = parseFloat(weightKg);
      const hasW = !isNaN(w) && w > 0;
      const pres = (item.presentation || '').trim();
      const baseName = pres ? `${item.name} ${pres}` : item.name;
      const routeTxt = (item.route || 'VO').trim();
      const calcType = (item.calcType || '').toUpperCase();
      const dMin = typeof item.dMin === 'number' ? item.dMin : null;
      const dMax = typeof item.dMax === 'number' ? item.dMax : null;
      const freq = (typeof item.freq === 'number' && item.freq > 0) ? item.freq : 1;
      const intervalH = freq > 1 ? Math.round(24 / freq) : 24;
      const freqTxt = freq > 1 ? `${intervalH}/${intervalH}h` : '1x/dia';
      const conc = (typeof item.conc === 'number' && item.conc > 0) ? item.conc : null;
      const concUnit = (item.concUnit || '').toLowerCase();
      const tipoAp = (item.tipoAp || '').toLowerCase();
      const dropsPerMl = (typeof item.dropsPerMl === 'number' && item.dropsPerMl > 0) ? item.dropsPerMl : 20;

      const fmtNum = (val) => {
        if (val === null || isNaN(val)) return '';
        const absVal = Math.abs(val);
        const dec = absVal < 1 ? 2 : (absVal < 10 ? 1 : 0);
        const rounded = Math.round(val * Math.pow(10, dec)) / Math.pow(10, dec);
        return rounded.toFixed(dec).replace('.', ',');
      };

      const fmtRange = (a, b, unit) => {
        if (a === null && b === null) return '';
        if (a !== null && b !== null) {
          if (Math.abs(a - b) < 1e-6) return `${fmtNum(a)} ${unit}`;
          return `${fmtNum(a)}–${fmtNum(b)} ${unit}`;
        }
        const v = a !== null ? a : b;
        return `${fmtNum(v)} ${unit}`;
      };

      const extractMaxMgDay = (dilStr) => {
        if (!dilStr) return null;
        const m = String(dilStr).replace(',', '.').match(/max\s*(\d+(?:\.\d+)?)\s*(g|mg)\/d/i);
        if (!m) return null;
        const val = parseFloat(m[1]);
        return m[2].toLowerCase() === 'g' ? val * 1000 : val;
      };

      const isDrops = tipoAp.includes('gotas') || /\bgt\b/i.test(pres) || concUnit.includes('gotas');
      const isTablet = concUnit.includes('cp') || tipoAp.includes('comprimido') || tipoAp.includes('capsula') || tipoAp.includes('sache');
      const isUnitBased = concUnit.includes('ui');

      if (!hasW) {
        const refUnit = isUnitBased ? 'UI' : 'mg';
        const refTxt = (dMin !== null || dMax !== null) ? `${fmtRange(dMin, dMax, refUnit)} (${freqTxt})` : '';
        const posology = [routeTxt, refTxt, item.dilution].filter(Boolean).join(' • ');
        return {
          summary: refTxt || routeTxt,
          name: baseName,
          posology: posology ? `${posology}.` : 'Informar peso.'
        };
      }

      let doseMinDay = null;
      let doseMaxDay = null;
      let unitLabel = isUnitBased ? 'UI' : (concUnit.includes('mcg') ? 'mcg' : 'mg');

      if (calcType.includes('KG_DIA') || calcType === 'MG_KG_DIA') {
        doseMinDay = dMin !== null ? dMin * w : null;
        doseMaxDay = dMax !== null ? dMax * w : doseMinDay;
      } else if (calcType.includes('KG_DOSE') || calcType === 'MG_KG') {
        const pMin = dMin !== null ? dMin * w : null;
        const pMax = dMax !== null ? dMax * w : pMin;
        doseMinDay = pMin !== null ? pMin * freq : null;
        doseMaxDay = pMax !== null ? pMax * freq : null;
      } else if (calcType.includes('FIXA') || calcType === 'MG_DIA') {
        doseMinDay = dMin;
        doseMaxDay = dMax !== null ? dMax : dMin;
      } else {
        doseMinDay = dMin !== null ? dMin * w : null;
        doseMaxDay = dMax !== null ? dMax * w : doseMinDay;
      }

      const maxDayMg = extractMaxMgDay(item.dilution);
      if (maxDayMg && unitLabel === 'mg') {
        if (doseMinDay !== null) doseMinDay = Math.min(doseMinDay, maxDayMg);
        if (doseMaxDay !== null) doseMaxDay = Math.min(doseMaxDay, maxDayMg);
      }

      const doseMinTake = doseMinDay !== null ? doseMinDay / freq : null;
      const doseMaxTake = doseMaxDay !== null ? doseMaxDay / freq : null;

      let actionText = '';
      let summaryText = '';

      if (isTablet && conc && conc > 0) {
        const cMin = doseMinTake !== null ? doseMinTake / conc : null;
        const cMax = doseMaxTake !== null ? doseMaxTake / conc : null;
        const cpStr = fmtRange(cMin, cMax, 'cp');
        actionText = `Tomar ${cpStr} ${routeTxt} de ${freqTxt}`;
        summaryText = `${cpStr} ${freqTxt}`;
      } else if (isDrops && conc && conc > 0) {
        // Sem conversão de gotas para mL: usa diretamente a concentração em gotas/mL da planilha
        const gMin = doseMinTake !== null ? (doseMinTake / conc) * dropsPerMl : null;
        const gMax = doseMaxTake !== null ? (doseMaxTake / conc) * dropsPerMl : null;
        const gtsStr = fmtRange(gMin, gMax, 'gotas');
        actionText = `Tomar ${gtsStr} ${routeTxt} de ${freqTxt}`;
        summaryText = `${gtsStr} ${freqTxt}`;
      } else if (conc && conc > 0 && (concUnit.includes('ml') || concUnit.includes('jato'))) {
        const unitOut = concUnit.includes('jato') ? 'jatos' : 'mL';
        const vMin = doseMinTake !== null ? doseMinTake / conc : null;
        const vMax = doseMaxTake !== null ? doseMaxTake / conc : null;
        const volStr = fmtRange(vMin, vMax, unitOut);
        const verb = routeTxt.includes('VO') ? 'Tomar' : 'Administrar';
        actionText = `${verb} ${volStr} ${routeTxt} de ${freqTxt}`;
        summaryText = `${volStr} ${freqTxt}`;
      } else {
        const dStr = fmtRange(doseMinTake, doseMaxTake, unitLabel);
        actionText = `Administrar ${dStr} ${routeTxt} de ${freqTxt}`;
        summaryText = `${dStr} ${freqTxt}`;
      }

      const extra = item.dilution ? ` (${item.dilution})` : '';
      return {
        summary: summaryText,
        name: baseName,
        posology: `${actionText}${extra}.`
      };
    }

    let BASE_PATHOLOGIES_DB = [];
    let BASE_MED_LIBRARY = [];
    let PEDS_RFOFOS_LIBRARY = [];
    let PATHOLOGIES_DB = [];
    let MED_LIBRARY = [];

    async function loadJson(path) {
      const r = await fetch(path);
      if (!r.ok) throw new Error(path + ' → HTTP ' + r.status);
      return r.json();
    }
    async function loadBaseData() {
      [BASE_PATHOLOGIES_DB, BASE_MED_LIBRARY, PEDS_RFOFOS_LIBRARY] = await Promise.all([
        loadJson('data/pathologies.json'), loadJson('data/meds.json'), loadJson('data/peds.json')
      ]);
      PATHOLOGIES_DB = [...BASE_PATHOLOGIES_DB];
      MED_LIBRARY = [...BASE_MED_LIBRARY];
    }
    let activeExamSystem = 'Geral';
    let currentSamuTab = 'cardio';

    let appState = {
      darkMode: false,
      rxMode: 'hospitalar',
      receitaTipo: 'simples',
      selectedMedCat: 'Todos',
      selectedPedsCat: 'Todos',
      isPediatricMode: false,
      activePathologyId: null,
      activeVariantKey: null,
      ev: { id: '', age: '', weight: '', sex: '', hda: '', ant: '', pa: '', fc: '', fr: '', sat: '', tax: '', dxt: '', exam: '', conduta: '' },
      rxItems: []
    };

    const fmtPt = (num, decimals = 1) => Number(num).toFixed(decimals).replace('.', ',');
    const normalizeText = (str) => (str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const escapeHtml = (str) => String(str || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

    function getSeverityBadgeMeta(severity) {
      const s = (severity || '').toLowerCase();
      if (s.includes('crít') || s.includes('emerg') || s.includes('sala vermelha') || s.includes('choque')) {
        return { label: severity, cls: 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/80 dark:text-rose-200 dark:border-rose-700', btnActive: 'bg-rose-600 text-white border-rose-600 shadow-2xs', btnIdle: 'bg-rose-50/90 text-rose-800 border-rose-200 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-200 dark:border-rose-800' };
      }
      if (s.includes('grave') || s.includes('intern') || s.includes('uti')) {
        return { label: severity, cls: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/80 dark:text-amber-200 dark:border-amber-700', btnActive: 'bg-amber-600 text-white border-amber-600 shadow-2xs', btnIdle: 'bg-amber-50/90 text-amber-900 border-amber-200 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-800' };
      }
      return { label: severity || 'Padrão', cls: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-200 dark:border-emerald-700', btnActive: 'bg-emerald-600 text-white border-emerald-600 shadow-2xs', btnIdle: 'bg-emerald-50/90 text-emerald-800 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-800' };
    }

    function showToast(msg, type = 'success') {
      const container = $('toastContainer');
      if (!container) return;
      const el = document.createElement('div');
      const color = type === 'warning' ? 'bg-amber-600' : 'bg-teal-700';
      el.className = `pointer-events-auto px-4 py-2.5 rounded-xl text-xs font-semibold text-white shadow-lg ${color} transition-all duration-300`;
      el.textContent = msg;
      container.appendChild(el);
      setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 300); }, 2800);
    }

    function saveState() {
      try { localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(appState)); } catch (_) {}
    }

    function loadState() {
      try {
        const saved = localStorage.getItem(SESSION_STORAGE_KEY);
        if (!saved) return;
        const parsed = JSON.parse(saved);
        appState = { ...appState, ...parsed, ev: { ...appState.ev, ...(parsed.ev || {}) }, rxItems: Array.isArray(parsed.rxItems) ? parsed.rxItems : [] };
      } catch (_) {}
    }

    function loadCustomDatabase() {
      try {
        const saved = localStorage.getItem(CUSTOM_DB_STORAGE_KEY);
        if (!saved) return;
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.pathologies)) {
          parsed.pathologies.forEach(item => {
            const idx = PATHOLOGIES_DB.findIndex(p => p.id === item.id);
            if (idx >= 0) PATHOLOGIES_DB[idx] = item; else PATHOLOGIES_DB.push(item);
          });
        }
        if (Array.isArray(parsed.medLibrary)) {
          parsed.medLibrary.forEach(item => {
            const idx = MED_LIBRARY.findIndex(m => m.name === item.name && m.cat === item.cat);
            if (idx >= 0) MED_LIBRARY[idx] = item; else MED_LIBRARY.push(item);
          });
        }
      } catch (_) {}
    }

    function importCustomDatabaseJson(event) {
      const file = event.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result);
          if (Array.isArray(data.pathologies)) PATHOLOGIES_DB = data.pathologies;
          if (Array.isArray(data.medLibrary)) MED_LIBRARY = data.medLibrary;
          localStorage.setItem(CUSTOM_DB_STORAGE_KEY, JSON.stringify({ pathologies: PATHOLOGIES_DB, medLibrary: MED_LIBRARY }));
          renderMedCategories(); renderMedLibrary(); renderPathologyDropdownList($('pathologySearchInput').value);
          showToast('Base atualizada via JSON!');
        } catch (_) {
          showToast('Arquivo JSON inválido.', 'warning');
        }
        event.target.value = '';
      };
      reader.readAsText(file, 'utf-8');
    }

    function getActivePathology() { return PATHOLOGIES_DB.find(p => p.id === appState.activePathologyId) || null; }
    function getActiveVariant() {
      const p = getActivePathology();
      if (!p || !Array.isArray(p.variants) || !p.variants.length) return null;
      return p.variants.find(v => v.key === appState.activeVariantKey) || p.variants[0];
    }

    function applyTheme() {
      const html = document.documentElement;
      const icon = $('themeIcon');
      html.classList.toggle('dark', !!appState.darkMode);
      if (icon) {
        icon.classList.toggle('ph-sun', !!appState.darkMode);
        icon.classList.toggle('ph-moon', !appState.darkMode);
      }
    }

    function toggleDarkMode() { appState.darkMode = !appState.darkMode; applyTheme(); saveState(); }
    function updateClock() {
      const now = new Date();
      if ($('liveClock')) $('liveClock').textContent = `${now.toLocaleDateString('pt-BR')} • ${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
    }

    function setMobileView(view) {
      const isEv = view === 'evolucao';
      $('col-evolucao').classList.toggle('hidden', !isEv);
      $('col-prescricao').classList.toggle('hidden', isEv);
    }

    function syncFormFromState() {
      const map = { evId: 'id', evAge: 'age', evWeight: 'weight', evSex: 'sex', evHda: 'hda', evAnt: 'ant', svPa: 'pa', svFc: 'fc', svFr: 'fr', svSat: 'sat', svTax: 'tax', svDxt: 'dxt', evExam: 'exam', evConduta: 'conduta' };
      Object.entries(map).forEach(([elId, key]) => { if ($(elId)) $(elId).value = appState.ev[key] || ''; });
      updateRxModeButtons();
    }

    function onFormChange() {
      appState.ev = {
        id: $('evId').value, age: $('evAge').value, weight: $('evWeight').value, sex: $('evSex').value,
        hda: $('evHda').value, ant: $('evAnt').value, pa: $('svPa').value, fc: $('svFc').value,
        fr: $('svFr').value, sat: $('svSat').value, tax: $('svTax').value, dxt: $('svDxt').value,
        exam: $('evExam').value, conduta: $('evConduta').value
      };
      saveState(); updateAllPreviews();
    }

    function onWeightInputChange(val) {
      appState.ev.weight = val;
      const num = parseFloat(val);
      if (!isNaN(num) && num > 0 && $('pedsHydraWeight')) { $('pedsHydraWeight').value = val; calcPeds(); }
      renderPediatricModeUI();
      if (appState.isPediatricMode) { renderMedLibrary(); recalculateAllPediatricItems(false); }
      saveState(); updateAllPreviews();
    }

    function focusPatientWeight() {
      if (window.innerWidth < 1024) setMobileView('evolucao');
      const el = $('evWeight');
      if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => el.focus(), 180); }
    }

    function openPathologyDropdown() {
      $('pathologyDropdown').classList.remove('hidden');
      if ($('pathologyChevronIcon')) $('pathologyChevronIcon').style.transform = 'rotate(180deg)';
      renderPathologyDropdownList($('pathologySearchInput').value);
    }

    function closePathologyDropdown() {
      $('pathologyDropdown').classList.add('hidden');
      if ($('pathologyChevronIcon')) $('pathologyChevronIcon').style.transform = 'rotate(0deg)';
    }

    function togglePathologyDropdown() {
      if ($('pathologyDropdown').classList.contains('hidden')) { openPathologyDropdown(); $('pathologySearchInput').focus(); }
      else closePathologyDropdown();
    }

    function filterPathologyDropdown() {
      $('clearPathologySearchBtn').classList.toggle('hidden', $('pathologySearchInput').value.trim().length === 0);
      openPathologyDropdown();
    }

    function clearPathologyInputOnly() {
      $('pathologySearchInput').value = '';
      $('clearPathologySearchBtn').classList.add('hidden');
      renderPathologyDropdownList('');
      $('pathologySearchInput').focus();
    }

    function renderPathologyDropdownList(queryText) {
      const dd = $('pathologyDropdown');
      const q = normalizeText(queryText);
      const matches = PATHOLOGIES_DB.filter(item => {
        if (!q) return true;
        const variantLabels = (item.variants || []).map(v => `${v.label} ${v.severity}`).join(' ');
        const cardinalObj = CARDINAL_SYMPTOMS.find(c => c.id === item.cardinal);
        return normalizeText(`${item.title} ${item.cid || ''} ${item.keywords || ''} ${variantLabels} ${cardinalObj?.label || ''}`).includes(q);
      });
      if (!matches.length) {
        dd.innerHTML = `<div class="p-4 text-center text-xs text-slate-400">Nenhuma patologia encontrada para "${escapeHtml(queryText)}".</div>`;
        return;
      }
      const html = [];
      CARDINAL_SYMPTOMS.forEach(group => {
        const items = matches.filter(p => p.cardinal === group.id);
        if (!items.length) return;
        html.push(`<div class="px-3.5 py-2 bg-slate-50/90 dark:bg-slate-800/90 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 sticky top-0 z-10 border-b border-slate-100 dark:border-slate-700/80"><i class="ph-bold ${group.icon} text-teal-600 dark:text-teal-400 text-sm"></i><span>${escapeHtml(group.label)}</span><span class="ml-auto font-mono text-[10px] opacity-75">${items.length}</span></div>`);
        items.forEach(p => html.push(buildPathologyDropdownRow(p)));
      });
      dd.innerHTML = html.join('');
    }

    function buildPathologyDropdownRow(p) {
      const isSelected = appState.activePathologyId === p.id;
      const pillsHtml = (p.variants || []).slice(0, 3).map(v => {
        const meta = getSeverityBadgeMeta(v.severity);
        return `<span class="text-[9px] font-semibold px-1.5 py-0.5 rounded-md border ${meta.cls}">${escapeHtml(v.label)}</span>`;
      }).join('');
      return `
        <button type="button" onclick="selectPathology('${escapeHtml(p.id)}')" class="w-full text-left px-4 py-3 hover:bg-teal-50/70 dark:hover:bg-teal-950/40 transition flex items-start gap-3 cursor-pointer ${isSelected ? 'bg-teal-50/90 dark:bg-teal-950/60' : ''}">
          <i class="ph-bold ${escapeHtml(p.icon || 'ph-stethoscope')} text-teal-600 dark:text-teal-400 text-lg mt-0.5 shrink-0"></i>
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">${escapeHtml(p.title)}</span>
              ${p.cid ? `<span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 shrink-0">${escapeHtml(p.cid)}</span>` : ''}
            </div>
            <div class="flex flex-wrap gap-1 mt-1">${pillsHtml}</div>
          </div>
        </button>`;
    }

    function selectPathology(id, variantKey = null) {
      const p = PATHOLOGIES_DB.find(x => x.id === id);
      if (!p) return;
      appState.activePathologyId = p.id;
      const v = (variantKey && p.variants.find(x => x.key === variantKey)) || p.variants[0];
      appState.activeVariantKey = v ? v.key : null;
      if (v) {
        if (v.hda) $('evHda').value = v.hda;
        if (v.exam) $('evExam').value = v.exam;
        if (v.conduta) $('evConduta').value = v.conduta;
        if (v.suggestedRxMode) appState.rxMode = v.suggestedRxMode;
        if (Array.isArray(v.suggestedMeds)) appState.rxItems = v.suggestedMeds.map(m => ({ ...m }));
      }
      closePathologyDropdown();
      onFormChange();
      renderActivePathologyUI();
      updateRxModeButtons();
      renderRxList();
      updateAllPreviews();
      showToast(`Protocolo "${p.title}" carregado!`);
    }

    function clearSelectedPathology() {
      appState.activePathologyId = null;
      appState.activeVariantKey = null;
      renderActivePathologyUI();
      saveState();
    }

    function renderActivePathologyUI() {
      const p = getActivePathology();
      const v = getActiveVariant();
      const badge = $('activePathologyBadge');
      const sevBadge = $('activeSeverityBadge');
      const pearlBox = $('clinicalPearlBox');
      if (!p || !v) {
        badge.classList.add('hidden'); sevBadge.classList.add('hidden'); pearlBox.classList.add('hidden');
        return;
      }
      $('activePathologyBadgeText').textContent = p.title;
      badge.classList.remove('hidden'); badge.classList.add('inline-flex');
      const meta = getSeverityBadgeMeta(v.severity);
      sevBadge.className = `inline-flex text-[11px] font-bold px-2.5 py-0.5 rounded-full border items-center gap-1 ${meta.cls}`;
      sevBadge.textContent = meta.label;
      $('pearlTitle').textContent = `${p.title} — ${v.label}`;
      $('pearlSourceBadge').textContent = v.source || 'Referência Clínica';
      $('pearlText').textContent = v.pearl || '';
      pearlBox.classList.remove('hidden');
      const vBar = $('pathologyVariantsBar');
      const vBtns = $('pathologyVariantsButtons');
      if (p.variants.length > 1) {
        vBar.classList.remove('hidden'); vBar.classList.add('flex');
        vBtns.innerHTML = p.variants.map(item => {
          const m = getSeverityBadgeMeta(item.severity);
          const cls = item.key === v.key ? m.btnActive : m.btnIdle;
          return `<button type="button" onclick="selectPathology('${escapeHtml(p.id)}','${escapeHtml(item.key)}')" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${cls}">${escapeHtml(item.label)}</button>`;
        }).join('');
      } else {
        vBar.classList.add('hidden');
      }
      $('pearlAltaActionBar').classList.toggle('hidden', !Array.isArray(v.dischargeMeds) || !v.dischargeMeds.length);
    }

    function loadTemplateDischargeRx() {
      const v = getActiveVariant();
      if (!v || !Array.isArray(v.dischargeMeds)) return;
      appState.rxMode = 'alta';
      appState.rxItems = v.dischargeMeds.map(m => ({ ...m }));
      updateRxModeButtons(); renderRxList(); updateAllPreviews(); saveState();
      showToast('Receituário de alta carregado!');
    }

    function initExamBuilder() {
      const tabs = $('examSystemTabs');
      tabs.innerHTML = Object.keys(EXAM_SYSTEMS).map(sys =>
        `<button type="button" onclick="selectExamSystem('${sys}')" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${sys === activeExamSystem ? 'bg-teal-600 text-white border-teal-600' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'}">${sys}</button>`
      ).join('');
      const opts = $('examSystemOptions');
      opts.innerHTML = (EXAM_SYSTEMS[activeExamSystem] || []).map(txt =>
        `<button type="button" onclick="applyExamSnippet('${escapeHtml(activeExamSystem)}', '${escapeHtml(txt)}')" class="text-left px-2.5 py-1 rounded-lg text-[11px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-teal-400 transition cursor-pointer">${escapeHtml(txt)}</button>`
      ).join('');
    }

    function selectExamSystem(sys) { activeExamSystem = sys; initExamBuilder(); }
    function toggleExamBuilder() {
      const panel = $('examBuilderPanel');
      const hidden = panel.classList.toggle('hidden');
      $('btnToggleExamBuilder').textContent = hidden ? 'Mostrar Opções' : 'Ocultar Opções';
    }
    function clearExamField() { $('evExam').value = ''; onFormChange(); }
    function fillFullNormalExam() {
      $('evExam').value = Object.entries(EXAM_SYSTEMS).map(([k, arr]) => `${k}: ${arr[0]}`).join('\n');
      onFormChange();
    }
    function applyExamSnippet(sys, text) {
      const lines = $('evExam').value ? $('evExam').value.split('\n') : [];
      const prefix = `${sys}:`;
      const idx = lines.findIndex(l => l.startsWith(prefix));
      if (idx >= 0) lines[idx] = `${prefix} ${text}`;
      else lines.push(`${prefix} ${text}`);
      $('evExam').value = lines.filter(Boolean).join('\n');
      onFormChange();
    }

    function setRxMode(mode) { appState.rxMode = mode; updateRxModeButtons(); updateAllPreviews(); saveState(); }
    function setReceitaTipo(tipo) { appState.receitaTipo = tipo; updateRxModeButtons(); updateAllPreviews(); saveState(); }
    function updateRxModeButtons() {
      const isAlta = appState.rxMode === 'alta';
      $('btn-rx-hosp').className = isAlta ? 'px-3 py-1.5 rounded-lg text-white/80 hover:text-white transition cursor-pointer' : 'px-3 py-1.5 rounded-lg bg-white text-teal-900 shadow-sm transition cursor-pointer';
      $('btn-rx-alta').className = isAlta ? 'px-3 py-1.5 rounded-lg bg-white text-sky-900 shadow-sm transition cursor-pointer' : 'px-3 py-1.5 rounded-lg text-white/80 hover:text-white transition cursor-pointer';
      $('altaOptionsBar').classList.toggle('hidden', !isAlta);
      $('altaOptionsBar').classList.toggle('flex', isAlta);
      $('btnPrintAlta').classList.toggle('hidden', !isAlta);
      $('btnPrintAlta').classList.toggle('flex', isAlta);
      const label = $('rxModeLabel');
      if (label) {
        label.className = isAlta
          ? 'text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300'
          : 'text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300';
        label.textContent = isAlta ? `Receita de Alta (${appState.receitaTipo === 'especial' ? 'Controle Especial' : 'Simples'})` : 'Prescrição Hospitalar / PS';
      }
      if ($('btn-rec-simples') && $('btn-rec-especial')) {
        const esp = appState.receitaTipo === 'especial';
        $('btn-rec-simples').className = esp ? 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition cursor-pointer' : 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 text-white shadow-sm transition cursor-pointer';
        $('btn-rec-especial').className = esp ? 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 text-white shadow-sm transition cursor-pointer' : 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition cursor-pointer';
      }
    }

    function togglePediatricMode() {
      appState.isPediatricMode = !appState.isPediatricMode;
      renderPediatricModeUI();
      renderMedCategories();
      renderMedLibrary();
      saveState();
    }

    function renderPediatricModeUI() {
      const on = appState.isPediatricMode;
      const w = parseFloat(appState.ev.weight);
      const hasW = !isNaN(w) && w > 0;
      $('pediatricToggleStatus').textContent = on ? 'ON' : 'OFF';
      $('pediatricToggleStatus').className = on ? 'text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-indigo-600 text-white' : 'text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400';
      $('pedsWeightPill').classList.toggle('hidden', !on);
      $('pedsWeightPill').classList.toggle('inline-flex', on);
      $('pedsWeightPillText').textContent = hasW ? `Peso: ${fmtPt(w, 1)} kg` : 'Peso: -- kg';
      $('pedsMissingWeightAlert').classList.toggle('hidden', !(on && !hasW));
      $('btnRecalcAllPeds').classList.toggle('hidden', !(on && hasW));
      $('btnRecalcAllPeds').classList.toggle('inline-flex', on && hasW);
    }

    function recalculateAllPediatricItems(notify) {
      const w = parseFloat(appState.ev.weight);
      if (isNaN(w) || w <= 0) return;
      appState.rxItems = appState.rxItems.map(item => {
        if (!item.pedsId) return item;
        const tpl = PEDS_RFOFOS_LIBRARY.find(x => x.id === item.pedsId);
        if (!tpl) return item;
        const c = typeof tpl.calc === 'function' ? tpl.calc(w) : calculatePediatricItem(tpl, w);
        return { ...item, name: c.name, posology: c.posology };
      });
      renderRxList(); updateAllPreviews(); saveState();
      if (notify) showToast('Doses pediátricas recalculadas!');
    }

    function renderMedCategories() {
      const source = appState.isPediatricMode ? PEDS_RFOFOS_LIBRARY : MED_LIBRARY;
      const cats = ['Todos', ...new Set(source.map(m => m.cat))];
      const current = appState.isPediatricMode ? appState.selectedPedsCat : appState.selectedMedCat;
      const _tabsEl = $('medCategoryTabs'); if (!_tabsEl) return;
      _tabsEl.innerHTML = cats.map(c =>
        `<button type="button" data-cat="${escapeHtml(c)}" class="shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${c === current ? 'bg-teal-600 text-white border-teal-600' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'}">${escapeHtml(c)}</button>`
      ).join('');
      if (!_tabsEl.dataset.bound) {
        _tabsEl.dataset.bound = '1';
        _tabsEl.addEventListener('click', (e) => {
          const b = e.target.closest('button[data-cat]');
          if (b) selectMedCategory(b.dataset.cat);
        });
      }
    }

    function selectMedCategory(cat) {
      if (appState.isPediatricMode) appState.selectedPedsCat = cat; else appState.selectedMedCat = cat;
      renderMedCategories(); renderMedLibrary();
    }

    function renderMedLibrary() {
      const q = normalizeText($('medSearchInput').value);
      const grid = $('medLibraryGrid');
      if (appState.isPediatricMode) {
        const w = parseFloat(appState.ev.weight) || 15;
        const items = PEDS_RFOFOS_LIBRARY.filter(m => {
          const matchCat = appState.selectedPedsCat === 'Todos' || m.cat === appState.selectedPedsCat;
          const hay = `${m.name || ''} ${m.title || ''} ${m.cat || ''} ${m.dose || ''} ${m.presentation || ''} ${m.obs || ''}`;
          return matchCat && (!q || normalizeText(hay).includes(q));
        });
        grid.innerHTML = items.map(m => {
          const title = m.presentation ? `${m.title || m.name} ${m.presentation}` : (m.title || m.name);
          const calc = typeof m.calc === 'function' ? m.calc(w) : calculatePediatricItem(m, w);
          return `<button type="button" onclick="addPedsMed('${m.id}')" class="text-left p-2.5 rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 hover:border-indigo-400 transition cursor-pointer"><div class="flex items-center justify-between gap-1.5"><span class="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">${escapeHtml(title)}</span><span class="text-[9px] font-mono px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-200 shrink-0">${escapeHtml(m.route || 'VO')}</span></div><div class="text-[11px] font-mono text-indigo-700 dark:text-indigo-300 mt-0.5 line-clamp-2">${escapeHtml(calc.summary)}</div></button>`;
        }).join('');
        return;
      }
      const items = MED_LIBRARY.filter(m => (appState.selectedMedCat === 'Todos' || m.cat === appState.selectedMedCat) && (!q || normalizeText(m.name + ' ' + m.posology + ' ' + m.cat).includes(q)));
      grid.innerHTML = items.map((m) =>
        `<button type="button" onclick="addLibraryMed(${MED_LIBRARY.indexOf(m)})" class="text-left p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-teal-400 transition cursor-pointer"><div class="flex items-center justify-between gap-2"><span class="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">${escapeHtml(m.name)}</span><span class="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-500 shrink-0">${escapeHtml(m.route)}</span></div><div class="text-[11px] font-mono text-teal-700 dark:text-teal-300 line-clamp-2 mt-1 pt-1 border-t border-slate-100 dark:border-slate-700/70">${escapeHtml(m.posology)}</div>${m.obs ? `<div class="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">${escapeHtml(m.obs)}</div>` : ''}</button>`
      ).join('');
    }

    function addLibraryMed(idx) {
      const m = MED_LIBRARY[idx];
      if (!m) return;
      appState.rxItems.push({ route: m.route, name: m.name, posology: m.posology });
      renderRxList(); updateAllPreviews(); saveState();
      showToast(`"${m.name}" adicionado!`);
    }

    function addPedsMed(id) {
      const tpl = PEDS_RFOFOS_LIBRARY.find(x => x.id === id);
      const w = parseFloat(appState.ev.weight) || 15;
      if (!tpl) return;
      const c = typeof tpl.calc === 'function' ? tpl.calc(w) : calculatePediatricItem(tpl, w);
      appState.rxItems.push({ route: tpl.route, name: c.name, posology: c.posology, pedsId: tpl.id });
      renderRxList(); updateAllPreviews(); saveState();
      showToast(`"${tpl.title || tpl.name}" calculado para ${fmtPt(w, 1)} kg!`);
    }

    function addCustomMed() {
      const name = $('customMedName').value.trim();
      const qty = $('customMedQty') ? $('customMedQty').value.trim() : '';
      const dose = $('customMedDose').value.trim();
      if (!name) { showToast('Informe o nome do item.', 'warning'); return; }
      appState.rxItems.push({ route: '', name, qty, posology: dose || 'Conforme orientação médica.' });
      $('customMedName').value = '';
      if ($('customMedQty')) $('customMedQty').value = '';
      $('customMedDose').value = '';
      renderRxList(); updateAllPreviews(); saveState();
    }

    function removeRxItem(idx) {
      appState.rxItems.splice(idx, 1);
      renderRxList(); updateAllPreviews(); saveState();
    }

    function clearRxOnly() { appState.rxItems = []; renderRxList(); updateAllPreviews(); saveState(); }

    function renderRxList() {
      const count = appState.rxItems.length;
      $('rxItemCountBadge').textContent = count;
      $('mobRxCount').textContent = count;
      if (!count) {
        $('activeRxList').innerHTML = `<div class="p-4 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-400">Nenhum item na prescrição atual.</div>`;
        return;
      }
      $('activeRxList').innerHTML = appState.rxItems.map((item, i) => `
        <div class="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 flex items-start justify-between gap-2">
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap sm:flex-nowrap items-center gap-1.5">
              <span class="text-[10px] font-bold font-mono text-sky-700 dark:text-sky-300 shrink-0">${i + 1}.</span>
              ${item.route && item.route.toUpperCase() !== 'PRESCRIÇÃO' && item.route.toUpperCase() !== 'PRESCRICAO' ? `<span class="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-500 shrink-0">${escapeHtml(item.route)}</span>` : ''}
              <span class="text-xs font-bold text-slate-800 dark:text-slate-100 truncate flex-1 min-w-0">${escapeHtml(item.name)}</span>
              <input
                type="text"
                value="${escapeHtml(item.qty || '')}"
                oninput="updateRxItemQty(${i}, this.value)"
                placeholder="Qtd (ex: 1 cx, 30 cp)"
                aria-label="Quantidade de ${escapeHtml(item.name)}"
                class="w-32 sm:w-36 shrink-0 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-[11px] font-mono text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition"
              />
            </div>
            <div class="mt-1.5 pt-1.5 border-t border-slate-100 dark:border-slate-700/70">
              <textarea
                rows="2"
                oninput="updateRxItemPosology(${i}, this.value)"
                placeholder="Posologia / orientações de uso..."
                aria-label="Posologia de ${escapeHtml(item.name)}"
                class="w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-[11px] font-mono text-sky-800 dark:text-sky-200 placeholder:text-slate-400 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition resize-y"
              >${escapeHtml(item.posology || '')}</textarea>
            </div>
          </div>
          <button type="button" onclick="removeRxItem(${i})" class="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition cursor-pointer shrink-0" aria-label="Remover item">
            <i class="ph-bold ph-trash text-sm"></i>
          </button>
        </div>
      `).join('');
    }

    function updateRxItemQty(index, value) {
      if (!appState.rxItems[index]) return;
      appState.rxItems[index].qty = value.trim();
      saveState();
      updateAllPreviews();
    }

    function updateRxItemPosology(index, value) {
      if (!appState.rxItems[index]) return;
      appState.rxItems[index].posology = value;
      saveState();
      updateAllPreviews();
    }

    function updateAllPreviews() {
      const ev = appState.ev;
      const lines = [];
      const header = [ev.id, ev.age, ev.weight ? `${fmtPt(ev.weight, 1)} kg` : '', ev.sex].filter(Boolean).join(' | ');
      if (header) lines.push(`IDENTIFICAÇÃO: ${header}`);
      if (ev.hda.trim()) lines.push(`QP/HDA: ${ev.hda.trim()}`);
      if (ev.ant.trim()) lines.push(`HPP/ALERGIAS/MUC: ${ev.ant.trim()}`);
      const sv = [ev.pa && `PA ${ev.pa}`, ev.fc && `FC ${ev.fc}`, ev.fr && `FR ${ev.fr}`, ev.sat && `SatO2 ${ev.sat}`, ev.tax && `Tax ${ev.tax}`, ev.dxt && `HGT ${ev.dxt}`].filter(Boolean).join(' | ');
      if (sv) lines.push(`SINAIS VITAIS: ${sv}`);
      if (ev.exam.trim()) lines.push(`EXAME FÍSICO:\n${ev.exam.trim()}`);
      if (ev.conduta.trim()) lines.push(`CONDUTA:\n${ev.conduta.trim()}`);
      const evText = lines.join('\n\n');
      $('evPreviewBox').textContent = evText || 'Preencha os campos acima ou selecione uma patologia para gerar a evolução clínica.';
      $('evCharCount').textContent = `${evText.length} caracteres`;

      const rxLines = [];
      if (appState.rxMode === 'alta') {
        rxLines.push(appState.receitaTipo === 'especial' ? 'RECEITUÁRIO DE CONTROLE ESPECIAL (2 VIAS)' : 'RECEITUÁRIO MÉDICO SIMPLES');
        if (ev.id) rxLines.push(`Paciente: ${ev.id}`);
        rxLines.push('');
      }
      appState.rxItems.forEach((item, i) => {
        const cleanRoute = (item.route && item.route.toUpperCase() !== 'PRESCRIÇÃO' && item.route.toUpperCase() !== 'PRESCRICAO') ? `[${item.route}] ` : '';
        const qtyPart = item.qty ? ` — ${item.qty}` : '';
        rxLines.push(`${i + 1}. ${cleanRoute}${item.name}${qtyPart}`);
        if (item.posology) rxLines.push(`   ${item.posology}`);
      });
      $('rxPreviewBox').textContent = rxLines.join('\n') || 'Adicione medicações ou cuidados para gerar a prescrição numerada.';
    }

    function copyTextFromElement(elId, successMsg) {
      const text = $(elId)?.textContent || '';
      if (!text.trim()) { showToast('Nada para copiar.', 'warning'); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(() => fallbackCopy(text, successMsg));
      } else fallbackCopy(text, successMsg);
    }

    function fallbackCopy(text, msg) {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); showToast(msg); } catch (_) { showToast('Falha ao copiar texto.', 'warning'); }
      ta.remove();
    }

    function extractMedicationsFromRxPreview(rawText) {
      const text = String(rawText || '').replace(/\r\n/g, '\n').trim();
      if (!text) return '';

      const lines = text.split('\n');
      const medLines = [];
      let currentBlock = [];
      let inRxSection = false;
      let stoppedByFooter = false;

      const isHeaderOrMeta = (line) => {
        const s = line.trim();
        if (!s) return false;
        if (/^={3,}|^-{3,}|^_{3,}$/.test(s)) return true;
        if (/^(RECEITU[ÁA]RIO|PRESCRI[ÇC][ÃA]O|RECEITA\s+(SIMPLES|DE\s+ALTA|CONTROLE\s+ESPECIAL)|VIA\s+\d+|IDENTIFICA[ÇC][ÃA]O|PACIENTE:|IDADE:|PESO:|SEXO:|DATA:|M[ÉE]DICO:|CRM:|UNIDADE:|LOCAL:|DIAGN[ÓO]STICO:|CID)/i.test(s)) return true;
        return false;
      };

      const isFooterOrOrientation = (line) => {
        const s = line.trim();
        return /^(ORIENTA[ÇC][ÕO]ES(\s+GERAIS)?|RETORNO|ASSINATURA|CARIMBO|DATA\s+E\s+ASSINATURA|ALERTA|OBSERVA[ÇC][ÕO]ES\s+FINAIS|SINAIS\s+DE\s+ALARME)/i.test(s);
      };

      for (const line of lines) {
        const trimmed = line.trim();

        if (isFooterOrOrientation(trimmed)) {
          stoppedByFooter = true;
          break;
        }

        if (/^(MEDICA[ÇC][ÕO]ES|ITENS\s+DA\s+PRESCRI[ÇC][ÃA]O|PRESCRI[ÇC][ÃA]O\s+DE\s+MEDICAMENTOS)/i.test(trimmed)) {
          inRxSection = true;
          continue;
        }

        const isNumberedItem = /^(\d+[\).\-]|[-•*])\s+/.test(trimmed);
        const isContinuation = currentBlock.length > 0 && (line.startsWith('   ') || line.startsWith('\t') || /^(VO|EV|IM|SC|SL|IN|INAL|NEB|TOP|OFT|OTO|VR|IVAG|BIC|DIETA|CUIDADOS)\b/i.test(trimmed));

        if (isNumberedItem) {
          if (currentBlock.length) medLines.push(currentBlock.join('\n'));
          currentBlock = [trimmed];
          inRxSection = true;
        } else if (isContinuation && trimmed !== '') {
          currentBlock.push(trimmed);
        } else if (trimmed === '') {
          if (currentBlock.length) {
            medLines.push(currentBlock.join('\n'));
            currentBlock = [];
          }
        } else if (!isHeaderOrMeta(trimmed) && (inRxSection || medLines.length > 0)) {
          if (currentBlock.length) {
            currentBlock.push(trimmed);
          } else {
            currentBlock = [trimmed];
          }
        }
      }

      if (!stoppedByFooter && currentBlock.length) {
        medLines.push(currentBlock.join('\n'));
      }

      if (medLines.length > 0) {
        return medLines.join('\n\n').trim();
      }

      // Fallback: remove linhas óbvias de cabeçalho/rodapé mantendo o conteúdo da pré-visualização
      return lines
        .filter((l) => !isHeaderOrMeta(l) && !isFooterOrOrientation(l))
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    }

    function printDischargeRx() {
      const previewEl = $('rxPreviewBox');
      const rawPreview = previewEl ? (previewEl.textContent || previewEl.innerText || '').trim() : '';
      let medsOnly = extractMedicationsFromRxPreview(rawPreview);
      if (!medsOnly && Array.isArray(appState?.rxItems) && appState.rxItems.length > 0) {
        medsOnly = appState.rxItems
          .map((item, idx) => `${idx + 1}. ${item.name || item.med || 'Item'} — ${item.posology || item.dose || ''}`.trim())
          .join('\n');
      }
      if (!medsOnly && rawPreview) {
        medsOnly = rawPreview;
      }
      if (!medsOnly) {
        showToast('Nenhuma medicação encontrada na pré-visualização para imprimir.', 'warning');
        return;
      }
      openRxTemplateModal(medsOnly);
    }
    function openConfirmModal() { $('confirmModal').classList.remove('hidden'); $('confirmModal').classList.add('flex'); }
    function closeConfirmModal() { $('confirmModal').classList.add('hidden'); $('confirmModal').classList.remove('flex'); }
    function executeClearAll() {
      appState.ev = { id: '', age: '', weight: '', sex: '', hda: '', ant: '', pa: '', fc: '', fr: '', sat: '', tax: '', dxt: '', exam: '', conduta: '' };
      appState.rxItems = []; appState.activePathologyId = null; appState.activeVariantKey = null;
      syncFormFromState(); renderActivePathologyUI(); renderRxList(); updateAllPreviews(); saveState(); closeConfirmModal();
      showToast('Novo atendimento iniciado!');
    }

    function toggleCalcModal(show) { $('calcModal').classList.toggle('hidden', !show); $('calcModal').classList.toggle('flex', show); }
    function switchCalcTab(tab) {
      ['dva', 'sri', 'peds', 'drip', 'crcl'].forEach(t => {
        $(`panel-calc-${t}`).classList.toggle('hidden', t !== tab);
        $(`tab-calc-${t}`).className = t === tab
          ? 'flex-1 py-2 px-2.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-sm transition cursor-pointer'
          : 'flex-1 py-2 px-2.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer';
      });
    }

    function calcDva() {
      const cfg = DVA_CONFIG[$('dvaDrug').value];
      const w = parseFloat($('dvaWeight').value) || 70;
      const mlH = parseFloat($('dvaMlH').value) || 0;
      const dose = (mlH * cfg.conc) / (cfg.perKg ? w * cfg.factor : cfg.factor);
      $('dvaRefRange').textContent = cfg.ref;
      $('resDvaDose').textContent = `${fmtPt(dose, 2)} ${cfg.unit}`;
      $('resDvaPrep').textContent = `Solução: ${cfg.label}`;
    }

    function insertDvaToRx() {
      const cfg = DVA_CONFIG[$('dvaDrug').value];
      const mlH = $('dvaMlH').value || 10;
      appState.rxItems.push({ route: 'BIC EV', name: cfg.label, posology: `Infundir EV em BIC a ${mlH} mL/h (${$('resDvaDose').textContent}).` });
      renderRxList(); updateAllPreviews(); saveState(); toggleCalcModal(false); showToast('BIC inserida na prescrição!');
    }

    function calcSri() {
      const w = parseFloat($('sriWeight').value) || 70;
      const h = parseFloat($('sriHeight').value) || 170;
      const sex = $('sriSex').value;
      const pbw = Math.max(30, (sex === 'M' ? 50 : 45.5) + 0.91 * (h - 152.4));
      $('sriDrugsGrid').innerHTML = [
        ['Fentanil (2–3 mcg/kg)', `${Math.round(w * 2)}–${Math.round(w * 3)} mcg EV`],
        ['Etomidato (0,3 mg/kg)', `${fmtPt(w * 0.3, 1)} mg EV`],
        ['Cetamina (1,5–2 mg/kg)', `${Math.round(w * 1.5)}–${Math.round(w * 2)} mg EV`],
        ['Succinilcolina (1–1,5 mg/kg)', `${Math.round(w)}–${Math.round(w * 1.5)} mg EV`],
        ['Rocurônio (1,2 mg/kg)', `${Math.round(w * 1.2)} mg EV`]
      ].map(([n, d]) => `<div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex justify-between"><strong>${n}</strong><span class="font-mono text-teal-700 dark:text-teal-300">${d}</span></div>`).join('');
      $('resVmParams').textContent = `Peso predito: ${fmtPt(pbw, 1)} kg | VC (6 mL/kg): ${Math.round(pbw * 6)} mL | FR: 14–16 irpm | PEEP: 5–8 cmH2O`;
    }

    function insertSriToRx() {
      appState.rxItems.push({ route: 'CUIDADOS', name: 'Kit SRI + VM Protetora', posology: $('resVmParams').textContent });
      renderRxList(); updateAllPreviews(); saveState(); toggleCalcModal(false); showToast('Parâmetros SRI/VM inseridos!');
    }

    function calculateHollidaySegar(w) {
      if (w <= 10) return w * 100;
      if (w <= 20) return 1000 + (w - 10) * 50;
      return 1500 + (w - 20) * 20;
    }

    function calcPeds() {
      const w = parseFloat($('pedsHydraWeight').value) || 15;
      const pct = parseFloat($('pedsHydraPct').value) || 1;
      const kclConc = parseFloat($('pedsKclConc').value) || 2.56;
      const vol = calculateHollidaySegar(w) * pct;
      const rate = vol / 24;
      const nacl20 = (vol / 100) * 1.5;
      const kclMl = ((vol / 100) * 2) / kclConc;
      $('resPedsVol24').textContent = `${Math.round(vol)} mL/24h`;
      $('resPedsRate').textContent = `${fmtPt(rate, 1)} mL/h (${Math.round(rate)} mcgts/min)`;
      $('resPedsHydraRxText').textContent = `SG 5% ${Math.round(vol)} mL + NaCl 20% ${fmtPt(nacl20, 1)} mL + KCl ${fmtPt(kclMl, 1)} mL (24h)`;
      $('resPedsBolusInfo').textContent = `Expansão (20 mL/kg): ${Math.round(w * 20)} mL SF 0,9% EV em 20–30 min.`;
    }

    function insertPedsHydraToRx() {
      appState.rxItems.push({ route: 'BIC EV', name: `Hidratação Venosa Basal (${$('resPedsVol24').textContent})`, posology: `${$('resPedsHydraRxText').textContent} a ${$('resPedsRate').textContent}.` });
      renderRxList(); updateAllPreviews(); saveState(); toggleCalcModal(false); showToast('Hidratação pediátrica inserida!');
    }

    function calcDrip() {
      const vol = parseFloat($('dripVolume').value) || 0;
      const h = parseFloat($('dripHours').value) || 1;
      const rate = vol / h;
      $('resMacro').textContent = `${Math.round(rate / 3)} gts/min`;
      $('resMicro').textContent = `${Math.round(rate)} mcgts/min`;
      $('resBic').textContent = `${fmtPt(rate, 1)} mL/h`;
    }

    function insertDripToRx() {
      const vol = $('dripVolume').value;
      const h = $('dripHours').value;
      appState.rxItems.push({ route: 'EV', name: `Infusão ${vol} mL em ${h}h`, posology: `${$('resMacro').textContent} | ${$('resBic').textContent}` });
      renderRxList(); updateAllPreviews(); saveState(); toggleCalcModal(false); showToast('Gotejamento inserido!');
    }

    function calcCrCl() {
      const age = parseFloat($('crAge').value) || 60;
      const w = parseFloat($('crWeight').value) || 70;
      const cr = parseFloat($('crSerum').value) || 1;
      const sex = $('crSex').value;
      const clcr = (((140 - age) * w) / (72 * cr)) * (sex === 'F' ? 0.85 : 1);
      $('resCrCl').textContent = `${fmtPt(clcr, 1)} mL/min`;
      $('resCrStage').textContent = clcr >= 90 ? 'TFG Normal (≥ 90)' : clcr >= 60 ? 'TFG Levemente Reduzida (60-89)' : clcr >= 30 ? 'TFG Moderadamente Reduzida (30-59)' : 'TFG Gravemente Reduzida (< 30)';
      $('resCrAtbGuide').textContent = clcr < 30 ? 'Ajustar dose/intervalo de: Cefepime, Meropenem, Piperacilina-Tazobactam, Vancomicina e Enoxaparina.' : clcr < 50 ? 'Atenção para ajuste renal em: Cefepime, Meropenem e Levofloxacino.' : 'Sem necessidade habitual de ajuste renal para a maioria dos betalactâmicos.';
    }

    function openSamuModal() { populateSamuFromPatient(); toggleSamuModal(true); }
    function toggleSamuModal(show) { $('samuModal').classList.toggle('hidden', !show); $('samuModal').classList.toggle('flex', show); }
    function switchSamuTab(tab) {
      currentSamuTab = tab;
      const isAvci = tab === 'avci';
      $('samuAvciPanel').classList.toggle('hidden', !isAvci);
      $('samuCardioFastmedicWrap').classList.toggle('hidden', isAvci);
      $('samuCardioExamesWrap').classList.toggle('hidden', isAvci);
      $('tab-samu-cardio').className = isAvci ? 'flex-1 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 transition cursor-pointer' : 'flex-1 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold bg-rose-600 text-white shadow-sm transition cursor-pointer';
      $('tab-samu-avci').className = isAvci ? 'flex-1 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold bg-sky-600 text-white shadow-sm transition cursor-pointer' : 'flex-1 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 transition cursor-pointer';
      updateSamuPreview();
    }
    function populateSamuFromPatient() {
      const ev = appState.ev;
      $('samuNome').value = ev.id; $('samuIdade').value = ev.age; $('samuHda').value = ev.hda;
      $('samuHpp').value = ev.ant; $('samuPa').value = ev.pa; $('samuFc').value = ev.fc;
      $('samuFr').value = ev.fr; $('samuSat').value = ev.sat; $('samuTax').value = ev.tax; $('samuDx').value = ev.dxt;
      updateSamuPreview();
    }
    function updateSamuPreview() {
      const title = currentSamuTab === 'avci' ? '🚨 FICHA SAMU-CE — AVCI (VAGA ZERO)' : '🚨 FICHA SAMU-CE — CARDIOLOGIA';
      const lines = [
        title,
        `Paciente: ${$('samuNome').value || '-'} | Idade: ${$('samuIdade').value || '-'} | DN: ${$('samuDn').value || '-'}`,
        `Mãe: ${$('samuMae').value || '-'}`,
        `Unidade: ${$('samuUnidade').value || '-'} | Profissional: ${$('samuProf').value || '-'}`,
        `SSVV: PA ${$('samuPa').value || '-'} | FC ${$('samuFc').value || '-'} | FR ${$('samuFr').value || '-'} | Sat ${$('samuSat').value || '-'} | Tax ${$('samuTax').value || '-'} | DX ${$('samuDx').value || '-'} | GCS ${$('samuGcs').value || '-'}`,
        `HDA: ${$('samuHda').value || '-'}`,
        `Quadro Atual: ${$('samuQuadroAtual').value || '-'}`,
        `HPP: ${$('samuHpp').value || '-'}`,
        `MUC: ${$('samuMedDom').value || '-'} | Feitas na unidade: ${$('samuMedUnid').value || '-'}`
      ];
      if (currentSamuTab === 'avci') {
        lines.push(`Ictus: ${$('samuAvciIctus').value || '-'} | LAPSS: ${$('samuAvciLapss').value || '-'} | Tempo até UAVC: ${$('samuAvciTempo').value || '-'}`);
        lines.push(`Exclusões (1-4): ${$('samuExcl1').value || '-'} / ${$('samuExcl2').value || '-'} / ${$('samuExcl3').value || '-'} / ${$('samuExcl4').value || '-'}`);
      } else {
        lines.push(`FASTMEDIC: ${$('samuFastmedic').value || '-'} | Início sintomas: ${$('samuCardioHora').value || '-'} | Tempo até Hosp. Coração: ${$('samuCardioTempo').value || '-'}`);
        lines.push(`Exames: ${$('samuExames').value || '-'}`);
      }
      $('samuPreviewBox').textContent = lines.join('\n');
    }

    document.addEventListener('DOMContentLoaded', async () => {
      try { await loadBaseData(); } catch (err) {
        document.body.insertAdjacentHTML('afterbegin', '<div style="padding:16px;background:#fee2e2;color:#7f1d1d;font:14px sans-serif">Não foi possível carregar os dados clínicos (' + err.message + '). Abra o site por um servidor (GitHub Pages ou <code>npx serve</code>), não direto do arquivo.</div>');
        return;
      }
      loadCustomDatabase();
      loadState();
      applyTheme();
      syncFormFromState();
      renderActivePathologyUI();
      renderPediatricModeUI();
      initExamBuilder();
      populateDvaSelect();
      renderMedCategories();
      renderMedLibrary();
      renderRxList();
      updateAllPreviews();
      updateClock();
      setInterval(updateClock, 30000);
      calcDva(); calcSri(); calcPeds(); calcDrip(); calcCrCl();
      document.addEventListener('click', (e) => {
        const wrapper = $('pathologySearchWrapper');
        if (wrapper && !wrapper.contains(e.target)) closePathologyDropdown();
      });
    });
    const RX_TEMPLATE_PREFS_KEY = 'prontim_rx_template_prefs_v1';
    let rxTplPreviewType = 'simples';
    let rxPendingMedsText = '';

    function getRxTemplatePrefs() {
      try {
        const raw = localStorage.getItem(RX_TEMPLATE_PREFS_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return {
          clinic: parsed.clinic || 'Prontim — Atendimento Médico',
          doctor: parsed.doctor || '',
          crm: parsed.crm || '',
          address: parsed.address || '',
          logo: parsed.logo || ''
        };
      } catch (_) {
        return { clinic: 'Prontim — Atendimento Médico', doctor: '', crm: '', address: '', logo: '' };
      }
    }

    function saveRxTemplatePrefs() {
      const prefs = {
        clinic: ($('rxTplClinic')?.value || '').trim(),
        doctor: ($('rxTplDoctor')?.value || '').trim(),
        crm: ($('rxTplCrm')?.value || '').trim(),
        address: ($('rxTplAddress')?.value || '').trim(),
        logo: getRxTemplatePrefs().logo || ''
      };
      try { localStorage.setItem(RX_TEMPLATE_PREFS_KEY, JSON.stringify(prefs)); } catch (_) {}
      showToast('Dados do cabeçalho da receita salvos!', 'success');
    }

    function handleRxLogoUpload(ev) {
      const file = ev?.target?.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const prefs = getRxTemplatePrefs();
        prefs.logo = String(reader.result || '');
        try { localStorage.setItem(RX_TEMPLATE_PREFS_KEY, JSON.stringify(prefs)); } catch (_) {}
        updateRxTplPreview();
        showToast('Logo/carimbo carregado para a receita.', 'info');
      };
      reader.readAsDataURL(file);
    }

    function setRxTplPreviewType(type) {
      rxTplPreviewType = type === 'especial' ? 'especial' : 'simples';
      appState.receitaTipo = rxTplPreviewType;
      const btnN = $('rxTplTabNormal');
      const btnE = $('rxTplTabEspecial');
      if (btnN && btnE) {
        btnN.className = rxTplPreviewType === 'simples'
          ? 'flex-1 py-2 px-3 rounded-lg text-xs font-bold bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-sm cursor-pointer'
          : 'flex-1 py-2 px-3 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 cursor-pointer';
        btnE.className = rxTplPreviewType === 'especial'
          ? 'flex-1 py-2 px-3 rounded-lg text-xs font-bold bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-sm cursor-pointer'
          : 'flex-1 py-2 px-3 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 cursor-pointer';
      }
      updateRxTplPreview();
    }

    function formatRxMedsForPrint(medsText) {
      const raw = String(medsText || '').replace(/\r\n/g, '\n').trim();
      const rxItems = (typeof appState !== 'undefined' && Array.isArray(appState.rxItems)) ? appState.rxItems : [];
      const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const stripBrackets = (str) => String(str || '').replace(/\[[^\]]*\]/g, '').replace(/[ \t]{2,}/g, ' ').trim();

      if (rxItems.length > 0) {
        const lines = raw ? raw.split('\n') : [];
        const headerLines = [];
        let seenFirstItem = false;
        for (const ln of lines) {
          if (/^\d+[\).\-]\s+/.test(ln.trim())) {
            seenFirstItem = true;
            break;
          }
          if (!seenFirstItem) headerLines.push(ln);
        }
        const cleanHeader = stripBrackets(headerLines.join('\n'));
        const headerHtml = cleanHeader
          ? `<div style="margin-bottom:0.4em;white-space:pre-line;line-height:1.2;">${esc(cleanHeader)}</div>`
          : '';

        const itemsHtml = rxItems.map((item, idx) => {
          const titleText = stripBrackets(`${idx + 1}. ${item.name || item.med || 'Item'}`);
          const qtyText = stripBrackets(item.qty || '');
          const posologyText = stripBrackets(item.posology || item.dose || '');

          return `
            <div class="rx-print-item">
              <div class="rx-print-item-line">
                <span style="min-width:0;overflow-wrap:anywhere;">${esc(titleText)}</span>
                ${qtyText ? `<span class="rx-print-item-qty">${esc(qtyText)}</span>` : ''}
              </div>
              ${posologyText ? `<div class="rx-print-item-posology">${esc(posologyText)}</div>` : ''}
            </div>
          `;
        }).join('');

        return headerHtml + itemsHtml;
      }

      const formattedLines = raw.split('\n').map((line) => {
        const cleanedLine = stripBrackets(line);
        const m = cleanedLine.match(/^(\d+[\).\-]\s+.+?)\s+[—–-]\s+([^\n]+)$/);
        if (m) {
          return `<div class="rx-print-item"><div class="rx-print-item-line"><span style="min-width:0;overflow-wrap:anywhere;">${esc(m[1])}</span><span class="rx-print-item-qty">${esc(m[2])}</span></div></div>`;
        }
        return `<div class="rx-print-item" style="white-space:pre-wrap;">${esc(cleanedLine)}</div>`;
      });
      return formattedLines.join('');
    }
    function buildRxSheetHtml(opts) {
      const isEsp = opts.type === 'especial';
      const viaLabel = opts.viaLabel || (isEsp ? '1ª VIA - FARMÁCIA' : '');
      const logoSrc = opts.logo || '';
      const docLine = [opts.doctor, opts.crm].filter(Boolean).join(' • ') || 'Médico(a) / CRM';
      const esc = (s) => String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

      const buyerFooterHtml = isEsp ? `
        <div class="rx-buyer-box" style="margin-top:8px;border:1.5px solid #0f766e;background:#fff;border-radius:4px;padding:8px 10px;font-size:7.8pt;display:grid;grid-template-columns:1.15fr 0.85fr;gap:10px 14px;">
          <div>
            <div class="rx-buyer-title" style="font-weight:800;font-size:8pt;text-align:center;border-bottom:1px solid #0f766e;padding-bottom:3px;margin-bottom:5px;color:#0f766e;text-transform:uppercase;">Identificação do Comprador</div>
            <div class="rx-field-line" style="border-bottom:1px dotted #64748b;padding-top:11px;margin-bottom:3px;color:#334155;">Nome completo:</div>
            <div class="rx-field-line" style="border-bottom:1px dotted #64748b;padding-top:11px;margin-bottom:3px;color:#334155;">Identidade / Órgão emissor:</div>
            <div class="rx-field-line" style="border-bottom:1px dotted #64748b;padding-top:11px;margin-bottom:3px;color:#334155;">Endereço completo:</div>
            <div style="display:grid;grid-template-columns:1.2fr 0.8fr;gap:8px;">
              <div class="rx-field-line" style="border-bottom:1px dotted #64748b;padding-top:11px;margin-bottom:0;color:#334155;">Cidade / UF:</div>
              <div class="rx-field-line" style="border-bottom:1px dotted #64748b;padding-top:11px;margin-bottom:0;color:#334155;">Telefone:</div>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <div class="rx-buyer-title" style="font-weight:800;font-size:8pt;text-align:center;border-bottom:1px solid #0f766e;padding-bottom:3px;margin-bottom:5px;color:#0f766e;text-transform:uppercase;">Fornecedor / Farmácia</div>
              <div class="rx-field-line" style="border-bottom:1px dotted #64748b;padding-top:13px;margin-bottom:3px;color:#334155;">Assinatura do farmacêutico:</div>
              <div class="rx-field-line" style="border-bottom:1px dotted #64748b;padding-top:13px;margin-bottom:0;color:#334155;">CRF / Data:</div>
            </div>
          </div>
        </div>` : '';

      const sheetCls = isEsp ? 'rx-especial' : 'rx-normal';
      const bgCol = isEsp ? '#f0fdfa' : '#ffffff';
      const brdCol = isEsp ? '#0f766e' : '#1e293b';
      const gridCols = '1fr';
      const medsMinHeight = isEsp ? '150px' : '210px';
      const badgeTxt = isEsp ? 'RECEITUÁRIO DE CONTROLE ESPECIAL' : 'RECEITUÁRIO MÉDICO';
      const viaBadge = isEsp ? `<span class="rx-via-box" style="font-size:7.5pt;font-weight:700;padding:2px 7px;border-radius:4px;border:1px solid #0f766e;color:#0f766e;background:#fff;">${esc(viaLabel)}</span>` : '';

      return `
        <div class="rx-print-sheet ${sheetCls}" style="background:${bgCol};color:#0f172a;border:2px solid ${brdCol};border-radius:6px;padding:12px 14px;font-family:'Inter',Arial,sans-serif;">
          <div class="rx-header" style="display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1.5px solid #334155;padding-bottom:6px;margin-bottom:8px;">
            <div class="rx-logo-wrap" style="display:flex;align-items:center;gap:8px;">
              ${logoSrc ? `<img src="${esc(logoSrc)}" alt="Logo" class="rx-logo-img" style="width:42px;height:42px;object-fit:contain;border-radius:4px;border:1px solid #cbd5e1;background:#fff;">` : ``}
              <div>
                <div class="rx-title" style="font-size:12pt;font-weight:800;">${esc(opts.clinic || 'Prontim — Receituário Médico')}</div>
                <div class="rx-subtitle" style="font-size:8pt;color:#475569;">${esc(opts.address || 'Endereço / Telefone não informado')}</div>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;align-items:flex-end;gap:3px;">
              <span class="rx-badge" style="font-size:7.5pt;font-weight:700;padding:2px 7px;border-radius:4px;border:1.5px solid #0f172a;background:#fff;">${badgeTxt}</span>
              ${viaBadge}
            </div>
          </div>

          <div class="rx-patient-box" style="border:1px solid #94a3b8;background:#fff;border-radius:4px;padding:6px 8px;font-size:8.5pt;margin-bottom:8px;display:grid;grid-template-columns:1.6fr 0.7fr 0.7fr;gap:4px 10px;">
            <div><strong>Paciente:</strong> ${esc(opts.patient || '___________________________')}</div>
            <div><strong>Idade:</strong> ${esc(opts.age || '____')}</div>
            <div><strong>Peso:</strong> ${esc(opts.weight ? opts.weight + ' kg' : '____')}</div>
          </div>

          <div class="rx-body-grid" style="display:flex;flex-direction:column;flex:1 1 auto;gap:8px;">
            <div class="rx-meds-col" style="border:1px solid #cbd5e1;background:#fff;border-radius:4px;padding:7px 10px;font-family:'JetBrains Mono',monospace;font-size:8.9pt;line-height:1.2;white-space:normal;">${formatRxMedsForPrint(opts.medsText)}</div>
          </div>

          <div class="rx-footer" style="margin-top:8px;border-top:1.5px solid #334155;padding-top:6px;display:flex;justify-content:space-between;align-items:flex-end;gap:12px;font-size:8pt;">
            <div class="rx-sig-box" style="flex:1;text-align:center;">
              <div class="rx-sig-line" style="border-top:1px solid #0f172a;margin:22px 10px 3px;padding-top:2px;font-weight:600;">${esc(docLine)}</div>
              <div style="color:#475569;">Data: ${esc(opts.date || '')}</div>
            </div>
            
          </div>

          ${buyerFooterHtml}
        </div>`;
    }

    function updateRxTplPreview() {
      const frame = $('rxTplPreviewFrame');
      const badge = $('rxTplModeBadge');
      if (!frame) return;
      const prefs = getRxTemplatePrefs();
      const opts = {
        type: rxTplPreviewType,
        clinic: $('rxTplClinic')?.value || prefs.clinic,
        doctor: $('rxTplDoctor')?.value || prefs.doctor,
        crm: $('rxTplCrm')?.value || prefs.crm,
        address: $('rxTplAddress')?.value || prefs.address,
        logo: prefs.logo,
        patient: $('rxTplPatient')?.value || ($('evId')?.value || '').trim(),
        age: ($('evAge')?.value || '').trim(),
        weight: ($('evWeight')?.value || '').trim(),
        date: $('rxTplDate')?.value || new Date().toLocaleDateString('pt-BR'),
        medsText: rxPendingMedsText || '1. Dipirona 500 mg — Tomar 1 cp VO de 6/6h se dor ou febre.'
      };
      if (badge) {
        badge.textContent = rxTplPreviewType === 'especial' ? 'Controle Especial (2 Vias)' : 'Receita Normal';
      }
      frame.innerHTML = rxTplPreviewType === 'especial'
        ? buildRxSheetHtml(Object.assign({}, opts, { viaLabel: '1ª VIA - FARMÁCIA' })) + '<div style="height:10px;"></div>' + buildRxSheetHtml(Object.assign({}, opts, { viaLabel: '2ª VIA - PACIENTE' }))
        : buildRxSheetHtml(opts);
    }

    function openRxTemplateModal(medsText) {
      rxPendingMedsText = medsText;
      const prefs = getRxTemplatePrefs();
      if ($('rxTplClinic')) $('rxTplClinic').value = prefs.clinic || '';
      if ($('rxTplDoctor')) $('rxTplDoctor').value = prefs.doctor || '';
      if ($('rxTplCrm')) $('rxTplCrm').value = prefs.crm || '';
      if ($('rxTplAddress')) $('rxTplAddress').value = prefs.address || '';
      if ($('rxTplPatient')) $('rxTplPatient').value = ($('evId')?.value || '').trim();
      if ($('rxTplDate')) $('rxTplDate').value = new Date().toLocaleDateString('pt-BR');
const initialType = (appState && appState.receitaTipo === 'especial') ? 'especial' : 'simples';
      setRxTplPreviewType(initialType);
      const modal = $('rxTemplateModal');
      if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
      } else {
        executePrintRxFromModal();
      }
    }

    function closeRxTemplateModal() {
      const modal = $('rxTemplateModal');
      if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      }
    }

    function executePrintRxFromModal() {
      const printContainer = $('printRxOnlyContainer');
      if (!printContainer) {
        window.print();
        return;
      }
      const prefs = getRxTemplatePrefs();
      const opts = {
        type: rxTplPreviewType,
        clinic: $('rxTplClinic')?.value || prefs.clinic,
        doctor: $('rxTplDoctor')?.value || prefs.doctor,
        crm: $('rxTplCrm')?.value || prefs.crm,
        address: $('rxTplAddress')?.value || prefs.address,
        logo: prefs.logo,
        patient: $('rxTplPatient')?.value || ($('evId')?.value || '').trim(),
        age: ($('evAge')?.value || '').trim(),
        weight: ($('evWeight')?.value || '').trim(),
        date: $('rxTplDate')?.value || new Date().toLocaleDateString('pt-BR'),
        medsText: rxPendingMedsText
      };
      printContainer.innerHTML = rxTplPreviewType === 'especial'
        ? buildRxSheetHtml(Object.assign({}, opts, { viaLabel: '1ª VIA - FARMÁCIA' })) + buildRxSheetHtml(Object.assign({}, opts, { viaLabel: '2ª VIA - PACIENTE' }))
        : buildRxSheetHtml(opts);

      closeRxTemplateModal();
      document.body.classList.add('printing-rx-only');
      printContainer.setAttribute('aria-hidden', 'false');

      let cleaned = false;
      const cleanup = () => {
        if (cleaned) return;
        cleaned = true;
        document.body.classList.remove('printing-rx-only');
        printContainer.setAttribute('aria-hidden', 'true');
        printContainer.innerHTML = '';
        window.removeEventListener('afterprint', cleanup);
      };
      window.addEventListener('afterprint', cleanup);

      try {
        // Chamada síncrona para preservar o gesto do usuário (user activation)
        window.print();
      } catch (err) {
        console.error('Erro ao chamar window.print():', err);
        showToast('Não foi possível abrir o diálogo de impressão.', 'warning');
        cleanup();
      }
    }


    window.addEventListener('beforeprint', () => {
      const printContainer = $('printRxOnlyContainer');
      if (!printContainer) return;
      if (!printContainer.innerHTML.trim()) {
        const previewEl = $('rxPreviewBox');
        const rawPreview = previewEl ? (previewEl.textContent || previewEl.innerText || '').trim() : '';
        let medsOnly = typeof extractMedicationsFromRxPreview === 'function'
          ? extractMedicationsFromRxPreview(rawPreview)
          : rawPreview;
        if (!medsOnly && Array.isArray(appState?.rxItems) && appState.rxItems.length > 0) {
          medsOnly = appState.rxItems
            .map((item, idx) => `${idx + 1}. ${item.name || item.med || 'Item'} — ${item.posology || item.dose || ''}`.trim())
            .join('\n');
        }
        if (medsOnly && typeof buildRxSheetHtml === 'function') {
          const prefs = typeof getRxTemplatePrefs === 'function' ? getRxTemplatePrefs() : {};
          const type = (appState && appState.receitaTipo === 'especial') ? 'especial' : 'simples';
          const opts = {
            type,
            clinic: prefs.clinic || '',
            doctor: prefs.doctor || '',
            crm: prefs.crm || '',
            address: prefs.address || '',
            logo: prefs.logo || '',
            patient: ($('evId')?.value || '').trim(),
            age: ($('evAge')?.value || '').trim(),
            weight: ($('evWeight')?.value || '').trim(),
            date: new Date().toLocaleDateString('pt-BR'),
            medsText: medsOnly
          };
          printContainer.innerHTML = type === 'especial'
            ? buildRxSheetHtml(Object.assign({}, opts, { viaLabel: '1ª VIA - FARMÁCIA' })) + buildRxSheetHtml(Object.assign({}, opts, { viaLabel: '2ª VIA - PACIENTE' }))
            : buildRxSheetHtml(opts);
        }
      }
      document.body.classList.add('printing-rx-only');
    });
    window.addEventListener('afterprint', () => {
      document.body.classList.remove('printing-rx-only');
    });

