// data_clase.js — Consultas por clase clínica: FERTILIDAD vs GINECOLOGÍA (Marite, 7-dic-2026). Solo 2026 (2025 no se separó).
// Regla de clasificación (en orden): 1) concepto de la cita (Check up Ginecológico, Consulta ginecológica, Obstetricia, Check-up SOP/SOMP, Check up Integral -> Ginecología;
// Fertility Check up Mujeres/Hombres/Parejas, IP's -> Fertilidad); 2) texto/motivo de la cita; 3) HISTORIAL MÉDICO del paciente para "Consulta primera vez" (otras citas de primera vez ya clasificadas,
// citas subsecuentes de ginecología, inicio de tratamiento de fertilidad); 4) por defecto: Consulta primera vez -> Fertilidad. Diferencias contra el total del Sheet (0-5 por mes) se asignan a Check-up SOP (Ginecología).
// Oct-nov: cada fila se ajusta al total del ranking. Dic: real al corte 28-dic (28-dic-2026: Consulta primera vez asignada a Fertilidad por defecto); proyección = real + remanente (base - real) repartido con la mezcla agrupación x clase de oct-nov.
window.CONSULTAS_CLASE = {"anio":2026,"mesProy":12,"real":{"CDMX":{"F":[112,89,125,126,112,148,119,120,132,131,179,103],"G":[15,16,19,19,21,21,22,17,13,14,12,17]},"GDL":{"F":[21,28,53,40,44,55,50,65,54,36,48,29],"G":[12,13,22,15,35,38,37,68,69,72,73,52]},"MTP":{"F":[6,15,14,17,11,7,24,28,42,21,32,11],"G":[2,6,2,3,2,2,3,18,10,4,2,10]}},"rank":{"CDMX":{"Consulta primera vez":{"F":[89,76,107,112,90,108,81,73,83,80,128,60],"G":[0,1,10,9,6,9,4,3,5,1,0,0]},"Fertility Check up Hombres":{"F":[1,0,0,0,0,2,3,3,4,1,6,1],"G":[0,0,0,0,0,0,0,0,0,0,0,0]},"Fertility Check up Parejas":{"F":[3,0,1,1,1,10,8,11,8,10,7,9],"G":[0,0,0,0,0,0,0,0,0,0,0,0]},"Consulta ginecológica":{"F":[0,0,0,0,0,0,0,0,0,0,0,0],"G":[10,12,5,8,3,1,1,0,0,0,0,1]},"Consulta de Primera Vez IP's":{"F":[15,13,11,12,6,9,6,7,4,12,13,8],"G":[0,0,0,0,0,0,0,0,0,0,0,0]},"Fertility Check up Mujeres":{"F":[2,0,6,1,14,19,21,26,33,27,22,25],"G":[0,0,0,0,0,0,0,0,0,0,0,0]},"Check up Ginecologico":{"F":[0,0,0,0,0,0,0,0,0,0,0,0],"G":[3,3,2,2,6,9,16,11,6,7,5,6]},"(Ex) Consulta primera vez":{"F":[2,0,0,0,0,0,0,0,0,0,0,0],"G":[0,0,0,0,0,0,0,0,0,0,0,0]},"Check-up SOP":{"F":[0,0,0,0,0,0,0,0,0,0,0,0],"G":[2,0,2,0,6,2,1,3,1,3,5,3]},"Fertility Check up Virtual":{"F":[0,0,0,0,1,0,0,0,0,0,0,0],"G":[0,0,0,0,0,0,0,0,0,0,0,0]},"Consulta Obstetricia":{"F":[0,0,0,0,0,0,0,0,0,0,0,0],"G":[0,0,0,0,0,0,0,0,1,0,0,1]},"Check up Integral":{"F":[0,0,0,0,0,0,0,0,0,0,0,0],"G":[0,0,0,0,0,0,0,0,0,3,2,6]},"Asesoria catalogos":{"F":[0,0,0,0,0,0,0,0,0,1,3,0],"G":[0,0,0,0,0,0,0,0,0,0,0,0]}},"GDL":{"Consulta primera vez":{"F":[21,28,53,40,37,36,27,29,27,18,27,14],"G":[1,0,0,0,1,3,2,3,1,0,0,0]},"Consulta ginecológica":{"F":[0,0,0,0,0,0,0,0,0,0,0,0],"G":[11,10,16,12,9,3,0,1,2,5,7,1]},"Check up Ginecologico":{"F":[0,0,0,0,0,0,0,0,0,0,0,0],"G":[0,3,6,3,24,32,25,29,27,25,31,29]},"Fertility Check up Mujeres":{"F":[0,0,0,0,4,11,14,21,20,12,11,12],"G":[0,0,0,0,0,0,0,0,0,0,0,0]},"Fertility Check up Parejas":{"F":[0,0,0,0,3,6,4,13,5,5,7,3],"G":[0,0,0,0,0,0,0,0,0,0,0,0]},"Check-up SOP":{"F":[0,0,0,0,0,0,0,0,0,0,0,0],"G":[0,0,0,0,1,0,9,28,21,25,18,6]},"Fertility Check up Hombres":{"F":[0,0,0,0,0,2,5,1,2,1,2,0],"G":[0,0,0,0,0,0,0,0,0,0,0,0]},"Consulta Obstetricia":{"F":[0,0,0,0,0,0,0,0,0,0,0,0],"G":[0,0,0,0,0,0,1,6,3,5,4,3]},"Check up Integral":{"F":[0,0,0,0,0,0,0,1,0,0,0,0],"G":[0,0,0,0,0,0,0,1,15,11,13,12]},"Consulta obstetrica materno fetal":{"F":[0,0,0,0,0,0,0,0,0,0,0,0],"G":[0,0,0,0,0,0,0,0,0,1,0,0]},"Asesoria catalogos":{"F":[0,0,0,0,0,0,0,0,0,0,1,0],"G":[0,0,0,0,0,0,0,0,0,0,0,0]},"Consulta materno fetal":{"F":[0,0,0,0,0,0,0,0,0,0,0,0],"G":[0,0,0,0,0,0,0,0,0,0,0,1]}},"MTP":{"Consulta primera vez":{"F":[6,15,14,17,10,4,22,24,33,19,25,11],"G":[0,0,0,0,0,0,0,3,0,1,0,0]},"Consulta ginecológica":{"F":[0,0,0,0,0,0,0,0,0,0,0,0],"G":[2,6,2,3,1,1,1,2,1,0,0,0]},"Fertility Check up Mujeres":{"F":[0,0,0,0,1,2,2,1,5,1,5,0],"G":[0,0,0,0,0,0,0,0,0,0,0,0]},"Check up Ginecologico":{"F":[0,0,0,0,0,0,0,0,0,0,0,0],"G":[0,0,0,0,1,1,2,13,9,1,2,7]},"Fertility Check up Parejas":{"F":[0,0,0,0,0,1,0,3,4,1,2,0],"G":[0,0,0,0,0,0,0,0,0,0,0,0]},"Check-up SOP":{"F":[0,0,0,0,0,0,0,0,0,0,0,0],"G":[0,0,0,0,0,0,0,0,0,2,0,1]},"Check up Integral":{"F":[0,0,0,0,0,0,0,0,0,0,0,0],"G":[0,0,0,0,0,0,0,0,0,0,0,2]}}},"proy":{"mes":12,"tot":{"CDMX":{"F":113,"G":19},"GDL":{"F":36,"G":56},"MTP":{"F":12,"G":10}},"rank":{"CDMX":{"Check-up SOP":{"F":0,"G":3},"Consulta de Primera Vez IP's":{"F":9,"G":0},"Consulta Obstetricia":{"F":0,"G":1},"Fertility Check up Parejas":{"F":9,"G":0},"Fertility Check up Hombres":{"F":1,"G":0},"Check up Ginecologico":{"F":0,"G":7},"Consulta ginecológica":{"F":0,"G":1},"Fertility Check up Mujeres":{"F":31,"G":0},"Consulta primera vez":{"F":63,"G":0},"Check up Integral":{"F":0,"G":7}},"GDL":{"Consulta materno fetal":{"F":0,"G":1},"Consulta primera vez":{"F":18,"G":0},"Check-up SOP":{"F":0,"G":7},"Fertility Check up Parejas":{"F":4,"G":0},"Fertility Check up Mujeres":{"F":14,"G":0},"Consulta ginecológica":{"F":0,"G":1},"Consulta Obstetricia":{"F":0,"G":3},"Check up Ginecologico":{"F":0,"G":31},"Check up Integral":{"F":0,"G":13}},"MTP":{"Check up Ginecologico":{"F":0,"G":7},"Check-up SOP":{"F":0,"G":1},"Check up Integral":{"F":0,"G":2},"Consulta primera vez":{"F":12,"G":0}}}}};
window.consultasClase = "all"; // "all" | "F" | "G"
window.CLASE_NOMBRE = { F: "Fertilidad", G: "Ginecología" };
(function () {
  const C = window.CONSULTAS_CLASE, SEDES = ["CDMX", "GDL", "MTP"];
  const z12 = () => Array(12).fill(0);
  window.consultasClaseDisponible = function () {
    return typeof ANIO_VIGENTE !== "undefined" && ANIO_VIGENTE === 2026 && typeof currentScope !== "undefined";
  };
  function sedesDe(scope) { return scope === "total" ? SEDES : [scope]; }
  // Real mensual (12) de una clase para el scope ("F" | "G")
  window.claseRealMensual = function (scope, cl) {
    const out = z12();
    for (const s of sedesDe(scope)) { const a = (C.real[s] || {})[cl] || z12(); for (let i = 0; i < 12; i++) out[i] += a[i]; }
    return out;
  };
  // Proyección del mes con proyección activa (incluye el real): {F, G} por scope
  window.claseProyMes = function (scope) {
    let F = 0, G = 0;
    for (const s of sedesDe(scope)) { const p = C.proy.tot[s]; if (p) { F += p.F; G += p.G; } }
    return { F, G };
  };
  // Agenda/remanente esperado (proyección - real) por clase, usando las sedes (cada una con su base vigente)
  window.claseAgendado = function (scope, cl) {
    if (!(typeof consultasProyActiva === "function" && consultasProyActiva() && MES_VIGENTE === C.proy.mes)) return 0;
    let n = 0;
    for (const s of sedesDe(scope)) {
      const p = C.proy.tot[s]; if (!p) continue;
      n += Math.max(0, p[cl] - ((C.real[s] || {})[cl] || z12())[C.proy.mes - 1]);
    }
    return n;
  };
  // Desglose de la proyección del mes por clase: agenda × show rate y citas nuevas esperadas (reparto proporcional al remanente de cada clase). null si no hay proyección activa.
  window.claseProyDetalle = function (scope) {
    if (!(typeof consultasProyActiva === "function" && consultasProyActiva() && MES_VIGENTE === C.proy.mes)) return null;
    const m = C.proy.mes - 1, out = { F: { agenda: 0, nuevas: 0, proy: 0, real: 0 }, G: { agenda: 0, nuevas: 0, proy: 0, real: 0 } };
    for (const s of sedesDe(scope)) {
      const e = CONSULTAS_PROY.sedes[s], p = C.proy.tot[s], r = C.real[s]; if (!e || !p || !r) continue;
      const realS = r.F[m] + r.G[m], R = e.base - realS;
      const agenda = Math.max(0, e.piso - realS), nuevas = Math.max(0, e.base - e.piso);
      for (const cl of ["F", "G"]) {
        const RC = Math.max(0, p[cl] - r[cl][m]);
        out[cl].real += r[cl][m]; out[cl].proy += p[cl];
        if (R > 0) { out[cl].agenda += agenda * RC / R; out[cl].nuevas += nuevas * RC / R; }
      }
    }
    return out;
  };
  // Ranking por agrupación filtrado por clase para el mes vigente. Devuelve filas {nombre, valor, valorLM, vsLM, nomLM, nuevo, vsLY:null, nomLY:null}
  window.claseRanking = function (scope, cl, mes) {
    const proy = typeof consultasProyActiva === "function" && consultasProyActiva() && mes === C.proy.mes;
    const cur = {}, lm = {};
    for (const s of sedesDe(scope)) {
      const det = C.rank[s] || {};
      for (const a of Object.keys(det)) {
        const v = det[a][cl]; if (!v) continue;
        const pv = proy ? (((C.proy.rank[s] || {})[a] || {})[cl] || 0) : v[mes - 1];
        cur[a] = (cur[a] || 0) + pv;
        lm[a] = (lm[a] || 0) + (mes > 1 ? v[mes - 2] : 0);
      }
      if (proy) for (const a of Object.keys(C.proy.rank[s] || {})) { if (!(det[a] && det[a][cl]) && C.proy.rank[s][a][cl]) { cur[a] = (cur[a] || 0) + C.proy.rank[s][a][cl]; } }
    }
    const pct = (x, y) => y ? Math.round((x / y - 1) * 100) : null;
    const rows = Object.keys(cur).filter(a => cur[a] > 0).map(a => {
      const nuevo = !lm[a];
      return { nombre: a, valor: cur[a], valorLM: lm[a] || 0, vsLM: nuevo ? null : pct(cur[a], lm[a]), nomLM: cur[a] - (lm[a] || 0), vsLY: null, nomLY: null, ...(nuevo ? { nuevo: true } : {}) };
    });
    rows.sort((a, b) => b.valor - a.valor);
    return rows;
  };
  // Serie mensual (12) de una agrupación para una clase (para el evolutivo al hacer clic)
  window.claseSerieConcepto = function (scope, cl, nombre) {
    const out = z12(); let hay = false;
    for (const s of sedesDe(scope)) {
      const v = ((C.rank[s] || {})[nombre] || {})[cl]; if (!v) continue; hay = true;
      for (let i = 0; i < 12; i++) out[i] += v[i];
    }
    if (hay && typeof consultasProyActiva === "function" && consultasProyActiva() && MES_VIGENTE === C.proy.mes) {
      let p = 0; for (const s of sedesDe(scope)) p += ((((C.proy.rank[s] || {})[nombre]) || {})[cl]) || 0;
      out[C.proy.mes - 1] = p;
    }
    return hay ? out : null;
  };
})();
