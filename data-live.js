/*
  ============================================================================
  CARGA EN VIVO — Ingresos, Servicios, Atenciones, Pacientes, Consultas y
  HubSpot, todo desde el mismo Google Sheet
  ============================================================================
  Este archivo reemplaza la necesidad de editar a mano casi todo data.js cada
  mes: lee los números directo del Google Sheet "Proyeccion_Venta_Sede_
  Servicio VF" a través de un Google Apps Script publicado como App web
  (endpoint tipo API).

  HubSpot (pipeline "Interesa2") se sube al Sheet una vez al mes vía consulta
  directa a la API de HubSpot (no hay forma segura de llamar a HubSpot desde
  el navegador del visitante sin exponer credenciales) — ver hoja "Hubspot"/
  "HubspotSede"/"HubspotCohortes" del Sheet. Solo Highlights sigue siendo
  100% manual en data.js.

  Todo lo demás (Highlights, y las series de Semana/Día en data_periods.js)
  sigue viniendo de data.js / data_periods.js tal como hasta ahora.

  CÓMO FUNCIONA (ya configurado, no requiere nada de tu parte):
    - El Google Sheet se queda 100% PRIVADO ("Restringido"). No hace falta
      compartirlo ni crear una API key en Google Cloud Console.
    - Un pequeño script (Google Apps Script, proyecto "Fertilidad Dashboard
      API", vinculado al Sheet) se publicó como App web con "Ejecutar como:
      Yo" y "Quién tiene acceso: Cualquiera". Esto expone SOLO la función
      doGet(), que lee el rango Base!A2:H y devuelve el JSON — el resto del
      Sheet nunca queda expuesto.
    - El dashboard llama a esa URL (WEB_APP_URL abajo) igual que antes
      llamaba a la API de Sheets, sin necesidad de login ni de key.

  Si quieres actualizar el propio script de Apps Script en el futuro:
    Google Sheet > Extensiones > Apps Script > editar Código.gs > Guardar >
    Implementar > Administrar las implementaciones > (lápiz) editar >
    Nueva versión > Implementar. La URL (WEB_APP_URL) no cambia al hacerlo.

  Si el fetch falla (sin internet, el script fue eliminado/despublicado,
  etc.), el dashboard usa automáticamente los últimos valores conocidos
  (guardados en data.js) y muestra un aviso discreto arriba.
  ============================================================================
*/

const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbylq_y6NHrbV1Vuk2RFCENPHJ1KKcNwR3E48zY_-A41Rz_QvjR9Wq7jFtn_31GAiX5Yjg/exec";

const SEDE_CODE = {
  "Ciudad de México": "CDMX",
  "Guadalajara": "GDL",
  "Metepec": "MTP",
};
const SERVICIO_LABEL = {
  "Tratamientos de Fertilidad (FIV/ICSI)": "Tratamientos FIV/ICSI",
  "Congelación y Almacenamiento de Gametos": "Congelación de Gametos",
  "Farmacia": "Farmacia",
  "Laboratorio": "Laboratorio",
  "Subrogación": "Subrogación",
  "Donación": "Donación", // 24-nov-2026: línea de servicio propia (antes dentro de Tratamientos FIV/ICSI y Congelación); ver ConceptosHier (Servicio = Donación) y Base
  "Consultas": "Consultas",
  "Procedimientos / Quirúrgicos": "Procedimientos / Quirúrgicos",
  "Imágenes": "Imágenes",
  "Wellness": "Wellness",
  "Otros": "Otros",
  "Sin clasificar": "Sin clasificar",
};
const MESES_12 = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];

// Snapshot del mes al que corresponden los Highlights (y demás campos 100%
// manuales) redactados a mano en data.js — se debe leer AQUÍ, en cuanto carga
// este script y ANTES de que syncMesesHistYActual() empiece a pisar
// window.DATA.mes_actual cada vez que cambia el selector de Mes Vigente. (Fix
// sep-2026: antes buildServicios() en index.html comparaba el mes vigente
// contra window.MES_CORTE_ORIGINAL —el mes con el que el tablero autodetectó
// arrancar según Base—, pero ese valor avanza solo en cuanto Base ya trae
// ALGO de Real del mes siguiente, sin que nadie haya actualizado a mano los
// Highlights de data.js todavía. Resultado: en cuanto Base empezó a traer
// unos días de Real de septiembre, el tablero mostraba los Highlights viejos
// de Agosto como si fueran los del mes vigente — bug reportado por Marite:
// "pongo filtro de septiembre y me sale en mezcla de servicios y highlights
// agosto". window.MES_HIGHLIGHTS_CURADOS es el ancla correcta: solo cambia
// cuando de verdad se edita data.js a mano en el próximo corte de mes.)
window.MES_HIGHLIGHTS_CURADOS = MESES_12.indexOf(window.DATA.mes_actual) + 1;

// Día del mes vigente hasta el que Base!E ("Real") está acumulado (sep-2026:
// Marite pidió una nota bajo "Subrogación — pacientes" aclarando que el mes en
// curso es un acumulado parcial, no un cierre — ver también buildHighlightsAuto
// en index.html, que usa el mismo dato para el highlight de Ingresos). ACTUALIZAR
// A MANO cada vez que se refresca Base!E con un nuevo corte de Cargos y
// Facturas (ej. si el próximo corte de octubre llega hasta el día 12, cambiar
// este valor a 12). Solo aplica al mes vigente EN CURSO (no cerrado) — para
// meses ya cerrados (Real = mes completo) no se muestra ninguna nota de corte,
// ver mesVigenteCerrado().
// ACTUALIZADO 28-sep-2026: corte sube de 21 a 27 (Cargos_y_Facturas_35.xlsx +
// Consultas_16.xlsx, ambos hasta 27-sep-2026). Marite pidió explícitamente
// DEJAR DE CONGELAR Atenciones/Pacientes: a partir de este corte se
// recalculan cada vez con la metodología conservadora normal (curva de
// pacing por máximo histórico, ver SHARE_CURVE_* y proyectarPorTendencia más
// abajo) — el bloque PROY_CONGELADA_SEP2026 que las congelaba queda
// DESACTIVADO (código conservado más abajo, comentado, por si hace falta
// consultar el criterio que se usó del 21 al 27-sep). Pacientes se sigue
// contando como pacientes ÚNICOS del mes (dedup por Historia), igual que
// antes — eso no cambió, solo se quitó el freeze.
// ACTUALIZADO 29-sep-2026: corte sube de 27 a 28 (Cargos_y_Facturas_36.xlsx +
// Consultas_17.xlsx, ambos hasta 28-sep-2026). Solo se mueve el puntero de
// día — la curva de pacing (SHARE_CURVE_*) y los ratios/techos no cambian,
// así que esto NO es un cambio de metodología de proyección, solo el ajuste
// obligatorio para que shareEnDia() lea el punto correcto de la curva con
// el nuevo Real ya acumulado un día más. Ingresos (Base!F, ya floor-fixed en
// el Sheet) no depende de este valor, por lo que su proyección tampoco se
// mueve por este cambio.
// ACTUALIZADO 30-sep-2026: corte sube de 28 a 29 (Cargos_y_Facturas_37.xlsx +
// Consultas_18.xlsx, ambos hasta 29-sep-2026). Mismo comentario que arriba:
// solo se mueve el puntero de día, sin cambio de metodología.
// ACTUALIZADO 1-oct-2026 (cierre de septiembre): corte sube de 29 a 30 —
// septiembre ya es mes CERRADO (Cargos_y_Facturas_38.xlsx + Consultas_19.xlsx,
// ambos a día 30, último día del mes). A partir de aquí este valor deja de
// tener efecto práctico en la proyección de Atenciones/Pacientes de
// septiembre: mesVigenteCerrado(9) ya da true solo con la fecha de calendario
// real (hoy >= 1-oct), así que proyectarPorTendencia() devuelve directo el
// Real (ver "if (cerrado || ...) return actual;" más abajo) sin tocar
// shareEnDia(). Ingresos (Base!F) también quedó con Proyectado = Real para
// los 30 (+1 nueva fila MTP/Wellness) renglones de septiembre en la hoja
// Base, y el ajuste de pipeline comercial (Base!H) se limpió a 0 en todos
// ellos — ya no aplica "pipeline por cerrar" en un mes que ya cerró. Se deja
// el puntero en 30 solo por prolijidad/consistencia histórica del comentario,
// no porque algo dependa de él este corte.
// ACTUALIZADO 5-oct-2026 (corte de OCTUBRE): corte baja de 30 a 4 — arranca
// octubre con Cargos_y_Facturas_40.xlsx + Consultas_20.xlsx (ambos al
// 4-oct-2026, Real MTD de 4 días). Octubre pasa a ser el mes vigente y
// septiembre queda como mes CERRADO: sin proyección (Base!F = Base!E,
// Base!H = 0, Consultas Agendado = 0) y proyectarPorTendencia() devuelve el
// Real. Ver el bloque "RECALIBRACIÓN 5-oct-2026" junto a SHARE_CURVE_* más
// abajo: la ventana de 8 meses cerrados se corre a Feb-Sep (sale enero, entra
// septiembre) y se regeneraron curvas y ratios conservadores.
// 6-oct-2026 (carga en 1 llamada): el Apps Script ahora acepta ?sheets=A,B,... y devuelve
// todas las hojas en una sola ejecución (ver cargarLote()); ?sheet=NOMBRE sigue de respaldo.
// ACTUALIZADO 6-oct-2026 (corte del 5-oct): corte sube de 4 a 5 con
// Cargos_y_Facturas_41.xlsx + Consultas_21.xlsx + Cargos_y_consultas_2025_1.xlsx
// (Real MTD de 5 días; el lunes 5-oct fue un día fuerte, $694K). Se actualizaron
// en el Sheet Base (Real/Proy central), Atenciones, Pacientes, Consultas,
// PorMedico, ConceptosMensual/PorMedico/Hier, SubrogacionPacientes y las 3 hojas
// de HubSpot (Interesa2, 1-5 oct). Las curvas SHARE_CURVE_* y los ratios no
// cambian: solo se mueve el día de corte.
// ACTUALIZADO 12-oct-2026 (PRUEBA vRepro): corte sube de 5 a 11 con cargos y citas del
// 1 al 11 oct leídos directo de vRepro (1-5 oct validados contra los Excel). Real MTD de
// $4.63M; Proyectado central $13.59M (misma metodología, solo cambia el día de corte).
// ACTUALIZADO 13-oct-2026: corte sube de 11 a 12 (cargos y citas del 12-oct de vRepro;
// HubSpot hasta 12-oct). Real MTD $5.97M. CDMX y GDL: misma metodología. Metepec: la
// proyección de Ingresos se fija a mano en $0.30M en Base!F (ajuste manual) y la
// proyección de Atenciones se escala en proporción; CDMX se deja en la proyección del
// corte 11-oct ($11.33M) (ver AJUSTE_ATEN_OCT_2026 abajo).
// ACTUALIZADO 19-oct-2026: corte sube de 12 a 18 (cargos y citas del 6 al 18 oct de vRepro;
// HubSpot hasta 18-oct; el domingo 18-oct no tuvo cargos). Real MTD $8.53M. Metepec vuelve al
// método central (el tope manual de $0.30M quedó por debajo del Real MTD). CDMX se mantiene
// fijo en $11.33M / 2,264 atenciones (ver AJUSTE_ATEN_OCT_2026 abajo).
// ACTUALIZADO 20-oct-2026: corte sube de 18 a 19 (cargos y citas del 19-oct de vRepro;
// HubSpot hasta 19-oct; médicos, consultas y subrogación al 19-oct). Real MTD $9.48M.
// Segunda pasada 20-oct: cargos del 1 al 19 oct RE-LEÍDOS completos de vRepro (8 líneas eliminadas y
// 14 con descuento/cambio de precio retroactivo, -$65K vs el corte anterior); HubSpot y citas sin cambio.
// Proyección de Ingresos fijada a mano por sede en Base!F: CDMX $11.33M (sin cambio),
// GDL $1.70M y MTP $0.50M (total $13.53M); Atenciones/Pacientes de GDL y MTP se escalan en
// proporción (ver AJUSTE_ATEN_OCT_2026 abajo).
// ACTUALIZADO 26-oct-2026: corte sube de 19 a 25 (se pidió 27-oct, pero hoy es 26: el 25-oct es el último día
// completo). Cargos y citas del 1 al 25 oct RE-LEÍDOS completos de vRepro (cambios retroactivos del 1 al 19 oct:
// -$158K netos); HubSpot, médicos, consultas, subrogación y mecanismos al 25-oct. Real MTD $12.47M. Proyección de
// Ingresos por sede con el MÉTODO CENTRAL, sin ajustes manuales (CDMX $13.04M, GDL $1.69M, MTP $0.70M = $15.43M):
// los topes manuales de $11.33M / $1.70M / $0.50M quedaron obsoletos porque el Real de CDMX y MTP ya estaba por
// encima. Atenciones y Pacientes salen del método sin escalar (AJUSTE_ATEN_OCT_2026 = 1.0). Consultas: 279 (264-296).
// ACTUALIZADO 27-oct-2026: corte sube de 25 a 26 (cargos y citas del 26-oct de vRepro; HubSpot, médicos,
// consultas y mecanismos al 26-oct). Cargos del 1 al 25 oct RE-LEÍDOS (5 líneas eliminadas y 24 ajustes de
// monto retroactivos, -$52K netos). Real MTD $13.17M. Proyección de Ingresos: CDMX y GDL con el MÉTODO CENTRAL;
// METEPEC = Real + $50,000 ($626K) porque los médicos se van de vacaciones (el método central daría $679K).
// El remanente de Atenciones/Pacientes de MTP se escala en proporción (AJUSTE_ATEN_OCT_2026.MTP = 0.4896).
// Consultas: 282 (267-300); en MTP se usa solo el piso (médicos de vacaciones) y en CDMX el piso de agenda.
// ACTUALIZADO 2-nov-2026: CIERRE DE OCTUBRE (corte sube de 26 a 31). Cargos y citas del 1 al 31 oct de vRepro
// (los del 1 al 26 oct se RE-LEYERON completos: cambios retroactivos, -$360K netos vs el corte del 26-oct); HubSpot,
// médicos, consultas, subrogación y mecanismos al 31-oct. Real = $16,471,134 (CDMX $13.80M, GDL $2.00M, MTP $0.67M).
// Octubre queda CERRADO: ya no hay proyección (Proyectado = Real en Base!F, sin el supuesto de +$50K de Metepec),
// Atenciones/Pacientes = Real, Consultas sin agenda pendiente (CONSULTAS_PROY queda inactivo porque corte != 26).
// mesVigenteCerrado() ahora también devuelve true cuando el corte llega al último día del mes (CORTE_MES/CORTE_REAL_DIA),
// así el mes sale cerrado aunque el calendario aún no haya cambiado de mes.
// ACTUALIZADO 30-nov-2026: CORTE 29-nov-2026 (noviembre, 22.25 de 23.25 días hábiles equivalentes; solo queda el lun 30-nov). Cargos de vRepro del 1 al 29 nov
// (3,299 líneas, Real MTD $17,318,469: CDMX $14.76M, GDL $2.28M, MTP $0.27M). Misma metodología del 12 al 23-nov: Base!F por sede = Real + días ponderados restantes (1.0) x (a x ritmo del mes + (1-a) x ritmo ago-oct, sin almacenamientos ni subrogación; a = 22.25/(22.25+10))
// + cola de mantenimientos + 50% del promedio ago-oct de subrogación. Ritmo ago-oct calibrado con el corte 23 (CDMX $427K, GDL $108K, MTP $38K por día ponderado). La cola de mantenimientos se reduce de $0.35M a $0.01M: los almacenamientos se cobran sobre todo en los primeros días del mes y del 24 al 29-nov solo entraron $22K en CDMX.
// Proyección $17.98M (CDMX $15.30M, GDL $2.38M, MTP $0.29M; bajo $17.95M sin más subrogación, alto $18.01M; con la cola de $0.35M completa serían $18.32M).
// Atenciones: ATEN_PROY_NOV26_CORTE29. Consultas (real 329: CDMX 180, GDL 117, MTP 32; proy 351), No Show, ranking de consultas, HubSpot (mecanismos, clínicas, leads/citas/conversión) y subrogación (pacientes) también al corte 29-nov. Médicos (PorMedico, ConceptosPorMedico y ConceptosMensual, hojas vivas) también al 29-nov: base del corte 23 + delta de cargos vRepro 24-29 nov (médico = profesional de la línea; líneas de Enfermería/sin profesional = médico principal de la historia; profesionales fuera del roster = Sin médico asignado; en ConceptosMensual el delta va como filas añadidas al final con MesNum 11 que sobreescriben, y en ConceptosPorMedico como filas añadidas con G=11 que suman). La conversión a tratamiento (data_conv.js) sigue al corte 23-nov.
// ACTUALIZADO 24-nov-2026: CORTE 23-nov-2026 (noviembre, 17.63 de 23.25 días hábiles equivalentes). Cargos de vRepro del 1 al 23 nov
// (2,610 líneas, Real MTD $13,502,023: CDMX $11.55M, GDL $1.81M, MTP $0.15M). Misma metodología del 12, 16, 18 y 22-nov: Base!F por sede = Real + días ponderados restantes x (a x ritmo del mes + (1-a) x ritmo ago-oct, sin almacenamientos ni subrogación; a = 17.63/(17.63+10))
// + cola de mantenimientos $0.35M + 50% del promedio ago-oct de subrogación. Proyección $17.36M (bajo $17.20M, alto $17.51M). El bloqueo de agenda de Metepec (16-20 nov) ya terminó: sin días descontados.
// Atenciones: ATEN_PROY_NOV26_CORTE23. Consultas, HubSpot, médicos, subrogación y conversión al 23-nov.
// ACTUALIZADO 23-nov-2026: CORTE 22-nov-2026 (noviembre, 16.63 de 23.25 días hábiles equivalentes). Cargos de vRepro del 1 al 22 nov
// (2,421 líneas, Real MTD $12,677,196: CDMX $10.78M, GDL $1.77M, MTP $0.14M). Misma metodología del 12, 16 y 18-nov: Base!F por sede = Real + días ponderados restantes x (a x ritmo del mes + (1-a) x ritmo ago-oct, sin almacenamientos ni subrogación; a = 16.63/(16.63+10))
// + cola de mantenimientos $0.35M + 50% del promedio ago-oct de subrogación. Proyección $17.10M (bajo $16.93M, alto $17.28M). El bloqueo de agenda de Metepec (16-20 nov) ya terminó: sin días descontados.
// Atenciones: ATEN_PROY_NOV26_CORTE23. Consultas, HubSpot, médicos, subrogación y conversión al 22-nov.
// ACTUALIZADO 19-nov-2026: CORTE 18-nov-2026 (noviembre, 14.01 de 23.25 días hábiles equivalentes). Cargos de vRepro del 1 al 18 nov
// (2,008 líneas, Real MTD $11,518,086: CDMX $9.93M, GDL $1.41M, MTP $0.18M). Misma metodología del 12 y 16-nov: Base!F por sede = Real + días ponderados restantes x (a x ritmo del mes + (1-a) x ritmo ago-oct, sin almacenamientos ni subrogación; a = 14.01/(14.01+10))
// + cola de mantenimientos $0.35M + 50% del promedio ago-oct de subrogación. Proyección $17.35M (bajo $17.10M, alto $17.60M); sin el bloqueo de Metepec 19-20 nov habría sido $17.39M.
// Atenciones: ATEN_PROY_NOV26_CORTE23. Consultas, HubSpot, médicos, subrogación y conversión al 18-nov.
// ACTUALIZADO 17-nov-2026: CORTE 16-nov-2026 (noviembre, 12.01 de 23.25 días hábiles equivalentes). Cargos de vRepro del 1 al 16 nov
// (1,711 líneas, Real MTD $10,364,821: CDMX $8.89M, GDL $1.31M, MTP $0.16M). Misma metodología del 12-nov: Base!F por sede = Real + días ponderados restantes x (a x ritmo del mes + (1-a) x ritmo ago-oct, sin almacenamientos ni subrogación; a = 12.01/(12.01+10))
// + cola de mantenimientos $0.35M + 50% del promedio ago-oct de subrogación. Proyección $17.38M (bajo $17.08M, alto $17.69M); sin el bloqueo de Metepec 17-20 nov habría sido $17.46M. Lun 16-nov = feriado (peso 0.7).
// Atenciones: ATEN_PROY_NOV26_CORTE23. Consultas, HubSpot, médicos, subrogación y conversión al 16-nov.
// ACTUALIZADO 13-nov-2026: CORTE 12-nov-2026 (noviembre, 9.69 de 23.25 días hábiles equivalentes). Cargos de vRepro del 1 al 12 nov
// (1,380 líneas, Real MTD $8,766,740: CDMX $7.54M, GDL $1.08M, MTP $0.15M). Misma metodología del 9-nov: Base!F por sede = Real + días ponderados restantes x (a x ritmo del mes + (1-a) x ritmo ago-oct, sin almacenamientos ni subrogación; a = 9.69/(9.69+10))
// + cola de mantenimientos $0.35M + 50% del promedio ago-oct de subrogación. Proyección $16.76M (bajo $16.40M, alto $17.13M); sin el bloqueo de Metepec 16-20 nov habría sido $16.86M.
// Atenciones: ATEN_PROY_NOV26_CORTE23. Consultas/HubSpot/médicos/conversión: ver el corte indicado en cada bloque.
// ACTUALIZADO 10-nov-2026: CORTE 9-nov-2026 (noviembre, 6.69 de 23.25 días hábiles equivalentes). Cargos de vRepro del 1 al 9 nov
// (983 líneas, Real MTD $6,473,676: CDMX $5.48M, GDL $0.87M, MTP $0.13M). Proyección de ingresos = Base!F por sede (reescrita el 10-nov con el método elegido por backtest abr-oct al corte día 9).
// MÉTODO (corregido el 10-nov): Real + días ponderados restantes x ritmo base + cola de mantenimientos + subrogación restante. Ritmo base = 40% ritmo de los primeros 9 días + 60% ritmo promedio ago-oct
// (shrinkage k=10: peso = días_transcurridos/(días_transcurridos+10)), SIN los almacenamientos/renovaciones de gametos (cobrados al inicio del mes: $0.98M al día 9, ~$1.1M al mes, cola ~$0.35M) y SIN subrogación.
// Antes ($17.95M) se contaban dos veces. Backtest del método base (MAPE del total): mezcla k=5-10 6.3%-7.3%, ritmo ago-oct 9.7%, curva mediana 11.9%, curva conservadora de máximo histórico 14.9% (sesgo -15%); el ajuste por mantenimientos no está backtesteado.
// SUBROGACIÓN (CDMX) aparte: Real $1.54M + 50% del promedio ago-oct por los días restantes (+$0.44M; al 100% serían +$0.88M). Pesos de puente/feriado (CDMX sáb 14 .40, lun 16 .7; GDL sáb 14 .25, lun 16 .1). METEPEC: agenda de la Dra. bloqueada del 16 al 20-nov
// (4.7 días ponderados sin ritmo). Proyección $16.46M (CDMX $13.66M, GDL $2.38M, MTP $0.41M; rango $16.02M-$16.90M). Antes: $17.95M (sin separar mantenimientos) y $15.35M (intermedia con piso conservador).
// Atenciones 3,049 (CDMX 2,292, GDL 592, MTP 165) y Pacientes 1,014 con el mismo criterio (sin líneas de almacenamiento: 163 de las 983 del Real).
// CONSULTAS (primera vez), No Show y ranking de consultas al corte 9-nov (10-nov-2026); HubSpot también al 9-nov.
// ACTUALIZADO 9-nov-2026: CORTE 8-nov-2026 (noviembre, 5.69 de 23.25 días hábiles equivalentes). Cargos de vRepro del 1 al 8 nov
// (845 líneas, Real MTD $4,447,737: CDMX $3.60M, GDL $0.81M, MTP $0.04M; el archivo de Cargos del Drive llega al 31-oct).
// Proyección central de ingresos = Base!F: Real + peso restante (17.56) x ritmo ponderado por recencia ($595K por día hábil equivalente)
// = $14.90M (CDMX $12.33M, GDL $1.95M, MTP $0.62M). Rango $14.09M (mediana mar-oct) a $15.99M (ritmo U3M). Cruce: conservadora por curva
// de avance máxima $14.2M; pacing con curva mediana $17.4M. Atenciones 3,230 / Pacientes 1,079 por curva SHARE_CURVE_* (día 8) y ratio.
// (ver arriba: consultas, No Show y ranking se refrescaron después al corte 9-nov; HubSpot también al 9-nov.)
// ACTUALIZADO 3-nov-2026: NUEVO MES, CORTE 2-nov-2026 (primera proyección de noviembre). Cargos de vRepro del 1 y 2 nov
// (155 líneas, Real MTD $750,800: CDMX $570.2K, GDL $178.9K, MTP $1.7K); citas/consultas, HubSpot (Interesa2), médicos,
// subrogación y mecanismos al 2-nov. Con solo 2 días (peso 1.07 de 23.25 días hábiles equivalentes (el lun 16-nov, feriado, pesa 0.7)) la confianza es BAJA.
// PROYECCIÓN DE INGRESOS (Base!F, columna Proyectado): Real MTD + peso restante (22.18) x ritmo por día hábil equivalente
// PONDERADO POR RECENCIA (decay 0.8/mes, ventana mar-oct) = $13.95M (CDMX $11.55M, GDL $1.82M, MTP $0.58M), repartido a sedes
// con la mezcla ago-oct y a servicios con la mezcla ago-oct de cada sede. Rango: $12.93M (mediana mar-oct, el método anterior)
// a $15.33M (ritmo U3M ago-oct). FERIADOS: pesoDiasMes() ya pondera feriados 2026 (FERIADOS_PESO: 2-feb .9, 16-mar .5, 2-abr .85, 3-abr .6, 1-may .3, 16-sep .1 y lun 16-nov .7, calibrados con los cargos diarios), tanto en el peso restante de noviembre como en los ritmos históricos. Se cambia de mediana a ponderado por recencia porque octubre se proyectó con mediana en
// $13.3M y cerró en $16.47M (-19%): el nivel subió desde agosto y la mediana tarda en reflejarlo.
// Atenciones/Pacientes: curvas SHARE_CURVE_* regeneradas al calendario de noviembre (ventana mar-oct, mediana puntual);
// Atenciones = max(Real, promedio(Real/share al día 2, Real + peso restante x ritmo U3M)); Pacientes = Atenciones x ratio ago-oct.
// Consultas: sin agenda leída para nov 3-30; proyección por RITMO (Real + peso restante x ritmo U3M por día hábil equivalente) = 299.
// Oct queda cerrado (Real) en la columna de octubre del ranking; AJUSTE_ATEN_OCT_2026 solo aplica a octubre.
// 28-dic-2026: CORTE 27-DIC-2026 (diciembre, 27 días de Real: 1 al 27 dic). Ingresos (Sheet Base: Real $13.28M, proyección $13.60M; remanente 28-31 dic = ritmo 22-26 dic x 0.33 (razón 2025 entre 28-31 y 22-27 dic) x 3.5 días ponderados), Atenciones (ATEN_PROY_DIC26_CORTE27), Pacientes, Servicios, Consultas (real 212, agenda 42, proyección 241; CONSULTAS_PROY, ranking y clase en data_clase.js), No Show (19.1%),
// Subrogación (pacientes) y Médicos (PorMedico/ConceptosPorMedico/ConceptosMensual reconstruidos de cargos vRepro 1-27 dic; profesional de la línea, Enfermería/sin profesional = médico principal de la historia, fuera de roster = Sin médico asignado) al 27-dic.
// Medifert (data_medifert.js) también al 27-dic (archivo Dic 2026 al 27; real $7.32M neto, proyección $7.66M, rango 7.54-7.99 con ritmo 22-27 dic x 0.5). IECH (data_iech.js: real $8.80M con la factura Genevity de $0.54M; proyección $9.30M, rango 9.13-9.80) y Clínica Valle (data_cmv.js: real $0.82M, proyección $0.87M, rango 0.86-0.93) también al 27-dic con sus reportes 21-27 dic, mismo método de remanente (ritmo de la última semana x días ponderados restantes x 0.5; nota_metodo). Consultas IECH siguen al corte 21-dic (sin reporte de citas nuevo). HubSpot (leads 1,799, citas 381, mecanismos, clínicas, cohortes: CORTE_HUBSPOT_DIA = 27; citas por entrada a la etapa Cita Médica Agendada) al 27-dic. La conversión a tratamiento (data_conv.js) sigue a su corte anterior.
let CORTE_REAL_DIA = 27;
const CORTE_HUBSPOT_DIA = 27; // HubSpot/mecanismos al corte 27-dic (Interesa2, fecha local del portal)
const CORTE_MES = 12; // mes (1-12) al que corresponde CORTE_REAL_DIA
window.getCorteRealDia = () => CORTE_REAL_DIA;
window.mesVigenteEstaCerrado = () => mesVigenteCerrado(MES_VIGENTE);

// Mes vigente: seleccionable desde la UI (selector Ene-Dic junto a Sede y
// Periodo en index.html). Arranca en 8 (Ago) como valor por default, pero
// loadLiveDataIntoDashboard() lo autodetecta al último mes con datos reales
// apenas carga (ver detectarMesVigente), y cambiar el selector dispara un
// re-render completo con el nuevo mes como "vigente" y el anterior como LM.
let MES_VIGENTE = 12;

// Año vigente — GLOBAL, selector único en la barra de filtros de arriba
// (junto a Sede/Periodo/Mes Vigente en index.html). Afecta TODO el tablero:
// Ingresos, Atenciones, Pacientes, Consultas y el Ranking por agrupación de
// consulta. Cuando ANIO_VIGENTE=2026, cada sección usa 2026 como "actual" y
// 2025 (donde exista) como base de "vs LY"; cuando ANIO_VIGENTE=2025, 2025
// es el "actual" y no hay "vs LY" (no tenemos 2024). HubSpot es la única
// excepción: no tiene fuente 2025, así que con ANIO_VIGENTE=2025 simplemente
// muestra 0 en vez de romperse (ver rebuildAllFromCache/loadLiveDataIntoDashboard).
//
// ARREGLO (sep-2026): antes esta variable solo alimentaba el selector interno
// del panel de Ranking; Ingresos/Atenciones/Pacientes/Consultas ni siquiera
// filtraban por año (ver el fix de buildIngresosMetric más abajo — causó que
// Agosto mostrara datos mezclados 2025/2026). Ahora es el único selector de
// año de todo el tablero.
let ANIO_VIGENTE = 2026;

// Un mes se considera "cerrado" (ya no quedan días por transcurrir que
// proyectar para Atenciones/Pacientes Únicos) si es estrictamente anterior
// al mes calendario real de hoy. Si el usuario selecciona el mes en curso
// (el mismo mes calendario que hoy), se proyecta por tendencia (ver
// diasTranscurridosEnMes/diasEnMes abajo).
function mesVigenteCerrado(mesVigente) {
  const hoy = new Date();
  if (mesVigente < (hoy.getMonth() + 1)) return true;
  // Cierre de mes: si el corte ya cubre todos los días del mes de corte, el mes está cerrado
  if (typeof CORTE_REAL_DIA === "number" && mesVigente === CORTE_MES && CORTE_REAL_DIA >= diasEnMes(mesVigente)) return true;
  return false;
}

// Días calendario que tiene un mes dado (1-12) en el año en curso.
function diasEnMes(mesVigente) {
  const hoy = new Date();
  return new Date(hoy.getFullYear(), mesVigente, 0).getDate();
}

// Días ya transcurridos (con datos reales) del mes vigente, cuando éste es
// el mes calendario actual. Se asume que el corte de datos del Sheet es de
// "ayer" (hoy - 1 día): si hoy es 7-sep, el Real reportado corresponde a
// 1-6 sep, es decir 6 días transcurridos.
//
// ARREGLO (sep-2026): antes se usaba una fórmula fija "Real + Real/30" que
// asumía implícitamente ~29-30 días ya transcurridos (pensada para cuando
// el mes vigente está casi cerrado). Aplicada a un mes recién iniciado
// (ej. día 6 de 30) subestimaba brutalmente la proyección (solo sumaba
// Real/30, un día de más, en vez de extrapolar los ~24 días restantes).
// Ahora se proyecta por tendencia: Proyectado = Real x (díasDelMes /
// díasTranscurridos), igual que se corrigió Ingresos en el Sheet.
function diasTranscurridosEnMes(mesVigente) {
  const hoy = new Date();
  if (mesVigente === hoy.getMonth() + 1) {
    return Math.max(hoy.getDate() - 1, 0);
  }
  // Mes vigente distinto al calendario actual (ej. seleccionado a mano) y
  // no cerrado (futuro): no hay corte de datos conocido, se asume 0 y el
  // llamador cae de vuelta a "actual" sin proyectar.
  return 0;
}

// [1, 2, ..., mesVigente-1] — el histórico de meses previos al vigente.
function rangoHist(mesVigente) {
  const arr = [];
  for (let m = 1; m < mesVigente; m++) arr.push(m);
  return arr;
}

// Promedio de los últimos 3 meses disponibles en hist (U3M). Si hay menos
// de 3 (ej. estamos viendo Febrero como vigente y solo hay 1 mes de
// histórico), promedia los que haya en vez de tronar.
function avgUlt3(hist) {
  const n = hist.length;
  if (!n) return 0;
  const k = Math.min(3, n);
  return hist.slice(n - k).reduce((a, b) => a + b, 0) / k;
}

// Último mes (1-12) con datos reales (Ingresos "total" > 0) dentro de
// conceptosMensual. Se usa como default de MES_VIGENTE apenas carga la
// data en vivo, para no quedar pegado en Agosto para siempre.
function detectarMesVigente(conceptosMensual) {
  const porConcepto = (conceptosMensual && conceptosMensual.total) || {};
  let ultimo = 0;
  for (const concepto of Object.keys(porConcepto)) {
    const ing = porConcepto[concepto].ingresos || [];
    for (let i = 0; i < ing.length; i++) {
      if (ing[i] > 0 && (i + 1) > ultimo) ultimo = i + 1;
    }
  }
  return ultimo || 8;
}

// Último mes (1-12) con datos reales (columna "Real" > 0 en alguna fila)
// dentro de la hoja "Base" (Evolutivo 2026) — la fuente de los KPIs
// principales (Ingresos/Servicios). rows[i] = [Sede, Servicio, MesNum, ...].
// Se usa para no dejar que MES_VIGENTE se adelante a Conceptos cuando esa
// hoja ya trae un mes nuevo pero Base todavía no (ver loadLiveDataIntoDashboard).
function detectarMesVigenteBase(rows, anio) {
  let ultimo = 0;
  for (const r of (rows || [])) {
    const filaAnio = Number(r[8]);
    // Filas sin Año (hojas viejas, antes de que existiera 2025 en Base) se
    // tratan como del año pedido para no romper compatibilidad; si la fila
    // sí trae Año, debe coincidir con el año que se está autodetectando.
    if (r[8] !== "" && r[8] != null && filaAnio !== anio) continue;
    const mesNum = Number(r[2]);
    const real = num(r[4]);
    if (real > 0 && mesNum > ultimo) ultimo = mesNum;
  }
  return ultimo;
}

function num(v) {
  return Number(String(v ?? "").replace(/[^0-9.-]/g, "")) || 0;
}

// Como num(), pero celda vacía -> null (en vez de 0). Se usa para Metas: una
// celda vacía significa "todavía no se captura la meta de ese mes", no "meta
// = $0" — así la línea de meta no cae a cero en la gráfica cuando falta dato.
function numOrNull(v) {
  const s = String(v ?? "").trim();
  return s === "" ? null : num(v);
}

function pctOrNull(proy, base) {
  if (!base) return null;
  return Math.round((proy / base - 1) * 100);
}

/**
 * Descarga la hoja "Base" y arma el mismo shape que data.js espera para
 * DATA.total.ingresos, DATA.sedes.{CDMX,GDL,MTP}.ingresos y DATA.servicios.
 */
async function fetchLiveIngresos() {
  if (!WEB_APP_URL) {
    throw new Error("WEB_APP_URL no configurada");
  }
  // "Base" ya se descargó arriba en loadLiveDataIntoDashboard() (para
  // autodetectar MES_VIGENTE) y quedó en _rawCache — se reusa esa copia en
  // vez de volver a pedirle la misma hoja a Apps Script (ahorra ~2-3s).
  let rows = _rawCache["Base"];
  if (!rows) {
    const res = await fetch(WEB_APP_URL);
    if (!res.ok) throw new Error(`Apps Script HTTP ${res.status}`);
    const json = await res.json();
    rows = json.values || [];
    _rawCache["Base"] = rows;
  }
  return buildIngresosMetric(rows, ANIO_VIGENTE);
}

// Extraída de fetchLiveIngresos para poder recalcular desde _rawCache["Base"]
// cuando cambia el selector de mes o de año, sin volver a pedirle nada al Sheet.
//
// ARREGLO (sep-2026): "Base" ahora trae 2025 Y 2026 en la misma hoja (columna
// Año, col. I) — antes esta función ignoraba esa columna y agrupaba solo por
// (Sede,Servicio,MesNum), así que para cualquier mes que existiera en ambos
// años (Ene-Sep) la fila de un año pisaba silenciosamente a la del otro
// (gana la que venga después en el orden de filas de la hoja). Esto causó
// que Agosto mostrara $11.4M (mezcla, en realidad casi todo 2025) en vez de
// los $16.1M reales de Agosto 2026. Ahora se filtra explícitamente por el
// año pedido (anio, default ANIO_VIGENTE) antes de agregar nada.
function buildIngresosMetric(rows, anio = ANIO_VIGENTE) {
  const meses = rangoHist(MES_VIGENTE); // [1..MES_VIGENTE-1]

  // rows[i] = [Sede, Servicio, MesNum, MesLabel, Real, Proyectado, TasaDiariaU3M, AjustePipelineComercial, Año]
  // por (sede, servicio) -> { [mesNum]: real }, y proyVigente por (sede, servicio)
  const bySedeServicio = {};
  const proyVigente = {};
  // vs LY (sep-2026): Real del MES_VIGENTE pero del año anterior (anio-1),
  // por (sede,servicio) — mismo criterio que buildMonthlyRealMetric: se
  // compara el Proyectado del año pedido contra el Real (ya cerrado) del
  // mismo mes en anio-1; si no hay fila de ese año anterior, queda sin dato
  // (vsLY/nomLY en null más abajo, nunca se inventa).
  const realLYBySedeServicio = {};
  for (const r of rows) {
    const [sede, serv, mesNumRaw, , realRaw, proyRaw, , ajusteRaw, anioRaw] = r;
    if (!sede || !serv) continue;
    const mesNum = Number(mesNumRaw);
    const real = num(realRaw);
    const filaAnio = (anioRaw !== "" && anioRaw != null) ? Number(anioRaw) : anio; // compat filas viejas sin Año
    const key = sede + "||" + serv;
    if (filaAnio === anio) {
      bySedeServicio[key] = bySedeServicio[key] || {};
      bySedeServicio[key][mesNum] = real;
      // Proyectado + AjustePipelineComercial (columna H de "Base"): el mismo
      // mecanismo vivo que ya aplica Evolutivo 2026 (Marite ajusta H a mano y
      // el total se mueve automáticamente aquí también).
      if (mesNum === MES_VIGENTE) proyVigente[key] = num(proyRaw) + num(ajusteRaw);
    } else if (filaAnio === anio - 1 && mesNum === MES_VIGENTE) {
      realLYBySedeServicio[key] = real;
    }
  }

  function seriesFor(sedeNombre, servicio) {
    const key = sedeNombre + "||" + servicio;
    const m = bySedeServicio[key] || {};
    return {
      hist: meses.map(n => m[n] || 0),
      actual: m[MES_VIGENTE] || 0,
      proy: proyVigente[key] || 0,
    };
  }

  const sedeNombres = Object.keys(SEDE_CODE);
  const servicios = Object.keys(SERVICIO_LABEL).filter(s => s !== "Sin clasificar");

  // ---- por sede: ingresos totales + servicios ----
  const sedesOut = {};
  const serviciosOut = { total: [] };
  const companyByServ = {};
  const lyVigRawByCode = {}; // pesos crudos (no millones) de Real LY por sede, para sumar en el total sin arrastrar redondeos
  // (13-nov-2026) Acumuladores en pesos CRUDOS para el total de compañía: antes se sumaban los
  // valores ya redondeados a 0.1M por sede (7.5+1.1+0.1 = $8.7M cuando el real exacto era $8.77M).
  const rawHistTotal = [], rawRealTotal = { v: 0 }, rawProyTotal = { v: 0 };

  for (const sedeNombre of sedeNombres) {
    const code = SEDE_CODE[sedeNombre];
    let hist = meses.map(() => 0), realVigente = 0, proyVig = 0, lyVig = 0, tieneLY = false;
    const servRows = [];
    for (const serv of servicios) {
      const s = seriesFor(sedeNombre, serv);
      s.hist.forEach((v, i) => hist[i] += v);
      realVigente += s.actual; proyVig += s.proy;
      const lyServ = realLYBySedeServicio[sedeNombre + "||" + serv];
      const tieneLYServ = lyServ != null && lyServ > 0;
      if (tieneLYServ) { lyVig += lyServ; tieneLY = true; }
      const lm = s.hist[s.hist.length - 1] || 0;
      const servU3M = avgUlt3(s.hist);
      companyByServ[serv] = companyByServ[serv] || {lm:0,u3m:0,proy:0,ly:0,tieneLY:false};
      companyByServ[serv].lm += lm;
      companyByServ[serv].u3m += servU3M;
      companyByServ[serv].proy += s.proy;
      if (tieneLYServ) { companyByServ[serv].ly += lyServ; companyByServ[serv].tieneLY = true; }
      if (s.proy > 0 || s.actual > 0) {
        servRows.push({
          nombre: SERVICIO_LABEL[serv],
          servKey: serv,
          valor: Math.round((s.proy/1e6)*10)/10,
          vsLM: pctOrNull(s.proy, lm),
          vsU3M: pctOrNull(s.proy, servU3M),
          nomLM: Math.round(((s.proy - lm)/1e6)*100)/100,
          nomU3M: Math.round(((s.proy - servU3M)/1e6)*100)/100,
          vsLY: tieneLYServ ? pctOrNull(s.proy, lyServ) : null,
          nomLY: tieneLYServ ? Math.round(((s.proy - lyServ)/1e6)*100)/100 : null,
          nuevo: lm === 0,
        });
      }
    }
    serviciosOut[code] = servRows.sort((a, b) => b.valor - a.valor).slice(0, 7);

    hist.forEach((v, i) => { rawHistTotal[i] = (rawHistTotal[i] || 0) + v; });
    rawRealTotal.v += realVigente; rawProyTotal.v += proyVig;
    const lm = hist[hist.length - 1] || 0;
    const u3m = avgUlt3(hist);
    sedesOut[code] = {
      ingresos: {
        hist: hist.map(v => Math.round((v/1e6)*10)/10),
        actual: Math.round((realVigente/1e6)*10)/10,
        proy: Math.round((proyVig/1e6)*10)/10,
        vsLM: pctOrNull(proyVig, lm),
        vsU3M: pctOrNull(proyVig, u3m),
        nomLM: Math.round(((proyVig - lm)/1e6)*10)/10,
        nomU3M: Math.round(((proyVig - u3m)/1e6)*10)/10,
        vsLY: tieneLY ? pctOrNull(proyVig, lyVig) : null,
        nomLY: tieneLY ? Math.round(((proyVig - lyVig)/1e6)*10)/10 : null,
      },
    };
    if (tieneLY) lyVigRawByCode[code] = lyVig;
  }

  // ---- compañía (suma 3 sedes) ----
  let lyVigTotalRaw = 0, tieneLYTotal = false;
  for (const code of Object.keys(sedesOut)) {
    if (lyVigRawByCode[code] != null) { lyVigTotalRaw += lyVigRawByCode[code]; tieneLYTotal = true; }
  }
  const histTotal = meses.map((_, i) => (rawHistTotal[i] || 0) / 1e6);   // millones, sin redondear
  const realVigenteTotal = rawRealTotal.v / 1e6;
  const proyVigTotal = rawProyTotal.v / 1e6;
  const lmTotal = histTotal[histTotal.length - 1] || 0;
  const u3mTotal = avgUlt3(histTotal);
  const totalIngresos = {
    hist: histTotal.map(v => Math.round(v*10)/10),
    actual: Math.round(realVigenteTotal*100)/100,
    proy: Math.round(proyVigTotal*100)/100,
    vsLM: pctOrNull(proyVigTotal, lmTotal),
    vsU3M: pctOrNull(proyVigTotal, u3mTotal),
    nomLM: Math.round((proyVigTotal-lmTotal)*10)/10,
    nomU3M: Math.round((proyVigTotal-u3mTotal)*10)/10,
    vsLY: tieneLYTotal ? pctOrNull(proyVigTotal, lyVigTotalRaw/1e6) : null,
    nomLY: tieneLYTotal ? Math.round((proyVigTotal-lyVigTotalRaw/1e6)*10)/10 : null,
    nota: `$${(proyVigTotal-lmTotal).toFixed(1)}M vs LM, $${(proyVigTotal-u3mTotal).toFixed(1)}M vs U3M`,
  };

  for (const serv of Object.keys(companyByServ)) {
    const c = companyByServ[serv];
    if (c.proy > 0 || c.lm > 0) {
      serviciosOut.total.push({
        nombre: SERVICIO_LABEL[serv],
        servKey: serv,
        valor: Math.round((c.proy/1e6)*10)/10,
        vsLM: pctOrNull(c.proy, c.lm),
        vsU3M: pctOrNull(c.proy, c.u3m),
        nomLM: Math.round(((c.proy - c.lm)/1e6)*100)/100,
        nomU3M: Math.round(((c.proy - c.u3m)/1e6)*100)/100,
        vsLY: c.tieneLY ? pctOrNull(c.proy, c.ly) : null,
        nomLY: c.tieneLY ? Math.round(((c.proy - c.ly)/1e6)*100)/100 : null,
        nuevo: c.lm === 0,
      });
    }
  }
  serviciosOut.total = serviciosOut.total.sort((a, b) => b.valor - a.valor).slice(0, 10);

  return { totalIngresos, sedesOut, serviciosOut };
}

/*
  ============================================================================
  CARGA EN VIVO DE ATENCIONES, PACIENTES ÚNICOS, CONSULTAS Y SU RANKING
  ============================================================================
  Mismo mecanismo que Ingresos (arriba), pero leyendo 4 hojas nuevas del
  mismo Google Sheet: "Atenciones", "Pacientes", "Consultas" y
  "ConsultasRanking". Cada hoja trae Sede/MesNum/MesLabel/Real (y Agendado
  para Consultas), un renglón por sede y mes (MesNum 1-8, Ene-Ago).

  Fórmulas de proyección (mismas que ya usaba Revenue Management a mano):
    - Atenciones / Pacientes Únicos: Proyectado = Real + Real/30
      (equivale a sumar un día promedio más — NO se usa agenda para estas
      dos métricas, son de facturación).
    - Consultas: Proyectado = Real + Agendado (usa la agenda real de citas
      para lo que falta del mes).
  ============================================================================
*/

// Cache de las filas crudas de cada hoja ya descargada, para poder
// recalcular todo el tablero cuando cambia el selector de mes (Ene-Dic) sin
// tener que volver a pedirle nada a Google Sheets — ver changeMesVigente().
let _rawCache = {};

// TIMEOUT_SHEET_FETCH_MS: cuánto esperar como máximo la respuesta de Apps
// Script antes de darla por perdida y reintentar. Detectado 9-sep-2026: Apps
// Script a veces se CUELGA (ni responde ni truena, se queda "pending" para
// siempre) cuando el dashboard le pide muchas hojas en paralelo al abrir
// (~15 fetches simultáneos al mismo script — cada uno hace su propio
// SpreadsheetApp.openById(), y Google limita las ejecuciones concurrentes
// por script). Sin timeout, un solo fetch atorado bloqueaba TODO el
// tablero para siempre: la detección de mes vigente (el primer
// Promise.all de loadLiveDataIntoDashboard) nunca se resolvía NI fallaba,
// solo se quedaba esperando — pantalla de "Cargando..." sin fin, sin
// Evolutivo/KPIs/proyección, aunque el resto de los datos ya hubiera
// llegado bien. Con este timeout + 1 reintento, cada fetch SIEMPRE termina
// (bien o mal) en un tiempo acotado, así que el resto del tablero puede
// seguir con sus fallbacks normales (ver Promise.allSettled más abajo) en
// vez de quedarse congelado.
//
// SUBIDO de 12s a 30s (14-sep-2026, reporte de Marite: "Atenciones"/"HubSpot"
// no cargaban en vivo y se quedaban en el último corte guardado). Diagnóstico:
// probando directo contra el Apps Script, "Atenciones" tardó ~28-40s y
// "HubSpot" ~20s en responder con datos correctos (ConceptosMensual ya tiene
// 13,392 filas y hay más hojas que nunca compitiendo por las ejecuciones
// concurrentes que permite Apps Script) — 12s ya no alcanza.
// SUBIDO de nuevo a 45s (28-sep-2026, reporte de Marite: "Evolutivo por
// médico" mostraba "Datos no disponibles"). Diagnóstico: probando en vivo
// contra el mismo Apps Script se confirmó que "PorMedico" y "Base" pueden
// tardar más de 30s o incluso devolver error temporalmente bajo carga (se
// vio "Atenciones/Pacientes/Consultas/Conceptos/Subrogación" caer al
// respaldo estático en la misma sesión de diagnóstico) — es una limitación
// del lado de Apps Script (cuota de ejecuciones concurrentes de Google, no
// un bug de este corte), que empeora con hojas cada vez más grandes
// (PorMedico/ConceptosPorMedico). Con más hojas compitiendo, 30s ya no
// siempre alcanza. Este valor es solo cuánto espera el navegador antes de
// reintentar/rendirse; no cambia ninguna fórmula de datos ni de proyección
// — cuando se agota, cada sección cae a su respaldo estático de data.js
// (que siempre muestra el último corte guardado, nunca datos vacíos).
const TIMEOUT_SHEET_FETCH_MS = 45000;

async function fetchConTimeout(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

// ============================================================================
// CACHÉ LOCAL + REFRESCO EN SEGUNDO PLANO (stale-while-revalidate) — 6-oct-2026
// ============================================================================
// Reporte de Marite: "demora mucho en cargar el link". Diagnóstico (medido el
// 6-oct): los 4 archivos de GitHub Pages cargan en ~20 ms; lo lento son las ~15
// consultas simultáneas al Apps Script. Cada llamada tarda 3-25 s sin importar
// el tamaño (una hoja de 200 bytes como "Hubspot" tardó 22 s mientras
// "ConceptosPorMedico", de ~500 KB, tardó 3 s): es cola/arranque en frío de
// Apps Script, y con timeout de 45 s + 1 reintento el peor caso pasa de 1 min.
//
// Ahora cada hoja que se descarga bien se guarda en localStorage del navegador.
// En la siguiente visita el tablero PINTA AL INSTANTE con esa copia y, en
// paralelo, pide los datos frescos a Apps Script; cuando llegan, si algo cambió,
// se recalcula y se vuelve a dibujar solo (rebuildAllFromCache + renderAll). La
// PRIMERA visita en cada navegador (o con la caché borrada) sigue siendo lenta.
// Para saltarse la caché: agrega ?fresh=1 al link. No cambia ninguna fórmula.
const CACHE_PREFIJO = "fi_sheet_v1:";
const CACHE_MAX_EDAD_MS = 14 * 24 * 3600 * 1000; // más viejo que 14 días = se ignora
const _usarCache = !/[?&]fresh=1/.test((typeof location !== "undefined" && location.search) || "");
let _refrescosPendientes = 0, _huboCambios = false, _refrescosFallidos = 0, _timerRefresco = null;
const _refrescando = {}; // hoja -> true mientras su refresco en segundo plano está en curso (evita pedirla 2 veces)

function cacheLeer(nombre) {
  try {
    const raw = localStorage.getItem(CACHE_PREFIJO + nombre);
    if (!raw) return null;
    const o = JSON.parse(raw);
    if (!o || !Array.isArray(o.rows) || !o.t || Date.now() - o.t > CACHE_MAX_EDAD_MS) return null;
    return o;
  } catch (e) { return null; }
}
function cacheGuardar(nombre, rows) {
  try { localStorage.setItem(CACHE_PREFIJO + nombre, JSON.stringify({ t: Date.now(), rows })); }
  catch (e) { /* cuota llena / modo privado: simplemente no se guarda */ }
}
function _fmtFechaCache(t) {
  try { return new Date(t).toLocaleString("es-MX", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); }
  catch (e) { return ""; }
}
function _bannerCache(tipo, texto) {
  const b = typeof document !== "undefined" && document.getElementById && document.getElementById("live-status-banner");
  if (!b) return;
  b.style.display = "block";
  const col = { ok: ["#ECFDF5", "#065F46"], warn: ["#FFFBEB", "#92400E"], info: ["#EFF6FF", "#1E3A8A"] }[tipo];
  b.style.background = col[0]; b.style.color = col[1];
  b.textContent = texto;
  if (tipo === "ok") setTimeout(() => { b.style.display = "none"; }, 4000);
}
function _finalizarRefresco() {
  clearTimeout(_timerRefresco);
  // Pequeña espera: los refrescos del segundo bloque de hojas arrancan unos ms
  // después de los del primero; así no se "termina" antes de tiempo.
  _timerRefresco = setTimeout(() => {
    if (_refrescosPendientes > 0) return;
    if (_huboCambios) {
      _huboCambios = false;
      try {
        rebuildAllFromCache();
        if (typeof renderAll === "function") renderAll();
      } catch (e) { console.warn("No se pudo redibujar tras el refresco en segundo plano:", e); }
      _bannerCache("ok", "✓ Datos actualizados desde Google Sheets (había cambios desde la última visita).");
    } else if (_refrescosFallidos > 0) {
      _bannerCache("warn", "⚠ No se pudo actualizar desde Google Sheets (" + _refrescosFallidos + " hoja(s)); se muestran los datos guardados" + (window.DATA._cacheFecha ? " del " + window.DATA._cacheFecha : "") + " — recarga en unos minutos.");
    } else {
      _bannerCache("ok", "✓ Datos al día con Google Sheets.");
    }
  }, 2500);
}
function _refrescarEnSegundoPlano(nombre, rowsViejas) {
  if (_refrescando[nombre]) return;
  _refrescando[nombre] = true;
  _refrescosPendientes++;
  clearTimeout(_timerRefresco);
  fetchSheetJsonRed(nombre).then(rows => {
    if (JSON.stringify(rows) !== JSON.stringify(rowsViejas)) _huboCambios = true;
    cacheGuardar(nombre, rows); // fetchSheetJsonRed ya dejó rows frescas en _rawCache
  }).catch(e => {
    _refrescosFallidos++;
    _rawCache[nombre] = rowsViejas; // se queda con la copia guardada
    console.warn("Refresco en segundo plano falló (" + nombre + "):", e);
  }).finally(() => {
    _refrescando[nombre] = false;
    _refrescosPendientes--;
    if (_refrescosPendientes === 0) _finalizarRefresco();
  });
}

// ============================================================================
// CARGA EN 1 LLAMADA (6-oct-2026)
// ============================================================================
// Causa raíz de "no carga": el tablero lanzaba ~15 peticiones simultáneas a
// Apps Script (una por hoja) y Google las encola / rechaza ("No se pudo abrir el
// archivo en este momento"). Se agregó al Apps Script el modo ?sheets=A,B,C que
// devuelve TODAS las hojas en UNA sola ejecución ({sheets:{A:{values},...}}):
// medido el 6-oct, 15 hojas (1.3 MB) en ~7 s desde github.io. El modo anterior
// ?sheet=NOMBRE sigue existiendo y se usa de respaldo si el lote falla.
const HOJAS_LOTE = ["Base", "ConceptosMensual", "Atenciones", "Pacientes", "Consultas",
  "ConsultasRankingLive", "ConsultasRankingLive2025", "Hubspot", "HubspotSedeMensual",
  "HubspotCohortes", "ConceptosHier", "SubrogacionPacientes", "ConceptosPorMedico",
  "PorMedico", "Metas"];
const TIMEOUT_LOTE_MS = 60000;
let _lotePromesa = null;
// Devuelve { hoja: filas } o null si el lote falló (nunca lanza). Se pide UNA vez.
function cargarLote() {
  if (_lotePromesa) return _lotePromesa;
  _lotePromesa = (async () => {
    for (let intento = 1; intento <= 2; intento++) {
      try {
        const res = await fetchConTimeout(`${WEB_APP_URL}?sheets=${HOJAS_LOTE.join(",")}`, TIMEOUT_LOTE_MS);
        if (!res.ok) throw new Error(`Apps Script HTTP ${res.status} (lote)`);
        const json = await res.json();
        if (!json || !json.sheets) throw new Error("Apps Script no devolvió 'sheets' (lote)");
        const out = {};
        for (const n of Object.keys(json.sheets)) {
          const h = json.sheets[n];
          if (h && Array.isArray(h.values)) out[n] = h.values; // hojas con error se piden sueltas
        }
        return out;
      } catch (e) {
        console.warn("Carga en lote falló (intento " + intento + "):", e);
        if (intento < 2) await new Promise(r => setTimeout(r, 1500));
      }
    }
    return null;
  })();
  return _lotePromesa;
}

// Descarga directa de red: primero del lote; si no está, hoja suelta (con timeout + 1 reintento).
async function fetchSheetJsonRed(sheetName, intento = 1) {
  if (intento === 1 && HOJAS_LOTE.indexOf(sheetName) !== -1) {
    const lote = await cargarLote();
    if (lote && lote[sheetName]) {
      _rawCache[sheetName] = lote[sheetName];
      return lote[sheetName];
    }
  }
  try {
    const res = await fetchConTimeout(`${WEB_APP_URL}?sheet=${encodeURIComponent(sheetName)}`, TIMEOUT_SHEET_FETCH_MS);
    if (!res.ok) throw new Error(`Apps Script HTTP ${res.status} (${sheetName})`);
    const json = await res.json();
    if (json.error) throw new Error(`Apps Script error (${sheetName}): ${json.error}`);
    const rows = json.values || [];
    _rawCache[sheetName] = rows;
    return rows;
  } catch (e) {
    // Un solo reintento tras una pausa corta: Apps Script casi siempre
    // responde bien al segundo intento cuando el primero se colgó/falló por
    // la concurrencia de abrir el tablero (ver nota arriba).
    if (intento < 2) {
      await new Promise(r => setTimeout(r, 1500));
      return fetchSheetJsonRed(sheetName, intento + 1);
    }
    throw e;
  }
}

async function fetchSheetJson(sheetName) {
  if (_usarCache) {
    const c = cacheLeer(sheetName);
    if (c) {
      _rawCache[sheetName] = c.rows;
      window.DATA = window.DATA || {};
      window.DATA._desdeCache = true;
      if (!window.DATA._cacheT || c.t < window.DATA._cacheT) {
        window.DATA._cacheT = c.t;
        window.DATA._cacheFecha = _fmtFechaCache(c.t);
      }
      _refrescarEnSegundoPlano(sheetName, c.rows);
      return c.rows;
    }
  }
  const rows = await fetchSheetJsonRed(sheetName);
  cacheGuardar(sheetName, rows);
  return rows;
}

const SEDES = ["CDMX", "GDL", "MTP"];

// Compat: hasta sep-2026 "Atenciones"/"Pacientes"/"Consultas" no tenían
// columna de Año (una sola hoja = 2026 implícito). Ahora que pueden traer
// filas 2025 (columna extra al final, mismo patrón que "Base"), una fila SIN
// Año explícito se asume 2026 (nunca "coincide con lo que se pida"), para
// que el histórico 2025 nunca se filtre por error dentro del cálculo de 2026
// ni viceversa.
function anioDeFila(anioRaw) {
  return (anioRaw === undefined || anioRaw === "" || anioRaw == null) ? 2026 : Number(anioRaw);
}

// Peso de "días hábiles equivalentes" de un mes (o de sus primeros hastaDia
// días): lun-vie = 1, sábado = 0.55, domingo = 0.07. Se usa para comparar meses
// con calendarios distintos (octubre 2026 arranca jueves: sus primeros 4 días
// pesan 2.62 de 25.03). Pesos estimados de los cargos diarios feb-sep 2026.
const FERIADOS_PESO = { // feriados 2026 con su peso (fracción de un día hábil), calibrados con los cargos diarios (día hábil prom. $0.555M)
  "2026-02-02": 0.9, "2026-03-16": 0.5, "2026-04-02": 0.85, "2026-04-03": 0.6, "2026-05-01": 0.3, "2026-09-16": 0.1,
  "2026-12-24": 0.5, // Nochebuena (supuesto: medio día)
  "2026-12-25": 0, // Navidad
  "2026-12-31": 0.5, // fin de año (supuesto: medio día)
  "2026-11-16": 0.7, // lun 16-nov-2026 (Revolución): promedio de los feriados de lunes observados (2-feb y 16-mar)
};
function pesoDiasMes(anio, mes, hastaDia) {
  const dim = new Date(anio, mes, 0).getDate();
  const fin = hastaDia == null ? dim : Math.min(Math.max(hastaDia, 0), dim);
  let p = 0;
  for (let d = 1; d <= fin; d++) {
    const fer = FERIADOS_PESO[anio + "-" + String(mes).padStart(2, "0") + "-" + String(d).padStart(2, "0")];
    if (fer != null) { p += fer; continue; }
    const w = new Date(anio, mes - 1, d).getDay(); // 0 = domingo, 6 = sábado
    p += w === 0 ? 0.07 : (w === 6 ? 0.55 : 1);
  }
  return p;
}

/**
 * Atenciones / Pacientes comparten forma: filas [Sede, MesNum, MesLabel,
 * Real, Año?]. Regresa { CDMX:{hist,actual,proy,vsLM,vsU3M,vsLY,nomLY},
 * GDL:{...}, MTP:{...}, total:{...} } para el año pedido (anio, default
 * ANIO_VIGENTE) — vsLY compara la proyección del año pedido contra el Real
 * del mismo mes en (anio-1); si no hay datos de ese año anterior, vsLY/nomLY
 * quedan en null (ej. viendo 2025, no hay 2024).
 */
function buildMonthlyRealMetric(rows, anio = ANIO_VIGENTE, esAtenciones = false, atencionesRef = null, ingresosProyPesos = null) {
  function bySedeParaAnio(targetAnio) {
    const bySede = {};
    for (const r of rows) {
      const [sede, mesNumRaw, , realRaw, anioRaw] = r;
      if (anioDeFila(anioRaw) !== targetAnio) continue;
      const mesNum = Number(mesNumRaw);
      const real = num(realRaw);
      bySede[sede] = bySede[sede] || {};
      bySede[sede][mesNum] = real;
    }
    return bySede;
  }
  const bySede = bySedeParaAnio(anio);
  const bySedeLY = bySedeParaAnio(anio - 1);
  const meses = rangoHist(MES_VIGENTE);
  const cerrado = mesVigenteCerrado(MES_VIGENTE);
  const diasTot = diasEnMes(MES_VIGENTE);
  const diasTr = diasTranscurridosEnMes(MES_VIGENTE);
  // SHARE_HASTA_CORTE[sede]: qué fracción del Real de un mes CERRADO ya se
  // observa en los primeros CORTE_REAL_DIA días de ese mes, calculado con
  // datos reales de facturación (fuente "Cargos y Facturas", hoja "Cargos",
  // columna AF=Delegación) de jun/jul/ago 2026 — los 3 meses cerrados más
  // recientes al momento de este cálculo (sep-2026). Se suman los primeros
  // 7 días y el mes completo de los 3 meses antes de dividir (ponderado por
  // volumen, no promedio simple de razones) para que la baja volumetría de
  // Metepec no meta ruido:
  //   CDMX: (477+478+509) / (1717+1910+2069) = 0.2570
  //   GDL:  (120+ 76+200) / ( 507+ 428+ 751) = 0.2349
  //   MTP:  ( 43+ 23+ 87) / ( 107+ 223+ 286) = 0.2484
  //   total:(640+577+796) / (2331+2561+3106) = 0.2517
  // Esto reemplaza la extrapolación lineal por fracción de días
  // (proy = actual x díasDelMes/díasTranscurridos), que asume que la
  // actividad se reparte parejo entre los días del mes y por eso no tiene
  // techo: con el Real de los primeros 7 días de sep-2026 ya corregido
  // (847), esa fórmula proyectaba 3,630 atenciones — por encima de
  // CUALQUIER mes histórico real (máximo ago-2026 = 3,109), inconsistente
  // con que Ingresos (que ya usa MTD + tendencia, ver hoja "Ratio
  // Atenciones") proyectara ese mismo mes por DEBAJO de agosto. En vez de
  // un tope artificial, se usa la distribución real observada del mes:
  // proy = actual / SHARE_HASTA_CORTE[sede]. IMPORTANTE: recalcular estos
  // valores cada vez que se mueva CORTE_REAL_DIA, o cuando haya 3+ meses
  // cerrados nuevos que valga la pena incorporar al cálculo.
  // ARREGLO (14-sep-2026): Marite subió Cargos_y_Facturas_27 + Consultas_11
  // con corte real al 12-sep (el 13 fue domingo, sin movimiento) y aclaró
  // el punto que tenía bloqueada la actualización de Atenciones: "las
  // atenciones vienen siempre de cargos, igual que los pacientes" — es
  // decir, Atención = 1 renglón de la hoja "Cargos" (no requiere mapear
  // el "Concepto" de las hojas de Agendamiento a Servicio, que era la
  // ambigüedad pendiente). Verificado: contar renglones de Cargos de los
  // primeros 7 días de sep-2026 da 843, prácticamente igual al "847" ya
  // documentado más abajo como el Real corregido de ese corte.
  // Con esto, Atenciones se recalibra a corte-12 igual que Pacientes:
  //   CDMX: (796+756+837)/(1717+1910+2069) = 0.4194
  //   GDL:  (238+122+279)/( 507+ 428+ 751) = 0.3790
  //   MTP:  ( 69+ 44+131)/( 107+ 223+ 286) = 0.3961
  //   total:(1103+922+1247)/(2331+2561+3106)= 0.4091
  // (conteo de renglones de Cargos jun/jul/ago-2026, ponderado por volumen)
  //
  // ARREGLO (15-sep-2026): Marite reportó Atenciones (3,413 proy.) y Pacientes
  // (1,042 proy.) otra vez "muy altos" y preguntó si Pacientes estaba contando
  // el mes correcto. Diagnóstico con Cargos_y_Facturas (línea a línea, corte
  // real 14-sep): el mes SÍ es el correcto — septiembre, día 1 al 14, tanto
  // para Atenciones (1,757 renglones = exactamente CDMX 1,292 + GDL 383 + MTP
  // 82) como para Pacientes (733 = únicos por Historia, sumados por sede:
  // CDMX 505 + GDL 186 + MTP 42) — no hay bug de mes ni de periodo.
  // El problema real: CORTE_REAL_DIA se subió de 7 a 14 (highlights del
  // 14-sep) pero estos dos SHARE_HASTA_CORTE se quedaron calibrados a
  // corte-12 (arriba). Real ya trae 14 días de actividad pero se estaba
  // dividiendo entre el share de SOLO 12 días — eso infla la proyección
  // (los 2 días de más se extrapolaban como si fueran mucho más de lo que
  // realmente representan). Recalibrado a corte-14 con el mismo método
  // (renglones de Cargos de jun/jul/ago-2026, ponderado por volumen):
  //   CDMX: (2743... ver detalle)/(...) -> más abajo el detalle por sede.
  //   CDMX: dia<=14 2,743 / mes completo 5,696 = 0.4816
  //   GDL:  dia<=14   721 / mes completo 1,686 = 0.4276
  //   MTP:  dia<=14   294 / mes completo   616 = 0.4773
  //   total:dia<=14 3,758 / mes completo 7,998 = 0.4699
  // Con esto Atenciones total baja de 3,413 a ~3,263 (CDMX no cambia: sigue
  // topada por el techo de ticket promedio, ver más abajo; GDL y MTP sí
  // bajan). GDL queda en ~896, por encima de su propio máximo histórico
  // (751 en ago-2026) — a diferencia de CDMX, GDL viene con una tendencia
  // de crecimiento mes a mes consistente (261->311->420->326->416->507->
  // 428->751), así que un valor por encima del máximo no es necesariamente
  // un error, pero queda documentado para que Marite lo confirme (ver nota
  // de SEDES_CON_TECHO_TICKET más abajo sobre si extenderle el mismo techo).
  // ARREGLO (21-sep-2026): corte sube de 14 a 19. Recalibrado con el mismo
  // método (renglones de Cargos_y_Facturas_31, día<=19 de jun/jul/ago-2026
  // vs. mes completo, ponderado por volumen):
  //   CDMX: (1157+1153+1351)/(1717+1910+2069) = 3661/5696 = 0.6427
  //   GDL:  ( 357+ 209+ 442)/( 507+ 428+ 751) = 1008/1686 = 0.5979
  //   MTP:  (  82+  88+ 191)/( 107+ 223+ 286) =  361/616  = 0.5860
  //   total:(1596+1450+1984)/(2331+2561+3106) = 5030/7998 = 0.6289
  // REEMPLAZADO (21-sep-2026, 3ª pasada — Marite pidió explícitamente que la
  // proyección sea "la más conservadora usando la metodología"). Hasta la
  // pasada anterior, share(d) era un PROMEDIO ponderado por volumen+recencia
  // de los 8 meses cerrados — una estimación central, no conservadora (de
  // hecho subió un poco los números vs. la calibración de 3 meses: Ingresos
  // 15.49M->15.94M). Se reemplaza por el MÁXIMO histórico observado día a
  // día entre los 8 meses cerrados (ene-ago 2026):
  //   share_conservador(d) = max_m [ cumulativo_m(d) / total_m ]
  // Lógica: Proyectado = Real_MTD / share(d) — un share MÁS ALTO (más avance
  // ya visto a esta altura del mes, en el mes histórico más "adelantado")
  // implica MENOS falta por venir, y por lo tanto un Proyectado MÁS BAJO. Es
  // el escenario "peor caso dentro de lo ya observado", no una suposición
  // arbitraria — nunca asume un avance más lento que el más rápido que la
  // sede ya haya tenido en algún mes cerrado de 2026. Al ser un máximo
  // puntual por día (no una media), la curva sigue siendo monótona
  // creciente (máximo de funciones monótonas es monótono) y se satura en
  // 1.0 en cuanto el mes histórico más corto ya cerró (por eso varias colas
  // quedan en 1.0 antes del día 31).
  // Fuente: Cargos_y_Facturas_31.xlsx completo (22,214 renglones, ene-sep
  // 2026), un renglón de "Cargos" = 1 atención, columna "Historia" para
  // pacientes únicos. shareEnDia() sigue leyendo el punto de la curva al día
  // exacto de CORTE_REAL_DIA, así que subir el corte sigue sin requerir
  // recalibrar nada a mano.
  //
  // shareEnDia(curva, sede, dia): dia se acota a [1,31] (curva[30]=1.0,
  // el mes ya cerrado). Domingos/días sin corte no rompen nada porque la
  // curva ya es cumulativa observada, no requiere que el día exista.
  function shareEnDia(curva, sede, dia) {
    const arr = curva[sede];
    if (!arr) return 0;
    const idx = Math.min(Math.max(Math.round(dia), 1), 31) - 1;
    return arr[idx];
  }
  // RECALIBRACIÓN 5-oct-2026 (corte de octubre, Cargos_y_Facturas_40.xlsx,
  // 24,330 renglones ene-4oct): misma metodología conservadora (máximo
  // puntual por día entre los 8 meses cerrados más recientes), ahora con la
  // ventana FEB-SEP 2026 (antes ene-ago: sale enero, entra septiembre).
  // Arrays regenerados de los renglones de Cargos (Atenciones = # renglones,
  // Pacientes = primera aparición de cada Historia en el mes, días más allá
  // del largo del mes = 1.0). Ratios en el mismo extremo conservador:
  //   RATIO_PACIENTES_POR_ATENCION = MÍNIMO mensual (feb-sep):
  //     CDMX 0.2168->0.2617 (feb; el mínimo anterior era enero, que sale de la
  //     ventana), GDL 0.3151 (feb, sin cambio), MTP 0.1953 (may, sin cambio),
  //     total 0.2358->0.267 (feb).
  //   RATIO_TICKET_PROMEDIO_ATENCION = MÁXIMO mensual (feb-sep):
  //     CDMX 6007 (ago, sin cambio), GDL 5163->5006 (mar; el máximo anterior
  //     era enero, que sale de la ventana), MTP 3861 (feb, sin cambio),
  //     total 5232 (feb, sin cambio).
  // CORRECCIÓN 5-oct-2026 (2ª pasada, a petición de Marite: "la proyección no
  // debería ser menor a $10M, analiza tendencias ene-sep"): con la curva por
  // DÍA-CALENDARIO el piso de octubre salía en $7.2M, y el problema no era el
  // método sino el calendario. Octubre 2026 arranca jueves: sus primeros 4 días
  // traen solo 2 días hábiles + 1 sábado + 1 domingo (peso 2.62 de 25.0), pero
  // la curva por día-calendario tomaba como "máximo histórico" a jun/jul, cuyos
  // primeros 4 días traían 3-4 días hábiles (share al día 4: 17.6-17.7%) vs. el
  // 11-12% de los meses que arrancaron igual que octubre (may, ago). Backtest
  // leave-one-out ene-sep (corte día 4): la curva por día-calendario
  // sub-proyectaba el cierre en 7 de 8 meses (error medio -17%, hasta -37%);
  // con el calendario ponderado el error medio baja a -12% (rango -26% a +12%).
  // Solución: cada curva se re-mapea al calendario del mes vigente. Eje =
  // fracción acumulada de "días hábiles ponderados" (lun-vie=1, sáb=0.55,
  // dom=0.07); para cada día d de octubre se interpola el share acumulado de
  // cada mes histórico (feb-sep) en la MISMA fracción ponderada y se toma el
  // máximo puntual (misma lógica conservadora). Las curvas de abajo son
  // específicas de OCTUBRE 2026: hay que regenerarlas cada mes (el calendario
  // cambia) — igual que en cada corte.
  // Efecto en octubre (share al día 4, antes -> ahora): Ingresos total 0.18 ->
  // 0.1275 (piso de Ingresos $7.2M -> $10.79M; el cierre central de referencia
  // queda en $12-13.6M), Atenciones CDMX 0.197 -> 0.133, GDL 0.171 -> 0.155,
  // MTP 0.346 -> 0.210; Pacientes CDMX 0.320 -> 0.281, GDL 0.221 -> 0.181,
  // MTP 0.432 -> 0.331. El Ingresos proyectado de octubre se calcula con la
  // curva TOTAL (10.79M) y se reparte por sede con la mezcla U3M (CDMX 82.6%,
  // GDL 13.2%, MTP 4.2%) en la columna Proyectado de "Base" — la suma de curvas
  // por sede (9.40M) acumulaba el máximo de meses distintos en cada sede (en MTP
  // el share al día 4 sale ~0.33: sede chica, pocos cargos y muy escalonados).
  // Con solo 4 días de Real, la confianza de la proyección de octubre sigue
  // siendo BAJA: vuelve a correrse en cada corte semanal.
  // VERSIÓN CENTRAL 5-oct-2026 (3ª pasada, instrucción de Marite: "¿no se puede
  // subir más la proyección?" -> proyección CENTRAL en vez de piso). Cambios:
  //  1) INGRESOS (Base, columna Proyectado): Real MTD + días hábiles
  //     ponderados restantes (22.4 de 25.0; lun-vie=1, sáb=0.55, dom=0.07) x
  //     ritmo MEDIANO feb-sep ($533K por día hábil equivalente) = $13.33M, repartido
  //     a sedes con la mezcla jul-sep (CDMX 82.6%, GDL 13.2%, MTP 4.2%) y a servicios
  //     con la mezcla jul-sep de cada sede. Backtest ene-sep al día 4 (leave-one-out):
  //     error medio ~0%, MAE 9%, rango -18% a +15%. El piso
  //     conservador por pacing máximo era $10.79M; octubre 2025 cerró en $10.37M.
  //  2) Curvas SHARE_CURVE_* abajo: MEDIANA puntual (en vez de máximo) de los 8
  //     meses feb-sep re-mapeados al calendario de octubre. Share al día 4:
  //     Atenciones {'CDMX': 0.123, 'GDL': 0.089, 'MTP': 0.113}, Pacientes {'CDMX': 0.197, 'GDL': 0.117, 'MTP': 0.213}.
  //  3) RATIO_PACIENTES_POR_ATENCION y RATIO_TICKET_PROMEDIO_ATENCION: MEDIANA
  //     mensual feb-sep (antes mínimo / máximo). Pacientes/atención: CDMX 0.2886,
  //     GDL 0.3882, MTP 0.2750, total 0.3014; ticket: CDMX $5268, GDL $4629, MTP $3416,
  //     total $5064. El techo por ticket (SEDES_CON_TECHO_TICKET) se mantiene.
  //  Para volver al piso conservador: curvas con máximo puntual, ratio mínimo
  //  de pacientes y ticket máximo (ver bloque "CORRECCIÓN 5-oct-2026 (2ª pasada)").
  // AJUSTE ATENCIONES / PACIENTES 5-oct-2026 (4ª pasada, Marite: "las atenciones
  // y pacientes los veo bajos"). Diagnóstico: el techo por ticket (Ingresos proy
  // ÷ ticket mediano feb-sep) sub-proyectaba porque el ticket ya NO es estable:
  // GDL bajó de ~$4.7K (feb-jun) a $3.5K/$3.7K/$2.2K en jul/ago/sep y MTP de
  // ~$3.7K a $1.9K en sep (más renglones de bajo valor por paciente), así que
  // dividir entre el ticket mediano ($4,630 GDL) daba 374 atenciones en GDL
  // cuando ago y sep llevaron 751 y 660. Backtest por sede (CDMX/GDL/MTP, meses
  // may-sep, corte día 4, solo con meses previos): el método anterior (min de
  // pacing y techo por ticket mediano) tuvo sesgo -15% (-31% en ago-sep) y MAE
  // 31%; la mezcla 50/50 de pacing mediano y ritmo por día hábil equivalente de
  // los últimos 3 meses tuvo sesgo +2% (-2% en ago-sep) y MAE 20%.
  // Cambios: (1) SEDES_CON_TECHO_TICKET = false en las 3 sedes (el techo queda
  // implementado: ponerlo en true lo reactiva); (2) Atenciones = max(Real,
  // promedio(Real / share mediano al corte, Real + peso restante x ritmo U3M));
  // (3) RATIO_PACIENTES_POR_ATENCION = promedio mensual de jul-sep (el ratio
  // sube: sep CDMX 0.350, GDL 0.453, MTP 0.413 vs medianas 0.289/0.388/0.275).
  // RECALIBRACIÓN 3-nov-2026 (corte 2-nov, NOVIEMBRE 2026): curvas regeneradas al calendario de noviembre (arranca domingo;
  // sus primeros 2 días pesan 1.07 de 23.25; lun 16-nov feriado = 0.7). Misma metodología CENTRAL: eje = fracción acumulada de días hábiles ponderados
  // (lun-vie=1, sáb=0.55, dom=0.07, feriados ponderados), mediana puntual de los 8 meses cerrados MAR-OCT 2026 re-mapeados a ese eje. Atenciones sale
  // de los renglones diarios de Cargos (data_periods); Pacientes (solo respaldo: con Atenciones proyectada se deriva por ratio)
  // se aproxima con los pacientes únicos por día acumulados. Share al día 2: Atenciones CDMX 0.0594, GDL 0.0479, MTP 0.0392.
  // RATIO_PACIENTES_POR_ATENCION = promedio mensual ago-oct (CDMX .3095, GDL .4141, MTP .3613, total .3337).
  // Las curvas son específicas de NOVIEMBRE 2026: hay que regenerarlas cada mes.
  const SHARE_CURVE_ATENCIONES = {
    CDMX: [0.0036,0.0594,0.1062,0.1535,0.1962,0.231,0.2617,0.2656,0.3104,0.3493,0.4008,0.4313,0.4677,0.495,0.4973,0.5286,0.5853,0.6226,0.6694,0.7057,0.7263,0.7288,0.768,0.8067,0.8463,0.8967,0.9259,0.9469,0.9496,1,1],
    GDL:  [0.0028,0.0479,0.0809,0.1284,0.1647,0.2042,0.2334,0.2357,0.2886,0.334,0.3589,0.3991,0.4423,0.459,0.4623,0.4981,0.5573,0.5913,0.6296,0.657,0.6814,0.6846,0.7203,0.7742,0.8208,0.8714,0.919,0.9474,0.951,1,1],
    MTP:  [0.0011,0.0392,0.1126,0.1575,0.191,0.2667,0.2952,0.2979,0.3418,0.3836,0.4385,0.4731,0.5095,0.5383,0.5414,0.5739,0.61,0.6246,0.6873,0.7136,0.7356,0.7381,0.7909,0.8262,0.8652,0.8936,0.9247,0.9467,0.9487,1,1],
  };
  const SHARE_CURVE_PACIENTES = {
    CDMX: [0.004,0.0656,0.1144,0.1674,0.2067,0.239,0.263,0.2661,0.3058,0.346,0.3912,0.4284,0.4663,0.4811,0.4833,0.5118,0.5869,0.6257,0.6671,0.7068,0.7298,0.7325,0.7687,0.808,0.853,0.8961,0.9281,0.9475,0.9499,1,1],
    GDL:  [0.003,0.0553,0.0868,0.1338,0.1684,0.2139,0.2384,0.2414,0.2849,0.319,0.362,0.3942,0.4339,0.4598,0.4641,0.4963,0.5535,0.589,0.6265,0.6554,0.68,0.6837,0.7344,0.7743,0.827,0.8842,0.9287,0.9499,0.9519,1,1],
    MTP:  [0.0015,0.0485,0.1073,0.1372,0.1826,0.2487,0.2746,0.278,0.3254,0.3657,0.407,0.4244,0.4671,0.5001,0.5043,0.5359,0.5805,0.609,0.6621,0.6904,0.7125,0.715,0.7784,0.826,0.8652,0.8825,0.9195,0.9477,0.9495,1,1],
  };
  // RATIO_PACIENTES_POR_ATENCION conservador: en vez del promedio ponderado
  // de los 8 meses cerrados, se usa el MÍNIMO mensual observado (el mes con
  // menos pacientes únicos por cada renglón de Cargos) — un ratio más bajo
  // implica menos Pacientes proyectados para la misma cifra de Atenciones:
  //   CDMX min=0.2168 (ene), GDL min=0.3151 (feb), MTP min=0.1953 (may).
  const RATIO_PACIENTES_POR_ATENCION = { CDMX: 0.3095, GDL: 0.4141, MTP: 0.3613, total: 0.3337 };
  // DICIEMBRE 2026: razón pacientes/atención de los primeros 6 días del mes por sede (292/539, 55/121, 16/41) mezclada con sep–nov (CDMX .2737, GDL .3991, MTP .3938).
  const RATIO_PACIENTES_DIC26 = { CDMX: 0.3176, GDL: 0.4215, MTP: 0.2633, total: 0.3345 };
  // CAMBIO (14-sep-2026, 3ª pasada): Marite señaló que Atenciones (3,630 proy.,
  // +17% vs. agosto) Y Pacientes (heredado de Atenciones, +5% vs. agosto)
  // proyectaban POR ENCIMA de agosto en el mismo momento en que Ingresos
  // proyecta POR DEBAJO de agosto (-16%) — "no tiene sentido... agosto fue
  // mayor venta... y ahora proyectando menos [ingresos] superando atenciones
  // y pacientes de agosto". Diagnóstico con Cargos_y_Facturas_27 (renglón a
  // renglón, filtrando día<=12 de cada mes):
  //   - El problema NO es parejo entre sedes: GDL (734 proy.) y MTP (184
  //     proy.) YA proyectan por debajo de su propio agosto (751 y 286) — no
  //     presentan la inconsistencia que reportó Marite. El +17% total lo
  //     genera casi por completo CDMX: 2,704 proy. vs. 2,069 en agosto
  //     (+31%), con Ingresos CDMX proyectando -6% vs. agosto en ese mismo
  //     corte — ahí sí hay una contradicción real.
  //   - Causa raíz en CDMX: septiembre (día 1-12) trae 1,134 renglones de
  //     Cargos vs. 837 en el mismo corte de agosto (+35%), pero el ticket
  //     promedio CAYÓ de $6,015 a $5,256 (-12.6%) porque el volumen extra es
  //     de renglones de bajo o nulo costo (Perfil seguimiento folicular ~$31,
  //     Ultrasonido incluido $0, Antimulleriana AMH ~$56, más días de
  //     Almacenamiento de gametos) — más monitoreo de ciclos en curso, no más
  //     tratamientos de alto valor. Es decir, el conteo de "atenciones"
  //     (renglones de Cargos) puede subir sin que Ingresos suba igual: miden
  //     cosas distintas (volumen de interacciones vs. valor).
  //   - El share por día-12 (arriba) no distingue este cambio de mix: asume
  //     que la composición de renglones se reparte igual que en jun/jul/ago,
  //     y extrapola linealmente el ritmo de monitoreo del día 1-12 (que tiende
  //     a concentrarse al inicio del ciclo de estimulación) a los 30 días.
  //   - En cambio, el ticket promedio (Ingresos / renglones de Cargos) de mes
  //     completo, calculado sobre los 8 meses cerrados de 2026, es MUY
  //     estable: CDMX CV 6.1%, GDL CV 13.5%, MTP CV 18.5%, total CV 3.9%
  //     (vs. CV 14-38% del share por día-12). Se usa como TECHO de
  //     sanity-check para Atenciones: si el share por día-12 implica un
  //     ticket promedio muy por debajo del histórico, se recorta al máximo
  //     de atenciones que el Ingresos YA proyectado (columna
  //     AjustePipelineComercial de "Base", que Marite ajusta a mano) sostiene
  //     a ese ticket — nunca por debajo de lo ya real (Math.max con actual).
  //   - Ticket promedio (Total Venta / renglón de Cargos, ene-ago 2026):
  //     CDMX $5,330, GDL $4,520, MTP $3,341, total $5,022.
  //   - El techo SOLO se activa en CDMX por ahora: con él, CDMX baja de 2,704
  //     a ~2,195 atenciones (+6% vs. agosto, coherente con el -6% de
  //     Ingresos CDMX) y Pacientes CDMX (que se deriva de Atenciones, ver
  //     RATIO_PACIENTES_POR_ATENCION) baja de ~737 a ~598. GDL y MTP se
  //     dejan con el share por día-12 sin tocar: su Ingresos proyectado cayó
  //     mucho más que su propio ritmo de atenciones/pacientes real de
  //     septiembre (GDL: 278 atenciones reales en 12 días vs. Ingresos
  //     -51% vs. LM), así que aplicarles el mismo techo los dejaría
  //     proyectando POR DEBAJO de su ritmo ya observado — probable señal de
  //     que el AjustePipelineComercial de esas 2 sedes no se ha actualizado
  //     para septiembre, no de que Atenciones esté mal. Queda pendiente que
  //     Marite confirme si el pipeline de GDL/MTP ya refleja el mes antes de
  //     activarles el mismo techo (ver SEDES_CON_TECHO_TICKET abajo).
  //
  // CAMBIO (15-sep-2026): con las shares ya recalibradas a corte-14 (arriba),
  // GDL seguía proyectando 896 atenciones — por ENCIMA de su propio máximo
  // histórico (751 en ago-2026), el único de los 3 impidiendo que el total
  // bajara de 3,000 (CDMX ya topado en 2,195, MTP en 172 sin problema). Marite
  // confirmó extender a GDL el mismo techo por ticket promedio que ya usa
  // CDMX (respuesta explícita al preguntarle si dejarlo así, toparlo a
  // ticket, o toparlo a su máximo histórico). Con Ingresos GDL proyectado en
  // $1.5M / ticket promedio $4,520 = techo de 332 — por DEBAJO del actual real
  // (383) — el Math.max(actual, ...) de proyectarPorTendencia hace que el
  // resultado sea simplemente el actual (383): el techo dice, en efecto, que
  // el ritmo de Ingresos de GDL no sostiene NINGUNA atención adicional el
  // resto del mes. Con esto: Atenciones total baja de 3,263 a ~2,750 y
  // Pacientes de 989 a ~830 (GDL también se floorea en su actual, 186, vía
  // RATIO_PACIENTES_POR_ATENCION). Si el pipeline comercial de GDL se
  // actualiza más adelante y su Ingresos proyectado sube, este techo se
  // relaja solo (sube con ingresosProyPesos.GDL) sin tocar código.
  // ACTUALIZADO 21-sep-2026 (3ª pasada, conservador): mismo criterio que
  // RATIO_PACIENTES_POR_ATENCION arriba — en vez del promedio ponderado, se
  // usa el MÁXIMO mensual observado (el mes con mayor ticket promedio) de
  // los 8 meses cerrados. Un ticket promedio más alto implica un techo más
  // bajo (techo = Ingresos_proy / ticket) — asume que cada atención vale lo
  // más posible dentro de lo ya observado, por lo que hacen falta MENOS
  // atenciones para sostener el mismo Ingresos ya proyectado:
  //   CDMX max=6007 (ago), GDL max=5163 (ene), MTP max=3861 (feb).
  const RATIO_TICKET_PROMEDIO_ATENCION = { CDMX: 5269, GDL: 4630, MTP: 3416, total: 5064 };
  // SIN CAMBIO (21-sep-2026): con el corte-19 y las shares recalibradas
  // arriba, GDL vuelve a topar por debajo de su actual (Math.max lo deja
  // plano en 439, igual que en el arreglo de corte-14/15-sep) — mismo patrón
  // de siempre, no amerita revisar el interruptor. MTP sigue sin techo
  // (Marite no lo ha confirmado); pendiente su revisión si el pipeline de
  // MTP se estabiliza.
  const SEDES_CON_TECHO_TICKET = { CDMX: false, GDL: false, MTP: false };
  const ATENCIONES_MEZCLA_RITMO_U3M = true;
  // proyectarPorTendencia(actual, hist, sede): si el mes está cerrado, no
  // hay días transcurridos, o actual=0, se deja el real tal cual en vez de
  // inventar una proyección. Para Pacientes, si se recibió la proyección ya
  // calculada de Atenciones (atencionesRef), se deriva de ahí por ratio (ver
  // arriba); si no (fallback, ej. Atenciones sin datos ese mes), se usa la
  // curva de pacing de Pacientes. Para Atenciones (esAtenciones=true) se usa
  // la curva de pacing calibrada (shareEnDia, arriba) leída al día exacto de
  // CORTE_REAL_DIA — YA NO hace falta recalibrar un número a mano cada vez
  // que el corte avanza, la curva ya trae el punto correcto para cualquier
  // día — con el techo por ticket promedio (arriba) aplicado solo en las
  // sedes marcadas en SEDES_CON_TECHO_TICKET; si tampoco hay curva para la
  // sede, cae de vuelta a la extrapolación lineal por fracción de días.
  function proyectarPorTendencia(actual, hist, sede) {
    if (cerrado || diasTr <= 0 || actual <= 0) return actual;
    if (!esAtenciones && atencionesRef && atencionesRef[sede] && atencionesRef[sede].proy > 0) {
      const _ratioPac = (anio === 2026 && MES_VIGENTE === 12 && RATIO_PACIENTES_DIC26[sede]) ? RATIO_PACIENTES_DIC26[sede] : RATIO_PACIENTES_POR_ATENCION[sede];
      return Math.max(actual, atencionesRef[sede].proy * _ratioPac);
    }
    // ATENCIONES NOV-2026 (10-nov-2026, corte 9): se fija con el método elegido por backtest abr-oct (mezcla ritmo del mes / ritmo ago-oct, k=10: error medio
    // 7.5% y sin sesgo; la curva de máximo histórico + techo por ticket máximo daba sub-proyección). Metepec ya descuenta el bloqueo de agenda 16-20-nov.
    // Con el ingreso de subrogación aparte, el ticket sin subrogación es ~$5.2K (igual que octubre), así que el techo por ticket máximo ya no aplica este mes.
    // Pacientes = Atenciones x razón pacientes/atención (arriba). Se ignora si cambia el corte o el mes.
    // DICIEMBRE 2026 (28-dic-2026, corte 27-dic; antes corte 21-dic: 1986/451/192): Atenciones proyectadas con la mezcla ritmo del mes / histórico sep–nov (a = Wel/(Wel+10)), sin líneas de almacenamiento,
    // con factor estacional de diciembre (dic-25 vs sep–nov-25). Pacientes = Atenciones x razón (RATIO_PACIENTES_DIC26, abajo). Se ignora si cambia el corte o el mes.
    const ATEN_PROY_DIC26_CORTE27 = { CDMX: 1848, GDL: 524, MTP: 202 };
    if (esAtenciones && anio === 2026 && MES_VIGENTE === 12 && CORTE_REAL_DIA === 27 && ATEN_PROY_DIC26_CORTE27[sede]) {
      return Math.max(actual, ATEN_PROY_DIC26_CORTE27[sede]);
    }
    const ATEN_PROY_NOV26_CORTE29 = { CDMX: 2602, GDL: 672, MTP: 180 };
    if (esAtenciones && anio === 2026 && MES_VIGENTE === 11 && CORTE_REAL_DIA === 29 && ATEN_PROY_NOV26_CORTE29[sede]) {
      return Math.max(actual, ATEN_PROY_NOV26_CORTE29[sede]);
    }
    const ATEN_PROY_NOV26_CORTE23 = { CDMX: 2629, GDL: 687, MTP: 173 };
    if (esAtenciones && anio === 2026 && MES_VIGENTE === 11 && CORTE_REAL_DIA === 23 && ATEN_PROY_NOV26_CORTE23[sede]) {
      return Math.max(actual, ATEN_PROY_NOV26_CORTE23[sede]);
    }
    const CURVA = esAtenciones ? SHARE_CURVE_ATENCIONES : SHARE_CURVE_PACIENTES;
    // BLOQUEO DE AGENDA (10-nov-2026): Metepec tiene la agenda de la Dra. bloqueada del 16 al 20-nov-2026. Esos días no aportan
    // ritmo: se quitan del calendario de la sede (restante y base de la curva de avance) solo para esa sede y mes.
    const BLOQUEO_AGENDA = { MTP: { anio: 2026, mes: 11, dias: [16, 17, 18, 19, 20] } };
    const _b = BLOQUEO_AGENDA[sede];
    let pesoBloq = 0;
    if (_b && _b.anio === anio && _b.mes === MES_VIGENTE) {
      for (const dB of _b.dias) if (dB > CORTE_REAL_DIA) pesoBloq += pesoDiasMes(anio, MES_VIGENTE, dB) - pesoDiasMes(anio, MES_VIGENTE, dB - 1);
    }
    let share = shareEnDia(CURVA, sede, CORTE_REAL_DIA);
    if (pesoBloq > 0) {
      const Wm = pesoDiasMes(anio, MES_VIGENTE), Wc = pesoDiasMes(anio, MES_VIGENTE, CORTE_REAL_DIA);
      const f = Wc / (Wm - pesoBloq); // fracción del mes disponible ya transcurrida
      let prevF = 0, prevS = 0, hallado = false;
      for (let dd = 1; dd <= diasEnMes(MES_VIGENTE); dd++) {
        const fd = pesoDiasMes(anio, MES_VIGENTE, dd) / Wm, sd = shareEnDia(CURVA, sede, dd);
        if (f <= fd) { share = prevS + (sd - prevS) * (f - prevF) / ((fd - prevF) || 1); hallado = true; break; }
        prevF = fd; prevS = sd;
      }
      if (!hallado) share = 1;
    }
    let proyBase = share > 0 ? actual / share : actual * (diasTot / diasTr);
    // MEZCLA PACING + RITMO RECIENTE (5-oct-2026, ver bloque "AJUSTE ATENCIONES"
    // arriba): promedio simple entre (a) Real / share mediano al día de corte y
    // (b) Real + días hábiles equivalentes restantes x ritmo por día hábil
    // equivalente de los últimos 3 meses cerrados (hist). Solo Atenciones.
    if (esAtenciones && ATENCIONES_MEZCLA_RITMO_U3M && hist && hist.length >= 3) {
      const ult = meses.slice(-3);
      const tasas = ult.map((mes, i) => hist[hist.length - 3 + i] / pesoDiasMes(anio, mes));
      const tasa = tasas.reduce((a, b) => a + b, 0) / tasas.length;
      const restante = pesoDiasMes(anio, MES_VIGENTE) - pesoDiasMes(anio, MES_VIGENTE, CORTE_REAL_DIA) - pesoBloq;
      if (tasa > 0 && restante > 0) {
        proyBase = (proyBase + (actual + restante * tasa)) / 2;
      }
    }
    // AJUSTE ESCENARIO INTERMEDIO (10-nov-2026): el ingreso restante de noviembre de CDMX y GDL se proyecta con ritmo intermedio entre central y
    // conservador (Base!F). Para mantener el ticket por atención, las atenciones restantes de esas sedes se escalan por el mismo factor.
    const AJUSTE_REMANENTE_NOV26 = { CDMX: 0.9178, GDL: 0.8515 };
    if (esAtenciones && anio === 2026 && MES_VIGENTE === 11 && AJUSTE_REMANENTE_NOV26[sede]) {
      proyBase = actual + Math.max(0, proyBase - actual) * AJUSTE_REMANENTE_NOV26[sede];
    }
    if (esAtenciones && SEDES_CON_TECHO_TICKET[sede] && ingresosProyPesos && ingresosProyPesos[sede] > 0 && RATIO_TICKET_PROMEDIO_ATENCION[sede] > 0) {
      const techoPorTicket = ingresosProyPesos[sede] / RATIO_TICKET_PROMEDIO_ATENCION[sede];
      return Math.max(actual, Math.min(proyBase, techoPorTicket));
    }
    return esAtenciones ? Math.max(actual, proyBase) : proyBase;
  }
  // CONGELAMIENTO (21-sep-2026, corte 19->21) — DESACTIVADO desde el corte
  // 27-sep-2026 (28-sep-2026, instrucción explícita de Marite: la
  // proyección de Atenciones/Pacientes deja de congelarse y vuelve a
  // recalcularse cada corte con la metodología conservadora normal, ver
  // proyectarPorTendencia arriba). Se deja el bloque comentado como
  // referencia histórica de cómo se manejó el freeze puntual de esa
  // instrucción anterior ("No cambien la proyección"), no se usa más:
  //
  // const PROY_CONGELADA_SEP2026 = {
  //   atenciones: { CDMX: 2057, GDL: 439, MTP: 163 },
  //   pacientes:  { CDMX: 683,  GDL: 215, MTP: 55  },
  // };
  const out = {};
  const lyPorSede = {};
  let histTotal = meses.map(() => 0), actualTotal = 0, lyTotal = 0, tieneLYTotal = false;
  for (const sede of SEDES) {
    const m = bySede[sede] || {};
    const hist = meses.map(n => m[n] || 0);
    const actual = m[MES_VIGENTE] || 0;
    let proy = proyectarPorTendencia(actual, hist, sede);
    // AJUSTE MANUAL (27-oct-2026, corte 26-oct): solo Metepec. Su proyección de Ingresos se fija en
    // Real + $50,000 (= $626K, vs $679K del método central) porque los médicos se van de vacaciones
    // el resto del mes; el remanente proyectado de Atenciones (proy - actual) se escala con el mismo
    // factor = 50,000 / (proyección central de Ingresos MTP - Real MTP) = 0.4896 (Atenciones 218 -> 197,
    // Pacientes 74 -> 67). CDMX y GDL salen del método central sin escalar (factor 1.0).
    const AJUSTE_ATEN_OCT_2026 = { CDMX: 1.0, GDL: 1.0, MTP: 0.4896 };
    if (esAtenciones && AJUSTE_ATEN_OCT_2026[sede] != null && MES_VIGENTE === 10 && ANIO_VIGENTE === 2026 && !cerrado && proy > actual) {
      proy = actual + (proy - actual) * AJUSTE_ATEN_OCT_2026[sede];
    }
    hist.forEach((v,i) => histTotal[i] += v);
    actualTotal += actual;
    const lm = hist[hist.length-1] || 0;
    const ly = (bySedeLY[sede] || {})[MES_VIGENTE];
    const tieneLY = ly != null && ly > 0;
    if (tieneLY) { lyTotal += ly; tieneLYTotal = true; }
    lyPorSede[sede] = tieneLY ? ly : null;
    out[sede] = {
      hist, actual, proy: Math.round(proy),
      vsLM: pctOrNull(proy, lm), vsU3M: pctOrNull(proy, avgUlt3(hist)),
      vsLY: tieneLY ? pctOrNull(proy, ly) : null,
      nomLY: tieneLY ? Math.round(proy - ly) : null,
    };
  }
  // ARREGLO (14-sep-2026, 3ª pasada): el total ya NO se proyecta de forma
  // independiente con su propio share/ratio "total" — eso podía dar un
  // número que no cuadraba exactamente con la suma de las 3 sedes (ruido
  // propio del share "total" calibrado aparte) y, más importante, no
  // heredaba el techo por ticket promedio que ahora se le aplica a CDMX
  // (ver SEDES_CON_TECHO_TICKET arriba): el total seguía saliendo ~3,630
  // aunque CDMX ya bajara a ~2,195. Ahora el total es simplemente la suma
  // de los proy. ya calculados por sede (out[sede].proy, cada uno con su
  // propio método/techo aplicado), así el header y las tarjetas por sede
  // siempre cuadran entre sí.
  const proyTotal = SEDES.reduce((acc, s) => acc + (out[s] ? out[s].proy : 0), 0);
  const lmTotal = histTotal[histTotal.length-1] || 0;
  out.total = {
    hist: histTotal, actual: actualTotal, proy: proyTotal,
    vsLM: pctOrNull(proyTotal, lmTotal), vsU3M: pctOrNull(proyTotal, avgUlt3(histTotal)),
    vsLY: tieneLYTotal ? pctOrNull(proyTotal, lyTotal) : null,
    nomLY: tieneLYTotal ? Math.round(proyTotal - lyTotal) : null,
  };

  // CASTIGO MANUAL A ATENCIONES, sep-2026 — RETIRADO (14-sep-2026).
  // Historial: se había aplicado un tope de 2,990 mientras no se podía
  // validar por qué Atenciones proyectaba arriba de agosto cuando Ingresos
  // proyectaba por debajo (bloqueo: el mapeo Concepto de Agendamiento ->
  // Servicio no estaba resuelto). Ese bloqueo ya se resolvió (Atención = 1
  // renglón de "Cargos", igual que Pacientes) y Marite pidió explícitamente
  // "no quiero tope" — así que este bloque se deja documentado pero inerte.
  // Si se necesita reactivar un tope en el futuro, reponer aquí el mismo
  // patrón (factor = TOPE / out.total.proy aplicado a cada sede y al total).

  return out;
}

/**
 * Consultas: filas [Sede, MesNum, MesLabel, Real, Agendado, Año?].
 * Regresa { CDMX:{hist,real,agendado,vsLM,vsU3M,vsLY,nomLY}, ..., total:{...} }
 * para el año pedido (anio, default ANIO_VIGENTE) — mismo criterio de vsLY
 * que buildMonthlyRealMetric (null si no hay dato del año anterior).
 */
/*
  ============================================================================
  PROYECCIÓN DE CONSULTAS (Primera Vez) — 20-oct-2026
  ============================================================================
  Antes: proy = Real + Agendado (toda la agenda pendiente contada como si fuera
  a asistir, y sin citas nuevas). Ahora, para el mes/corte de abajo, el
  "Agendado" que ve el tablero = proyección - Real, así KPIs, gráfica, trimestre,
  año y highlights usan la misma cifra. La proyección sale del promedio de:
   (a) modelo Piso + incremental (Bru): Piso = Real + Agenda pendiente × show rate;
       Incremental = velocidad de agenda × días restantes × decay × show rate, con
       velocidad calibrada a vRepro (10.2 citas/día, no las 14.9 de HubSpot: ~0.68
       de los agendamientos de HubSpot llegan a vRepro), decay 0.52 a 13 días;
   (b) blend run-rate ponderado (lun-vie 1, sáb 0.75, dom 0) + rezago de citas de
       HubSpot (backtest Abr-Sep, error medio 3.5% al corte día 18).
  Rango = proyección × 0.947 / × 1.063 (conservador / optimista de Bru). Piso =
  solo lo ya terminado + agenda × show rate. Si cambia CORTE_REAL_DIA o el mes,
  esta constante se ignora (y vuelve a Real + Agendado) hasta que se recalcule.
  ============================================================================
*/
const CONSULTAS_PROY = {
  // 28-dic-2026 (corte 27-dic): DICIEMBRE EN CURSO, proyección ACTIVA. Real (Terminadas Primera Vez, 1-27 dic) CDMX 115, GDL 77, MTP 20 = 212; agenda pendiente (28-31 dic, Citado/Confirmada/En Consulta) 22/19/1 = 42.
  // Piso = real + agenda x show rate por sede (CDMX 65%, GDL 72%, MTP 70%; -10% adicional en 28-31 dic por fiestas): CDMX 128, GDL 89, MTP 21 = 238. Base (proyección) = real + suma por día de max(agenda del día x show rate, ritmo diario x peso del día x s), con ritmo = mín(real / días hábiles
  // ponderados transcurridos, terminadas del 22 al 26-dic / 3.05 días ponderados), s = 0.8 y días hábiles ponderados (L-V 1, sáb .55, 24 y 31-dic .5, feriados 0). Rango = (min, max) por sensibilidad del show rate (75-85%) y de s (.714-.90).
  // Noviembre cerrado: CDMX 191, GDL 121, MTP 34 = 346.
  anio: 2026, mes: 12, corte: 27, showRate: "por sede (CDMX 65%, GDL 72%, MTP 70%; -10% adicional en 28, 29, 30 y 31-dic)", showRateCorto: "por sede", modelo: "bru", m6: 206,
  sedes: {
    CDMX: { piso: 128, base: 129, min: 128, max: 130 },
    GDL:  { piso: 89, base: 91,  min: 90,  max: 92 },
    MTP:  { piso: 21, base: 21,  min: 21,  max: 21 },
  },
  total: { piso: 238, base: 241, min: 239, max: 243 },
};
// 24-nov-2026 (pedido de Marite): consultas terminadas (Primera Vez, Terminada) de la Dra. Mónica Olavarria desde el 19-oct-2026 se muestran como Benito Juárez
// (solo atiende ahí). vRepro las registra en la delegación CDMX, por lo que CDMX total no cambia: se parte el "Real" en Ciudad de México + Benito Juárez.
// Nov (cierre 30-nov): 14 (8 al 23-nov: Hernández E., Juárez Gómez, Solórzano, Muñoz Rivas, Martínez A.B., Ocampo, Ramírez L., Bolaina; +6 del 24 al 29-nov: 26-nov 2, 28-nov 4). Oct (19-31): 0.
// Benito Juárez por mes (Dra. Mónica): nov 14 (cerrado); dic 1-20: 8 (10-dic 1, 12-dic 2, 17-dic 5). Se lee por el mes vigente.
const CONSULTAS_BJ_MESES = { 11: 14, 12: 8 };
const CONSULTAS_BJ = { get mes() { return MES_VIGENTE; }, get real() { return CONSULTAS_BJ_MESES[MES_VIGENTE] || 0; }, corte: 20 };
function consultasProyActiva() {
  return ANIO_VIGENTE === CONSULTAS_PROY.anio && MES_VIGENTE === CONSULTAS_PROY.mes; // el corte de consultas (CONSULTAS_PROY.corte = 29) se actualiza a mano con cada refresco
}
function consultasAgendadoEsperado(sede, realVig, agendadoSheet) {
  if (!consultasProyActiva()) return agendadoSheet;
  const e = CONSULTAS_PROY.sedes[sede];
  if (!e || realVig > e.base) return agendadoSheet;
  return e.base - realVig;
}

function buildConsultasMetric(rows, anio = ANIO_VIGENTE) {
  function bySedeParaAnio(targetAnio) {
    const bySede = {};
    for (const r of rows) {
      const [sede, mesNumRaw, , realRaw, agendadoRaw, anioRaw] = r;
      if (anioDeFila(anioRaw) !== targetAnio) continue;
      const mesNum = Number(mesNumRaw);
      bySede[sede] = bySede[sede] || {};
      bySede[sede][mesNum] = { real: num(realRaw), agendado: num(agendadoRaw) };
    }
    return bySede;
  }
  const bySede = bySedeParaAnio(anio);
  const bySedeLY = bySedeParaAnio(anio - 1);
  const meses = rangoHist(MES_VIGENTE);
  const out = {};
  let histTotal = meses.map(() => 0), realVigTotal = 0, agenVigTotal = 0, lyTotal = 0, tieneLYTotal = false;
  for (const sede of SEDES) {
    const m = bySede[sede] || {};
    const hist = meses.map(n => (m[n] && m[n].real) || 0);
    const realVig = (m[MES_VIGENTE] && m[MES_VIGENTE].real) || 0;
    const agendadoVig = consultasAgendadoEsperado(sede, realVig, (m[MES_VIGENTE] && m[MES_VIGENTE].agendado) || 0);
    const proy = realVig + agendadoVig;
    hist.forEach((v,i) => histTotal[i] += v);
    realVigTotal += realVig; agenVigTotal += agendadoVig;
    const lm = hist[hist.length-1] || 0;
    const lyEntry = (bySedeLY[sede] || {})[MES_VIGENTE];
    const ly = lyEntry ? lyEntry.real : 0;
    const tieneLY = ly > 0;
    if (tieneLY) { lyTotal += ly; tieneLYTotal = true; }
    out[sede] = {
      hist, real: realVig, agendado: agendadoVig,
      vsLM: pctOrNull(proy, lm), vsU3M: pctOrNull(proy, avgUlt3(hist)),
      vsLY: tieneLY ? pctOrNull(proy, ly) : null,
      nomLY: tieneLY ? Math.round(proy - ly) : null,
    };
  }
  const proyTotal = realVigTotal + agenVigTotal;
  const lmTotal = histTotal[histTotal.length-1] || 0;
  out.total = {
    hist: histTotal, real: realVigTotal, agendado: agenVigTotal,
    vsLM: pctOrNull(proyTotal, lmTotal), vsU3M: pctOrNull(proyTotal, avgUlt3(histTotal)),
    vsLY: tieneLYTotal ? pctOrNull(proyTotal, lyTotal) : null,
    nomLY: tieneLYTotal ? Math.round(proyTotal - lyTotal) : null,
  };
  return out;
}

/**
 * ConsultasRankingLive / ConsultasRankingLive2025: filas crudas tal como las
 * regresa el Apps Script (fila 0 = nota, fila 1 = encabezado de meses, filas
 * siguientes = Delegación, Concepto, mes1..mes12 — pivot en vivo de
 * RAW_Consultas + RAW_CitasAgendadas, ver Código.gs). Reemplaza la vieja
 * hoja estática "ConsultasRanking" (fija a Ago/Jul, sin selector de mes).
 * Regresa { CDMX:{concepto:[v1..v12]}, GDL:{...}, MTP:{...} }, ignorando
 * cualquier fila sin Delegación reconocida (nota, encabezado, o algún
 * renglón con Delegación en blanco en la fuente).
 */
const DELEGACION_CODE = {
  "FERTILIDAD INTEGRAL Ciudad de México": "CDMX",
  "FERTILIDAD INTEGRAL Guadalajara": "GDL",
  "FERTILIDAD INTEGRAL Metepec": "MTP",
};

// Mapa Concepto (crudo, tal como llega de Cargos/CitasAgendadas) -> Agrupación
// de consulta, tomado de "Clasificación de productos 17.xlsx" hoja
// "consultas" (Marite, sep-2026): el ranking debe agrupar varias variantes de
// "Consulta primera vez" (online, gratis, 30min, "Consulta médica", etc.) en
// una sola fila, no mostrarlas por separado. Cualquier Concepto que NO
// aparezca aquí (ej. "Check up Integral", que no estaba en su archivo) se
// deja tal cual (mapea a sí mismo) para no perder filas nuevas o no
// contempladas.
const CONSULTA_AGRUPACION = {
  "(Ex) Consulta primera vez": "(Ex) Consulta primera vez",
  "Check up Ginecologico": "Check up Ginecologico",
  "Check-up SOP": "Check-up SOP",
  "Check-up SOMP": "Check-up SOP", // Marite (12-oct-2026): SOMP y SOP se unen en un solo grupo
  // Marite (13-oct-2026): las IP's (Primera Vez, padres de intención) SÍ cuentan como consulta
  // y aparecen como su propia fila en el ranking.
  "Consulta de Primera Vez IP's": "Consulta de Primera Vez IP's",
  "Consulta ginecológica": "Consulta ginecológica",
  "Consulta médica": "Consulta primera vez",
  "Consulta Obstetricia": "Consulta Obstetricia",
  "Consulta primera vez": "Consulta primera vez",
  "Consulta primera vez 30min": "Consulta primera vez",
  "Consulta primera vez gratis": "Consulta primera vez",
  "Consulta primera vez online": "Consulta primera vez",
  "Consulta primera vez online gratis": "Consulta primera vez",
  "Fertility Check up Hombres": "Fertility Check up Hombres",
  "Fertility Check up Mujeres": "Fertility Check up Mujeres",
  "Fertility Check up Parejas": "Fertility Check up Parejas",
  "Fertility Check up Virtual": "Fertility Check up Virtual",
};

// Octubre 2026 del ranking de consultas desde vRepro (CIERRE, corte 31-oct-2026; incluye IP's y Obstetricia):
// citas Terminada del grupo Primera Vez del 1 al 31 oct (Anulada/No asiste/Reasignada excluidas). Total 278
// (CDMX 145, GDL 108, MTP 25). Reemplaza la columna de octubre (mes 10) de la hoja ConsultasRankingLive
// (que es estática y se actualizó al cierre con los mismos valores). Llave: "Delegacion|Concepto".
const CONSULTAS_VREPRO_OCT_2026 = {
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta primera vez": 42,
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta primera vez online": 35,
 "FERTILIDAD INTEGRAL Ciudad de México|Fertility Check up Mujeres": 27,
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta de Primera Vez IP's": 12,
 "FERTILIDAD INTEGRAL Ciudad de México|Fertility Check up Parejas": 10,
 "FERTILIDAD INTEGRAL Ciudad de México|Check up Ginecologico": 7,
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta primera vez online gratis": 4,
 "FERTILIDAD INTEGRAL Ciudad de México|Check up Integral": 3,
 "FERTILIDAD INTEGRAL Ciudad de México|Check-up SOMP": 3,
 "FERTILIDAD INTEGRAL Ciudad de México|Asesoria catalogos": 1,
 "FERTILIDAD INTEGRAL Ciudad de México|Fertility Check up Hombres": 1,
 "FERTILIDAD INTEGRAL Guadalajara|Check up Ginecologico": 25,
 "FERTILIDAD INTEGRAL Guadalajara|Check-up SOMP": 25,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta primera vez": 14,
 "FERTILIDAD INTEGRAL Guadalajara|Fertility Check up Mujeres": 12,
 "FERTILIDAD INTEGRAL Guadalajara|Check up Integral": 11,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta Obstetricia": 5,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta ginecológica": 5,
 "FERTILIDAD INTEGRAL Guadalajara|Fertility Check up Parejas": 5,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta primera vez online": 3,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta obstetrica materno fetal": 1,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta primera vez gratis": 1,
 "FERTILIDAD INTEGRAL Guadalajara|Fertility Check up Hombres": 1,
 "FERTILIDAD INTEGRAL Metepec|Consulta primera vez": 17,
 "FERTILIDAD INTEGRAL Metepec|Consulta primera vez online": 3,
 "FERTILIDAD INTEGRAL Metepec|Check-up SOMP": 2,
 "FERTILIDAD INTEGRAL Metepec|Check up Ginecologico": 1,
 "FERTILIDAD INTEGRAL Metepec|Fertility Check up Mujeres": 1,
 "FERTILIDAD INTEGRAL Metepec|Fertility Check up Parejas": 1,
};
// Octubre 2026 del ranking de consultas, PROYECTADO por concepto (corte 26-oct): cada sede suma su proyección
// (CDMX 143 + GDL 112 + MTP 27 = 282). Por concepto = (Terminadas 1-26 + agenda 27-31 × show rate de la sede)
// escalado a la proyección de la sede (las citas nuevas esperadas se reparten con la mezcla del piso).
// Se usa mientras consultasProyActiva(); si el corte cambia vuelve a Terminadas + agenda (CONSULTAS_VREPRO_OCT_2026).
const CONSULTAS_OCT_PROYECTADO = {
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta primera vez": 52,
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta primera vez online": 32,
 "FERTILIDAD INTEGRAL Ciudad de México|Fertility Check up Mujeres": 27,
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta de Primera Vez IP's": 9,
 "FERTILIDAD INTEGRAL Ciudad de México|Fertility Check up Parejas": 8,
 "FERTILIDAD INTEGRAL Ciudad de México|Check up Ginecologico": 5,
 "FERTILIDAD INTEGRAL Ciudad de México|Check up Integral": 3,
 "FERTILIDAD INTEGRAL Ciudad de México|Check-up SOMP": 3,
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta primera vez online gratis": 2,
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta ginecológica": 1,
 "FERTILIDAD INTEGRAL Ciudad de México|Fertility Check up Hombres": 1,
 "FERTILIDAD INTEGRAL Guadalajara|Check-up SOMP": 26,
 "FERTILIDAD INTEGRAL Guadalajara|Check up Ginecologico": 25,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta primera vez": 14,
 "FERTILIDAD INTEGRAL Guadalajara|Check up Integral": 13,
 "FERTILIDAD INTEGRAL Guadalajara|Fertility Check up Mujeres": 12,
 "FERTILIDAD INTEGRAL Guadalajara|Fertility Check up Parejas": 7,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta Obstetricia": 4,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta ginecológica": 4,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta primera vez online": 4,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta obstetrica materno fetal": 1,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta primera vez gratis": 1,
 "FERTILIDAD INTEGRAL Guadalajara|Fertility Check up Hombres": 1,
 "FERTILIDAD INTEGRAL Metepec|Consulta primera vez": 18,
 "FERTILIDAD INTEGRAL Metepec|Consulta primera vez online": 4,
 "FERTILIDAD INTEGRAL Metepec|Check-up SOMP": 2,
 "FERTILIDAD INTEGRAL Metepec|Check up Ginecologico": 1,
 "FERTILIDAD INTEGRAL Metepec|Fertility Check up Mujeres": 1,
 "FERTILIDAD INTEGRAL Metepec|Fertility Check up Parejas": 1,
};
// Noviembre 2026 del ranking de consultas (CERRADO, corte 30-nov-2026): Terminadas del grupo Primera Vez (incluye check-ups y consultas ginecológicas) del 1 al 30 nov (CDMX 191, GDL 121, MTP 34 = 346). El 30-nov aportó 17 (CDMX 11, GDL 4, MTP 2); no se re-leyeron los estatus de los días anteriores.
const CONSULTAS_VREPRO_NOV_2026 = {
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta primera vez": 80,
 "FERTILIDAD INTEGRAL Guadalajara|Check up Ginecologico": 31,
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta primera vez online": 28,
 "FERTILIDAD INTEGRAL Ciudad de México|Fertility Check up Mujeres": 22,
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta primera vez online gratis": 20,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta primera vez": 20,
 "FERTILIDAD INTEGRAL Metepec|Consulta primera vez": 20,
 "FERTILIDAD INTEGRAL Guadalajara|Check-up SOMP": 18,
 "FERTILIDAD INTEGRAL Guadalajara|Check up Integral": 13,
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta de Primera Vez IP's": 13,
 "FERTILIDAD INTEGRAL Guadalajara|Fertility Check up Mujeres": 11,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta primera vez online": 7,
 "FERTILIDAD INTEGRAL Guadalajara|Fertility Check up Parejas": 7,
 "FERTILIDAD INTEGRAL Ciudad de México|Fertility Check up Parejas": 7,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta ginecológica": 7,
 "FERTILIDAD INTEGRAL Ciudad de México|Fertility Check up Hombres": 6,
 "FERTILIDAD INTEGRAL Ciudad de México|Check up Ginecologico": 5,
 "FERTILIDAD INTEGRAL Ciudad de México|Check-up SOMP": 5,
 "FERTILIDAD INTEGRAL Metepec|Fertility Check up Mujeres": 5,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta Obstetricia": 4,
 "FERTILIDAD INTEGRAL Ciudad de México|Asesoria catalogos": 3,
 "FERTILIDAD INTEGRAL Metepec|Consulta primera vez online": 3,
 "FERTILIDAD INTEGRAL Guadalajara|Fertility Check up Hombres": 2,
 "FERTILIDAD INTEGRAL Metepec|Check up Ginecologico": 2,
 "FERTILIDAD INTEGRAL Metepec|Consulta primera vez online gratis": 2,
 "FERTILIDAD INTEGRAL Metepec|Fertility Check up Parejas": 2,
 "FERTILIDAD INTEGRAL Ciudad de México|Check up Integral": 2,
 "FERTILIDAD INTEGRAL Guadalajara|Asesoria catalogos": 1,
};
// Noviembre PROYECTADO por concepto: mes cerrado, igual al Real (CDMX 191 + GDL 121 + MTP 34 = 346). Solo se usa si consultasProyActiva() (hoy inactivo).
const CONSULTAS_NOV_PROYECTADO = {
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta primera vez": 80,
 "FERTILIDAD INTEGRAL Guadalajara|Check up Ginecologico": 31,
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta primera vez online": 28,
 "FERTILIDAD INTEGRAL Ciudad de México|Fertility Check up Mujeres": 22,
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta primera vez online gratis": 20,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta primera vez": 20,
 "FERTILIDAD INTEGRAL Metepec|Consulta primera vez": 20,
 "FERTILIDAD INTEGRAL Guadalajara|Check-up SOMP": 18,
 "FERTILIDAD INTEGRAL Guadalajara|Check up Integral": 13,
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta de Primera Vez IP's": 13,
 "FERTILIDAD INTEGRAL Guadalajara|Fertility Check up Mujeres": 11,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta primera vez online": 7,
 "FERTILIDAD INTEGRAL Guadalajara|Fertility Check up Parejas": 7,
 "FERTILIDAD INTEGRAL Ciudad de México|Fertility Check up Parejas": 7,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta ginecológica": 7,
 "FERTILIDAD INTEGRAL Ciudad de México|Fertility Check up Hombres": 6,
 "FERTILIDAD INTEGRAL Ciudad de México|Check up Ginecologico": 5,
 "FERTILIDAD INTEGRAL Ciudad de México|Check-up SOMP": 5,
 "FERTILIDAD INTEGRAL Metepec|Fertility Check up Mujeres": 5,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta Obstetricia": 4,
 "FERTILIDAD INTEGRAL Ciudad de México|Asesoria catalogos": 3,
 "FERTILIDAD INTEGRAL Metepec|Consulta primera vez online": 3,
 "FERTILIDAD INTEGRAL Guadalajara|Fertility Check up Hombres": 2,
 "FERTILIDAD INTEGRAL Metepec|Check up Ginecologico": 2,
 "FERTILIDAD INTEGRAL Metepec|Consulta primera vez online gratis": 2,
 "FERTILIDAD INTEGRAL Metepec|Fertility Check up Parejas": 2,
 "FERTILIDAD INTEGRAL Ciudad de México|Check up Integral": 2,
 "FERTILIDAD INTEGRAL Guadalajara|Asesoria catalogos": 1,
};
// Diciembre 2026 del ranking de consultas (EN CURSO, corte 27-dic-2026): Terminadas del grupo Primera Vez del 1 al 27-dic (CDMX 115, GDL 77, MTP 20 = 212), por agrupación (misma agrupación del ranking).
// Proyección (CONSULTAS_DIC_PROYECTADO, solo si consultasProyActiva()): real + remanente (base - real) repartido con la mezcla por agrupación de oct-nov; suma = 137 + 83 + 25 = 245.
const CONSULTAS_VREPRO_DIC_2026 = {
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta primera vez": 58,
 "FERTILIDAD INTEGRAL Guadalajara|Check up Ginecologico": 27,
 "FERTILIDAD INTEGRAL Ciudad de México|Fertility Check up Mujeres": 22,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta primera vez": 14,
 "FERTILIDAD INTEGRAL Guadalajara|Fertility Check up Mujeres": 12,
 "FERTILIDAD INTEGRAL Metepec|Consulta primera vez": 11,
 "FERTILIDAD INTEGRAL Guadalajara|Check up Integral": 11,
 "FERTILIDAD INTEGRAL Ciudad de México|Fertility Check up Parejas": 9,
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta de Primera Vez IP's": 8,
 "FERTILIDAD INTEGRAL Metepec|Check up Ginecologico": 7,
 "FERTILIDAD INTEGRAL Ciudad de México|Check up Ginecologico": 6,
 "FERTILIDAD INTEGRAL Ciudad de México|Check up Integral": 6,
 "FERTILIDAD INTEGRAL Guadalajara|Check-up SOP": 6,
 "FERTILIDAD INTEGRAL Ciudad de México|Check-up SOP": 3,
 "FERTILIDAD INTEGRAL Guadalajara|Fertility Check up Parejas": 3,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta Obstetricia": 2,
 "FERTILIDAD INTEGRAL Metepec|Check up Integral": 2,
 "FERTILIDAD INTEGRAL Ciudad de México|Fertility Check up Hombres": 1,
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta Obstetricia": 1,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta ginecológica": 1,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta materno fetal": 1,
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta ginecológica": 1,
};
const CONSULTAS_DIC_PROYECTADO = {
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta primera vez": 64,
 "FERTILIDAD INTEGRAL Guadalajara|Check up Ginecologico": 31,
 "FERTILIDAD INTEGRAL Ciudad de México|Fertility Check up Mujeres": 26,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta primera vez": 19,
 "FERTILIDAD INTEGRAL Guadalajara|Fertility Check up Mujeres": 14,
 "FERTILIDAD INTEGRAL Guadalajara|Check up Integral": 12,
 "FERTILIDAD INTEGRAL Metepec|Consulta primera vez": 11,
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta de Primera Vez IP's": 9,
 "FERTILIDAD INTEGRAL Ciudad de México|Fertility Check up Parejas": 9,
 "FERTILIDAD INTEGRAL Guadalajara|Check-up SOP": 8,
 "FERTILIDAD INTEGRAL Ciudad de México|Check up Integral": 7,
 "FERTILIDAD INTEGRAL Ciudad de México|Check up Ginecologico": 7,
 "FERTILIDAD INTEGRAL Metepec|Check up Ginecologico": 7,
 "FERTILIDAD INTEGRAL Ciudad de México|Check-up SOP": 3,
 "FERTILIDAD INTEGRAL Guadalajara|Fertility Check up Parejas": 3,
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta Obstetricia": 2,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta Obstetricia": 2,
 "FERTILIDAD INTEGRAL Metepec|Check up Integral": 2,
 "FERTILIDAD INTEGRAL Ciudad de México|Fertility Check up Hombres": 1,
 "FERTILIDAD INTEGRAL Ciudad de México|Consulta ginecológica": 1,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta ginecológica": 1,
 "FERTILIDAD INTEGRAL Guadalajara|Consulta materno fetal": 1,
 "FERTILIDAD INTEGRAL Metepec|Check-up SOP": 1,
};
function aplicarOverrideVRepro(rows) {
  if (ANIO_VIGENTE !== 2026) return rows;
  const OCT = CONSULTAS_VREPRO_OCT_2026; // octubre CERRADO (real, corte 31-oct), sin importar el mes que se esté viendo
  const NOV = CONSULTAS_VREPRO_NOV_2026; // noviembre CERRADO
  const DIC = consultasProyActiva() ? CONSULTAS_DIC_PROYECTADO : CONSULTAS_VREPRO_DIC_2026; // diciembre: proyección activa (corte 27-dic)
  const out = [];
  const vistos = new Set();
  for (const r of (rows || [])) {
    const code = DELEGACION_CODE[r[0]];
    if (!code || !r[1]) { out.push(r); continue; }
    const k = r[0] + "|" + r[1];
    const nr = r.slice();
    while (nr.length < 14) nr.push("");
    nr[11] = OCT[k] || "";
    nr[12] = NOV[k] || "";
    nr[13] = DIC[k] || "";
    vistos.add(k);
    out.push(nr);
  }
  const todas = new Set([...Object.keys(OCT), ...Object.keys(NOV), ...Object.keys(DIC)]);
  for (const k of todas) {
    if (vistos.has(k)) continue;
    const [d, c] = k.split("|");
    const nr = [d, c]; while (nr.length < 14) nr.push("");
    nr[11] = OCT[k] || "";
    nr[12] = NOV[k] || "";
    nr[13] = DIC[k] || "";
    out.push(nr);
  }
  return out;
}
function agruparConsulta(conceptoRaw) {
  if (Object.prototype.hasOwnProperty.call(CONSULTA_AGRUPACION, conceptoRaw)) return CONSULTA_AGRUPACION[conceptoRaw];
  return conceptoRaw;
}
function parseConsultasRankingRows(rows) {
  const out = { CDMX: {}, GDL: {}, MTP: {} };
  for (const r of (rows || [])) {
    const code = DELEGACION_CODE[r[0]];
    const conceptoRaw = r[1];
    if (!code || !conceptoRaw) continue;
    const concepto = agruparConsulta(conceptoRaw);
    if (!concepto) continue;
    const meses = [];
    for (let m = 1; m <= 12; m++) meses.push(num(r[m + 1]));
    if (out[code][concepto]) {
      for (let i = 0; i < 12; i++) out[code][concepto][i] += meses[i];
    } else {
      out[code][concepto] = meses;
    }
  }
  return out;
}

/**
 * Ranking "en vivo" por agrupación de consulta, por Delegación y Concepto,
 * para el mes vigente (mesVigente, 1-12). rowsActual/rowsLY = filas crudas
 * de la hoja "actual" (según ANIO_VIGENTE) y la de "año anterior" (para vs
 * LY) — rowsLY puede venir null si no hay año anterior disponible (ej.
 * viendo 2025, no existe 2024). vs LM sale de mesVigente-1 dentro de la
 * misma hoja "actual"; nuevo = true si ese mes anterior fue 0 (igual que
 * antes). "total" suma las 3 delegaciones concepto por concepto.
 */
function buildConsultasRankingLive(rowsActual, rowsLY, mesVigente) {
  const actual = parseConsultasRankingRows(rowsActual);
  const ly = rowsLY ? parseConsultasRankingRows(rowsLY) : { CDMX: {}, GDL: {}, MTP: {} };
  const out = { total: [], CDMX: [], GDL: [], MTP: [] };
  const totalMap = {};
  for (const code of SEDES) {
    for (const concepto of Object.keys(actual[code])) {
      const serie = actual[code][concepto];
      const valor = serie[mesVigente - 1] || 0;
      const valorLM = mesVigente > 1 ? (serie[mesVigente - 2] || 0) : 0;
      if (!valor && !valorLM) continue; // concepto sin consultas ni este mes ni el anterior: no se lista
      const nuevo = valorLM === 0;
      const serieLY = ly[code][concepto];
      const valorLY = serieLY ? (serieLY[mesVigente - 1] || 0) : 0;
      out[code].push({
        nombre: concepto, valor, valorLM,
        vsLM: nuevo ? null : pctOrNull(valor, valorLM),
        nomLM: valor - valorLM,
        vsLY: valorLY ? pctOrNull(valor, valorLY) : null,
        nomLY: valorLY ? (valor - valorLY) : null,
        ...(nuevo ? { nuevo: true } : {}),
      });
      const t = totalMap[concepto] = totalMap[concepto] || { valor: 0, valorLM: 0, valorLY: 0, tieneLY: false };
      t.valor += valor;
      t.valorLM += valorLM;
      if (valorLY) { t.valorLY += valorLY; t.tieneLY = true; }
    }
  }
  out.total = Object.keys(totalMap).map(concepto => {
    const t = totalMap[concepto];
    const nuevo = t.valorLM === 0;
    return {
      nombre: concepto, valor: t.valor, valorLM: t.valorLM,
      vsLM: nuevo ? null : pctOrNull(t.valor, t.valorLM),
      nomLM: t.valor - t.valorLM,
      vsLY: t.tieneLY ? pctOrNull(t.valor, t.valorLY) : null,
      nomLY: t.tieneLY ? (t.valor - t.valorLY) : null,
      ...(nuevo ? { nuevo: true } : {}),
    };
  });
  for (const scope of Object.keys(out)) out[scope].sort((a, b) => b.valor - a.valor);
  return out;
}

// Arma el ranking según ANIO_VIGENTE (2026: 2026=actual, 2025=LY · 2025:
// 2025=actual, sin LY) a partir de lo que ya esté en _rawCache — la usan
// tanto fetchLiveOperativos() (primera carga) como rebuildAllFromCache()
// (cambio de selector de mes o de año) para no duplicar esta lógica.
function buildRankingFromCache() {
  const rows2026 = aplicarOverrideVRepro(_rawCache["ConsultasRankingLive"] || []);
  const rows2025 = _rawCache["ConsultasRankingLive2025"] || [];
  if (ANIO_VIGENTE === 2025) return buildConsultasRankingLive(rows2025, null, MES_VIGENTE);
  return buildConsultasRankingLive(rows2026, rows2025, MES_VIGENTE);
}

/**
 * Metas: filas [Sede, MesNum, MesLabel, Meta] — Sede en códigos CDMX/GDL/MTP
 * (igual que Atenciones/Pacientes/Consultas), Meta en pesos MXN (se convierte
 * a MDP aquí mismo, igual que Ingresos). Una celda de Meta vacía = todavía no
 * se captura ese mes -> null, no se dibuja ese punto de la línea.
 * Regresa { CDMX:{hist:[7 MDP|null], actual MDP|null}, GDL:{...}, MTP:{...},
 *           total:{...}, _hasData: bool }
 */
function buildMonthlyMetaMetric(rows) {
  const bySede = {};
  let anyData = false;
  for (const [sede, mesNumRaw, , metaRaw] of rows) {
    const mesNum = Number(mesNumRaw);
    if (!sede || !mesNum) continue;
    bySede[sede] = bySede[sede] || {};
    const v = numOrNull(metaRaw);
    bySede[sede][mesNum] = v;
    if (v != null) anyData = true;
  }
  const toMDP = v => (v == null ? null : Math.round((v / 1e6) * 10) / 10);
  const meses = rangoHist(MES_VIGENTE);
  const out = {};
  const histTotal = meses.map(() => null);
  let actualTotal = null;
  for (const sede of SEDES) {
    const m = bySede[sede] || {};
    const hist = meses.map(n => (m[n] == null ? null : m[n]));
    const actual = m[MES_VIGENTE] == null ? null : m[MES_VIGENTE];
    hist.forEach((v, i) => { if (v != null) histTotal[i] = (histTotal[i] || 0) + v; });
    if (actual != null) actualTotal = (actualTotal || 0) + actual;
    out[sede] = { hist: hist.map(toMDP), actual: toMDP(actual) };
  }
  out.total = { hist: histTotal.map(toMDP), actual: toMDP(actualTotal) };
  out._hasData = anyData;
  return out;
}

async function fetchLiveMetas() {
  const rows = await fetchSheetJson("Metas");
  return buildMonthlyMetaMetric(rows);
}

async function fetchLiveOperativos() {
  const [atRows, puRows, consRows] = await Promise.all([
    fetchSheetJson("Atenciones"),
    fetchSheetJson("Pacientes"),
    fetchSheetJson("Consultas"),
  ]);
  // ConsultasRankingLive (2026) y ConsultasRankingLive2025 se piden siempre
  // los dos (aunque ANIO_VIGENTE arranque en 2026): el selector de año del
  // panel de ranking cambia de vista sin volver a pedirle nada a Sheets (ver
  // buildRankingFromCache/changeAnioVigente), igual que ya hace el selector
  // de mes.
  await Promise.all([
    fetchSheetJson("ConsultasRankingLive"),
    fetchSheetJson("ConsultasRankingLive2025"),
  ]);
  // "Base" (Ingresos) ya se descargó y quedó en _rawCache antes de este punto
  // (ver loadLiveDataIntoDashboard) — se reusa esa copia para calcular el
  // Ingresos proyectado por sede (en pesos) y pasárselo a Atenciones como
  // techo de sanity-check (ver SEDES_CON_TECHO_TICKET / RATIO_TICKET_
  // PROMEDIO_ATENCION más arriba). Si por lo que sea "Base" todavía no está
  // en cache (ej. ese fetch falló), se sigue de largo sin techo — Atenciones
  // cae de vuelta al share por día-12 solo, igual que antes de este cambio.
  const ingresosProyPesos = getIngresosProyPesosPorSede();
  const atencionesOut = buildMonthlyRealMetric(atRows, ANIO_VIGENTE, true, null, ingresosProyPesos);
  return {
    atenciones: atencionesOut,
    pacientes: buildMonthlyRealMetric(puRows, ANIO_VIGENTE, false, atencionesOut),
    consultas: buildConsultasMetric(consRows),
    ranking: buildRankingFromCache(),
  };
}

// Extrae, en pesos crudos (no millones), el Ingresos proyectado por sede del
// mes vigente a partir de _rawCache["Base"] (si ya está cargado) — usado por
// Atenciones como techo de sanity-check por ticket promedio (ver
// SEDES_CON_TECHO_TICKET arriba). Devuelve null si "Base" todavía no está en
// cache (Atenciones simplemente no aplica el techo ese ciclo).
function getIngresosProyPesosPorSede() {
  if (!_rawCache["Base"]) return null;
  const live = buildIngresosMetric(_rawCache["Base"], ANIO_VIGENTE);
  const out = {};
  for (const code of Object.keys(live.sedesOut)) {
    out[code] = (live.sedesOut[code].ingresos.proy || 0) * 1e6; // proy viene en millones (MDP)
  }
  out.total = (live.totalIngresos.proy || 0) * 1e6;
  return out;
}

/*
  ============================================================================
  CARGA EN VIVO DE HUBSPOT (pipeline "Interesa2")
  ============================================================================
  Hojas: "Hubspot" (MesNum, MesLabel, Leads, Citas — compañía completa),
  "HubspotSede" (Sede, LeadsAgo, CitasAgo, LeadsYTD, CitasYTD) y
  "HubspotCohortes" (MesNum, MesLabel, Leads, M0, M1, M2 — conteos, el
  dashboard calcula el % aquí mismo). Leads = deals creados en el mes
  (createdate); Citas = deals con Fecha_CitaAgendada_Int2 en el mes.
  ============================================================================
*/

function pct(n, base) {
  return base ? Math.round((n / base) * 100) : 0;
}

function buildHubspotMetric(rows) {
  const hist = [], leadsArr = [], citasArr = [];
  for (const [, , leadsRaw, citasRaw] of rows) {
    leadsArr.push(num(leadsRaw));
    citasArr.push(num(citasRaw));
  }
  // rows[i] = mes i+1 (Ene=0, ..., Dic=11). El mes vigente es el que haya
  // cargado HubSpot más recientemente — si ese pull todavía no llega al mes
  // que el selector tiene seleccionado, esta vista simplemente muestra 0
  // (HubSpot se refresca manual y por separado, no viene del pipeline de Cargos).
  const leadsHist = leadsArr.slice(0, MES_VIGENTE - 1), citasHist = citasArr.slice(0, MES_VIGENTE - 1);
  const leadsActual = leadsArr[MES_VIGENTE - 1] || 0, citasActual = citasArr[MES_VIGENTE - 1] || 0;
  const convHist = leadsHist.map((l, i) => pct(citasHist[i], l));
  return {
    leads: { hist: leadsHist, actual: leadsActual },
    citas: { hist: citasHist, actual: citasActual },
    conversion_pct: { hist: convHist, actual: pct(citasActual, leadsActual) },
  };
}

function buildHubspotSedeMensualMetric(rows) {
  // CORREGIDO 29-sep-2026: reemplaza a la vieja "HubspotSede" (una sola foto
  // fija, mal llamada "agosto" sin importar el mes elegido en el tablero —
  // bug reportado por Marite). Esta hoja ("HubspotSedeMensual") trae Leads
  // (createdate) y Citas (Fecha_CitaAgendada_Int2) por Sede para cada uno de
  // los 9 meses con datos (Ene-Sep 2026), mismo criterio de "sucursal" que
  // conversion_pct total. mensual[] tiene 12 casillas (Ene=0..Dic=11) para
  // que el selector de mes vigente pueda indexar directo con MES_VIGENTE-1;
  // los meses sin fila (Oct-Dic, aún no llegan) quedan en null. total2026 se
  // recalcula sumando Leads/Citas de TODOS los meses con datos (no un valor
  // aparte cacheado), así que se mantiene correcto automáticamente mes tras
  // mes sin haber que tocar nada aquí.
  // Filas: [MesNum, MesLabel, Sede, Leads, Citas].
  const out = {};
  // 10-nov-2026: también se guardan leads[] y citas[] (12 casillas, null = sin dato) para que las gráficas de
  // HubSpot (Deals, Citas, Conversión) puedan filtrarse por Sede.
  for (const sede of SEDES) out[sede] = { mensual: Array(12).fill(null), leads: Array(12).fill(null), citas: Array(12).fill(null), leadsYtd: 0, citasYtd: 0 };
  for (const [mesNumRaw, , sede, leadsRaw, citasRaw] of rows) {
    if (!SEDES.includes(sede)) continue;
    const mesNum = Number(mesNumRaw);
    if (mesNum < 1 || mesNum > 12) continue;
    const leads = num(leadsRaw), citas = num(citasRaw);
    out[sede].mensual[mesNum - 1] = pct(citas, leads);
    out[sede].leads[mesNum - 1] = leads;
    out[sede].citas[mesNum - 1] = citas;
    out[sede].leadsYtd += leads;
    out[sede].citasYtd += citas;
  }
  for (const sede of SEDES) {
    out[sede].total2026 = pct(out[sede].citasYtd, out[sede].leadsYtd);
    delete out[sede].leadsYtd; delete out[sede].citasYtd;
  }
  return out;
}

function buildHubspotCohortes(rows) {
  return rows.map(([, mesLabel, leadsRaw, m0Raw, m1Raw, m2Raw]) => {
    const leads = num(leadsRaw);
    const m0 = pct(num(m0Raw), leads), m1 = pct(num(m1Raw), leads), m2 = pct(num(m2Raw), leads);
    return { mes: `${mesLabel}-26`, leads, m0, m1, m2, sin: Math.max(0, 100 - m0 - m1 - m2) };
  });
}

async function fetchLiveHubspot() {
  const [hsRows, sedeRows, cohortRows] = await Promise.all([
    fetchSheetJson("Hubspot"),
    fetchSheetJson("HubspotSedeMensual"),
    fetchSheetJson("HubspotCohortes"),
  ]);
  const base = buildHubspotMetric(hsRows);
  return {
    ...base,
    conversion_por_sede: buildHubspotSedeMensualMetric(sedeRows),
    cohortes: buildHubspotCohortes(cohortRows),
  };
}

/*
  ============================================================================
  CARGA EN VIVO DE CONCEPTOS (drill-down por servicio) Y SUBROGACIÓN
  ============================================================================
  "Conceptos" trae, para el mes vigente (agosto), el desglose de cada
  servicio en sus líneas de cargo reales, con jerarquía de hasta 3 niveles
  (ej. dentro de "Laboratorio": Subclas "Laboratorio Clínico" > Subclas2
  "Hormonas, Sangre y Perfiles" > Concepto). Filas: [Sede, Servicio, Subclas,
  Subclas2, Concepto, Ago, Jul] donde Sede es "CDMX"/"GDL"/"MTP"/"total",
  Servicio es el nombre completo original (la misma llave que trae "servKey"
  en cada fila de DATA.servicios), Subclas/Subclas2 vienen vacíos cuando ese
  servicio no tiene ese nivel de clasificación (ej. Farmacia no tiene
  Subclas, así que salta directo a Concepto), y Ago/Jul son los montos en
  pesos del mes vigente y del mes anterior — el dashboard calcula "vs LM" al
  vuelo en cualquier nivel de agrupación sumando Ago y Jul de ese grupo
  (nunca promediando porcentajes). El dashboard usa esto para armar el
  drill-down dinámico al hacer clic en un servicio de "Mezcla de servicios".

  "SubrogacionPacientes" trae, mes a mes y por sede, cuántos PACIENTES (sin
  nombres — solo el conteo) pasaron por cada etapa del embudo de Subrogación:
  "Valoración" (candidatas gestantes que se hacen la valoración médica) y
  "Programa Activo" (padres intencionales con un paquete de subrogación
  contratado). Son dos poblaciones de personas distintas, no una tasa de
  conversión de la misma persona — el dashboard lo aclara en el texto.
  Filas: [MesNum, MesLabel, Sede, Etapa, Pacientes, Ingreso] — Sede en
  códigos CDMX/GDL/MTP (Subrogación es ~100% CDMX, pero se guarda por sede
  para que el filtro de Sede funcione igual que en el resto del dashboard;
  el ticket promedio se calcula aquí mismo, no se guarda en el Sheet).
  ============================================================================
*/

// (La vieja buildConceptosMetric, que leía una hoja "Conceptos" con columnas
// fijas Ago/Jul, se retiró — la vista se deriva ahora con computeConceptosView
// a partir de conceptosMensual + conceptosHier, reactiva al selector de mes.)

/*
  "ConceptosMensual" trae, por Sede ("CDMX"/"GDL"/"MTP"/"total") y Concepto
  (mismo texto exacto que en "ConceptosHier"/"ConceptosPorMedico" — la
  combinación Sede+Concepto es única), el histórico Ene-Dic de
  Ingresos/Atenciones/UDS de esa línea de cargo (12 casillas siempre, se van
  llenando conforme se cargan más meses — los que no tienen datos todavía
  quedan en 0). Se usa para el detalle "evolutivo por concepto" Y para
  derivar la vista "Mezcla de servicios" (antes venía de una hoja "Conceptos"
  separada con columnas fijas Ago/Jul — ahora ambas vistas se calculan aquí
  mismo según el mes que elija el selector, ver computeConceptosView).
  Filas: [Sede, Concepto, MesNum, Ingresos, Atenciones, Uds].
*/
function buildConceptosMensualMetric(rows) {
  const out = {};
  for (const [sede, concepto, mesNumRaw, ingresosRaw, atRaw, udsRaw] of rows) {
    if (!concepto) continue;
    out[sede] = out[sede] || {};
    out[sede][concepto] = out[sede][concepto] || {
      labels: MESES_12, ingresos: Array(12).fill(0), atenciones: Array(12).fill(0), uds: Array(12).fill(0),
    };
    const idx = Number(mesNumRaw) - 1;
    if (idx < 0 || idx > 11) continue;
    out[sede][concepto].ingresos[idx] = num(ingresosRaw);
    out[sede][concepto].atenciones[idx] = num(atRaw);
    out[sede][concepto].uds[idx] = num(udsRaw);
  }
  // (13-nov-2026) "Todas las sedes" = CDMX + GDL + MTP, SIEMPRE. En la hoja, las filas "total" de
  // Ene-Oct quedaron 10-14% por debajo de la suma de sedes (faltaban conceptos) y había restos en
  // diciembre; se reconstruye aquí para que el drill-down y el evolutivo por concepto cuadren con
  // el ingreso real de cada mes.
  const sedesBase = ["CDMX", "GDL", "MTP"].filter(c => out[c]);
  if (sedesBase.length) {
    const tot = {};
    for (const c of sedesBase) {
      for (const [concepto, v] of Object.entries(out[c])) {
        const t = tot[concepto] = tot[concepto] || { labels: MESES_12, ingresos: Array(12).fill(0), atenciones: Array(12).fill(0), uds: Array(12).fill(0) };
        for (let i = 0; i < 12; i++) { t.ingresos[i] += v.ingresos[i]; t.atenciones[i] += v.atenciones[i]; t.uds[i] += v.uds[i]; }
      }
    }
    out.total = tot;
  }
  return out;
}

/*
  "ConceptosHier" es la jerarquía ESTÁTICA Concepto -> Servicio/Subclas/
  Subclas2 (no cambia mes a mes, solo cuando aparece un concepto nuevo).
  Reemplaza a la vieja hoja "Conceptos" (que traía una foto fija de Ago/Jul):
  ahora la vista "Mezcla de servicios" se arma en vivo combinando esta
  jerarquía con conceptosMensual + el mes que el selector tenga activo.
  Filas: [Concepto, Servicio, Subclas, Subclas2].
*/
function buildConceptosHierMetric(rows) {
  const out = {};
  for (const [concepto, servicio, subclas, subclas2] of rows) {
    if (!concepto || !servicio) continue;
    out[concepto] = {
      servicio,
      subclas: String(subclas ?? "").trim() || null,
      subclas2: String(subclas2 ?? "").trim() || null,
    };
  }
  return out;
}

/**
 * Deriva la vista "Mezcla de servicios" (D.conceptos[scope][servKey] = [{
 * subclas, subclas2, concepto, ago, jul, count, uds }]) directamente de
 * conceptosMensual + conceptosHier, para el mes que MES_VIGENTE tenga en ese
 * momento — "ago"/"jul" son nombres heredados de cuando Agosto era el mes
 * fijo, pero ya significan simplemente "mes vigente" / "mes anterior".
 * Se recalcula cada vez que cambia el selector de mes (no requiere volver a
 * pedir nada al Sheet).
 */
function computeConceptosView(conceptosMensual, conceptosHier) {
  const out = { total: {}, CDMX: {}, GDL: {}, MTP: {} };
  const idxVig = MES_VIGENTE - 1, idxLM = MES_VIGENTE - 2;
  for (const scope of Object.keys(out)) {
    const porConcepto = (conceptosMensual && conceptosMensual[scope]) || {};
    for (const concepto of Object.keys(porConcepto)) {
      const serie = porConcepto[concepto];
      const ago = serie.ingresos[idxVig] || 0;
      const jul = idxLM >= 0 ? (serie.ingresos[idxLM] || 0) : 0;
      const count = serie.atenciones[idxVig] || 0;
      const uds = serie.uds[idxVig] || 0;
      // si ni el mes vigente ni ningún mes anterior tienen dato, no tiene
      // caso listar el concepto en este scope (ej. concepto que solo vende
      // en otra sede) — pero si tuvo venta en CUALQUIER mes ya cargado, se
      // incluye aunque el mes vigente esté en 0 (esa es la alerta de "sin venta").
      const tuvoAlgunaVenta = serie.ingresos.some(v => v > 0);
      if (!tuvoAlgunaVenta) continue;
      const hier = (conceptosHier && conceptosHier[concepto]) || { servicio: "Otros", subclas: null, subclas2: null };
      out[scope][hier.servicio] = out[scope][hier.servicio] || [];
      out[scope][hier.servicio].push({ subclas: hier.subclas, subclas2: hier.subclas2, concepto, ago, jul, count, uds });
    }
    for (const serv of Object.keys(out[scope])) {
      out[scope][serv].sort((a, b) => b.ago - a.ago);
    }
  }
  return out;
}

/*
  "ConceptosPorMedico" trae, por Sede ("CDMX"/"GDL"/"MTP"/"total") y Concepto
  (mismo texto exacto que en "Conceptos"/"ConceptosMensual"), el desglose por
  Profesional Historia (médico que atendió/recetó) acumulado Ene-Ago 2026:
  Ingresos, Atenciones (# líneas de cargo) y Uds. Se usa en el detalle
  "evolutivo por concepto" para mostrar qué médico usa más cada producto/
  servicio (tabla "Por médico"). Filas: [Sede, Concepto, Medico, Ingresos,
  Atenciones, Uds].
*/
function buildConceptosPorMedicoMetric(rows) {
  const out = {};
  /*
    Corte 12-nov-2026: la hoja trae el acumulado Ene-Oct (filas sin marca) y,
    al final, el bloque del mes en curso con la columna G = mes (11), por
    Sede CDMX/GDL/MTP (sin filas "total"). Se suma todo por Sede+Concepto+Médico
    y el "total" del bloque del mes se arma sumando las 3 sedes. Así el bloque
    del mes se puede reescribir completo en cada corte sin tocar el histórico.
  */
  const add = (sede, concepto, medico, ing, at, uds) => {
    out[sede] = out[sede] || {};
    out[sede][concepto] = out[sede][concepto] || [];
    const lst = out[sede][concepto];
    const ex = lst.find(x => x.medico === medico);
    if (ex) { ex.ingresos += ing; ex.atenciones += at; ex.uds += uds; }
    else lst.push({ medico, ingresos: ing, atenciones: at, uds });
  };
  for (const [sede, concepto, medico, ingresosRaw, atRaw, udsRaw, mesRaw] of rows) {
    if (!concepto || !medico) continue;
    const ing = num(ingresosRaw), at = num(atRaw), uds = num(udsRaw);
    add(sede, concepto, medico, ing, at, uds);
    if (mesRaw !== undefined && mesRaw !== null && mesRaw !== "" && sede !== "total") {
      add("total", concepto, medico, ing, at, uds);
    }
  }
  return out;
}

const SUBROGACION_ETAPAS = ["Valoración", "Programa Activo"];

/**
 * Arma la métrica de Subrogación para UN scope (total/CDMX/GDL/MTP), con los
 * 8 meses (Ene-Ago) siempre presentes (rellenando con 0 los que no traigan
 * fila) para que el filtro de Sede nunca rompa la alineación de meses aunque
 * una sede no tenga nada ese mes (ej. GDL/MTP la mayoría de meses).
 */
function buildSubrogacionForScope(rows, scope) {
  const byMes = {};
  for (let m = 1; m <= 12; m++) {
    byMes[m] = { "Valoración": { pacientes: 0, ingreso: 0 }, "Programa Activo": { pacientes: 0, ingreso: 0 } };
  }
  for (const [mesNumRaw, , sede, etapa, pacientesRaw, ingresoRaw] of rows) {
    if (scope !== "total" && sede !== scope) continue;
    const mesNum = Number(mesNumRaw);
    if (!byMes[mesNum] || !SUBROGACION_ETAPAS.includes(etapa)) continue;
    byMes[mesNum][etapa].pacientes += num(pacientesRaw);
    byMes[mesNum][etapa].ingreso += num(ingresoRaw);
  }
  const meses = rangoHist(MES_VIGENTE);
  const hist = {};
  for (const etapa of SUBROGACION_ETAPAS) hist[etapa] = meses.map(m => byMes[m][etapa].pacientes);
  const actual = {};
  for (const etapa of SUBROGACION_ETAPAS) {
    const a = byMes[MES_VIGENTE][etapa];
    actual[etapa] = { pacientes: a.pacientes, ingreso: a.ingreso, ticket: a.pacientes ? Math.round(a.ingreso / a.pacientes) : 0 };
  }
  const totalPacientesYTD = {}, ingresoYTDByEtapa = {};
  let ingresoYTD = 0;
  for (const etapa of SUBROGACION_ETAPAS) {
    totalPacientesYTD[etapa] = hist[etapa].reduce((a,b)=>a+b,0) + actual[etapa].pacientes;
    const ingEtapa = [...meses, MES_VIGENTE].reduce((a,m)=>a+byMes[m][etapa].ingreso, 0);
    ingresoYTDByEtapa[etapa] = ingEtapa;
    ingresoYTD += ingEtapa;
  }
  return { labels: MESES_12.slice(0, meses.length), hist, actual, totalPacientesYTD, ingresoYTD, byMes };
}

// El cálculo de vs LM / vs U3M / nominal por periodo para Subrogación se
// hace en index.html con el helper genérico periodStats(hist, actual,
// periodo) — mismo patrón que usa la nueva sección "Evolutivo por médico" —
// ya que sub.hist[etapa] (7 valores) + sub.actual[etapa].pacientes tienen
// exactamente esa forma.

function buildSubrogacionMetric(rows) {
  return {
    total: buildSubrogacionForScope(rows, "total"),
    CDMX: buildSubrogacionForScope(rows, "CDMX"),
    GDL: buildSubrogacionForScope(rows, "GDL"),
    MTP: buildSubrogacionForScope(rows, "MTP"),
  };
}

async function fetchLiveConceptosYSubrogacion() {
  const [hierRows, subRows, concMensualRows, concPorMedicoRows] = await Promise.all([
    fetchSheetJson("ConceptosHier"),
    fetchSheetJson("SubrogacionPacientes"),
    fetchSheetJson("ConceptosMensual"),
    fetchSheetJson("ConceptosPorMedico"),
  ]);
  const conceptosHier = buildConceptosHierMetric(hierRows);
  const conceptosMensual = buildConceptosMensualMetric(concMensualRows);
  // OJO: MES_VIGENTE NO se reasigna aquí — ya se autodetectó (con el clamp
  // contra la hoja "Base", ver loadLiveDataIntoDashboard) antes de que
  // corra cualquier fetch, incluido este. Reasignarlo aquí sin el clamp
  // adelantaría el mes vigente en cuanto Conceptos tenga un mes que Base
  // todavía no, rompiendo los KPIs principales (quedarían en $0).
  return {
    conceptosHier,
    conceptosMensual,
    conceptos: computeConceptosView(conceptosMensual, conceptosHier),
    subrogacion: buildSubrogacionMetric(subRows),
    conceptosPorMedico: buildConceptosPorMedicoMetric(concPorMedicoRows),
  };
}

/*
  ============================================================================
  CARGA EN VIVO POR MÉDICO (Profesional Historia)
  ============================================================================
  "PorMedico" trae, mes a mes, sede y médico ("Profesional Historia" del
  archivo de cargos — misma fuente y misma definición de línea de cargo =
  atención, Historia = paciente, que Ingresos/Atenciones/Pacientes Únicos),
  cuánto ingreso, cuántas atenciones y cuántos pacientes únicos generó cada
  médico ese mes. Filas: [Sede, Profesional, MesNum, MesLabel, Ingreso,
  Atenciones, Pacientes]. El scope "total" se arma sumando, para el mismo
  nombre de médico, sus 3 posibles sedes (igual criterio que Pacientes
  Únicos total: suma simple, no dedup de paciente cruzando sede).
  ============================================================================
*/

function buildDoctoresMetric(rows) {
  const bySedeDoc = {};
  for (const [sede, prof, mesNumRaw, , ingresoRaw, atRaw, pacRaw] of rows) {
    if (!SEDES.includes(sede) || !prof) continue;
    const mesNum = Number(mesNumRaw);
    if (mesNum < 1 || mesNum > 12) continue;
    const key = sede + "||" + prof;
    bySedeDoc[key] = bySedeDoc[key] || { sede, prof, ingreso: Array(12).fill(0), atenciones: Array(12).fill(0), pacientes: Array(12).fill(0) };
    bySedeDoc[key].ingreso[mesNum-1] += num(ingresoRaw);
    bySedeDoc[key].atenciones[mesNum-1] += num(atRaw);
    bySedeDoc[key].pacientes[mesNum-1] += num(pacRaw);
  }
  const nHist = MES_VIGENTE - 1;
  function mk(){ return { ingreso:{hist:Array(nHist).fill(0),actual:0}, atenciones:{hist:Array(nHist).fill(0),actual:0}, pacientes:{hist:Array(nHist).fill(0),actual:0} }; }
  const out = { total: {}, CDMX: {}, GDL: {}, MTP: {} };
  for (const key of Object.keys(bySedeDoc)) {
    const d = bySedeDoc[key];
    const entry = {
      ingreso: { hist: d.ingreso.slice(0,nHist).map(v=>Math.round(v)), actual: Math.round(d.ingreso[MES_VIGENTE-1]) },
      atenciones: { hist: d.atenciones.slice(0,nHist), actual: d.atenciones[MES_VIGENTE-1] },
      pacientes: { hist: d.pacientes.slice(0,nHist), actual: d.pacientes[MES_VIGENTE-1] },
    };
    out[d.sede][d.prof] = entry;
    out.total[d.prof] = out.total[d.prof] || mk();
    for (const metric of ["ingreso","atenciones","pacientes"]) {
      for (let i=0;i<nHist;i++) out.total[d.prof][metric].hist[i] += entry[metric].hist[i];
      out.total[d.prof][metric].actual += entry[metric].actual;
    }
  }
  return out;
}

async function fetchLiveDoctores() {
  const rows = await fetchSheetJson("PorMedico");
  return buildDoctoresMetric(rows);
}

/**
 * Mezcla los datos en vivo (si el fetch funciona) sobre window.DATA, que ya
 * trae los valores del último corte como respaldo (fallback).
 */
async function loadLiveDataIntoDashboard() {
  // Se autodetecta MES_VIGENTE ANTES que cualquier otro fetch (todos los
  // builders de abajo lo leen como variable global), para que el primer
  // render ya arranque en el último mes con datos reales y no en el default
  // de Agosto. Si falla (sin conexión), se queda en el default y el selector
  // de mes de la UI lo puede corregir a mano.
  try {
    const [preRows, baseRows] = await Promise.all([
      fetchSheetJson("ConceptosMensual"),
      fetchSheetJson("Base"),
    ]);
    const mesConceptos = detectarMesVigente(buildConceptosMensualMetric(preRows));
    const mesBase = detectarMesVigenteBase(baseRows, ANIO_VIGENTE);
    // Nunca adelantar el mes vigente más allá de lo que "Base" (Evolutivo
    // 2026, fuente de los KPIs principales de Ingresos/Servicios) ya tiene
    // real. Si Conceptos ya trae un mes nuevo pero Base todavía no se
    // actualizó ese mes, nos quedamos en el último mes que Base sí tiene,
    // para no mostrar $0 en los KPIs mientras Marite termina de actualizar
    // Base. El selector de mes de la UI siempre permite adelantarlo a mano.
    MES_VIGENTE = mesBase > 0 ? Math.min(mesConceptos, mesBase) : mesConceptos;
  } catch (e) {
    console.warn("No se pudo autodetectar el mes vigente, usando default:", e);
  }
  // Se guarda UNA sola vez el mes con el que arrancó el tablero (autodetectado
  // arriba, o el default si falló) — es el mes al que corresponden los
  // Highlights redactados a mano en data.js. buildServicios() en index.html
  // lo compara contra el mes que el selector tenga elegido en cada momento:
  // si coinciden, muestra los Highlights curados; si no, arma unos
  // automáticos a partir de los datos de ese otro mes (ver buildHighlightsAuto).
  window.MES_CORTE_ORIGINAL = MES_VIGENTE;
  syncMesesHistYActual();

  // ARREGLO (sep-2026): antes estas 6 secciones se pedían una por una con
  // "await" en fila -- cada llamada a Apps Script tarda ~2-3s (a veces más
  // en frío), así que la carga completa tomaba 10-20+ segundos, Y la página
  // no mostraba NINGÚN aviso de "cargando" mientras tanto (ver banner en
  // index.html), por lo que el tablero parecía "no cargar" cuando en
  // realidad seguía esperando. Ahora se piden las 6 en paralelo con
  // Promise.allSettled: el tiempo total baja al de la más lenta de las 6 (no
  // la suma de las 6), y cada una sigue teniendo su propio fallback
  // independiente si falla (igual que antes).
  const [ingresosR, operativosR, hubspotR, conceptosR, doctoresR, metasR] = await Promise.allSettled([
    fetchLiveIngresos(),
    fetchLiveOperativos(),
    fetchLiveHubspot(),
    fetchLiveConceptosYSubrogacion(),
    fetchLiveDoctores(),
    fetchLiveMetas(),
  ]);

  if (ingresosR.status === "fulfilled") {
    const live = ingresosR.value;
    window.DATA.total.ingresos = live.totalIngresos;
    for (const code of Object.keys(live.sedesOut)) {
      window.DATA.sedes[code].ingresos = live.sedesOut[code].ingresos;
    }
    window.DATA.servicios = live.serviciosOut;
    window.DATA._liveOk = true;
  } else {
    window.DATA._liveOk = false;
    window.DATA._liveError = String(ingresosR.reason?.message || ingresosR.reason);
    console.warn("No se pudo cargar Ingresos/Servicios en vivo desde Sheets, usando último valor guardado:", ingresosR.reason);
  }

  if (operativosR.status === "fulfilled") {
    const op = operativosR.value;
    window.DATA.total.atenciones = { ...window.DATA.total.atenciones, ...op.atenciones.total };
    window.DATA.total.pacientes = { ...window.DATA.total.pacientes, ...op.pacientes.total };
    window.DATA.total.consultas = { ...window.DATA.total.consultas, ...op.consultas.total };
    for (const code of SEDES) {
      window.DATA.sedes[code].atenciones = { ...window.DATA.sedes[code].atenciones, ...op.atenciones[code] };
      window.DATA.sedes[code].pacientes = { ...window.DATA.sedes[code].pacientes, ...op.pacientes[code] };
      window.DATA.sedes[code].consultas = { ...window.DATA.sedes[code].consultas, ...op.consultas[code] };
    }
    window.DATA.consultas_ranking = op.ranking;
    window.DATA._liveOkOperativos = true;
  } else {
    window.DATA._liveOkOperativos = false;
    window.DATA._liveErrorOperativos = String(operativosR.reason?.message || operativosR.reason);
    console.warn("No se pudo cargar Atenciones/Pacientes/Consultas en vivo desde Sheets, usando último valor guardado:", operativosR.reason);
  }

  if (hubspotR.status === "fulfilled") {
    window.DATA.hubspot = { ...window.DATA.hubspot, ...hubspotR.value };
    window.DATA._liveOkHubspot = true;
  } else {
    window.DATA._liveOkHubspot = false;
    window.DATA._liveErrorHubspot = String(hubspotR.reason?.message || hubspotR.reason);
    console.warn("No se pudo cargar HubSpot en vivo desde Sheets, usando último valor guardado:", hubspotR.reason);
  }

  if (conceptosR.status === "fulfilled") {
    const cs = conceptosR.value;
    window.DATA.conceptos = cs.conceptos;
    window.DATA.subrogacion = cs.subrogacion;
    window.DATA.conceptosMensual = cs.conceptosMensual;
    window.DATA.conceptosHier = cs.conceptosHier;
    window.DATA.conceptosPorMedico = cs.conceptosPorMedico;
    window.DATA._liveOkConceptos = true;
  } else {
    window.DATA._liveOkConceptos = false;
    window.DATA._liveErrorConceptos = String(conceptosR.reason?.message || conceptosR.reason);
    console.warn("No se pudo cargar Conceptos/Subrogación en vivo desde Sheets, usando último valor guardado:", conceptosR.reason);
  }

  if (doctoresR.status === "fulfilled") {
    window.DATA.doctores = doctoresR.value;
    window.DATA._liveOkDoctores = true;
  } else {
    window.DATA._liveOkDoctores = false;
    window.DATA._liveErrorDoctores = String(doctoresR.reason?.message || doctoresR.reason);
    console.warn("No se pudo cargar Por médico en vivo desde Sheets:", doctoresR.reason);
  }

  // Metas es opcional (hoja nueva, se llena poco a poco por sede/mes): si
  // falla o todavía no tiene datos, la gráfica de Ingresos simplemente no
  // dibuja la línea de meta — no rompe nada más del dashboard.
  if (metasR.status === "fulfilled" && metasR.value._hasData) {
    window.DATA.total.meta = metasR.value.total;
    for (const code of SEDES) window.DATA.sedes[code].meta = metasR.value[code];
  } else if (metasR.status === "rejected") {
    console.warn("No se pudo cargar Metas en vivo desde Sheets (opcional, sin fallback):", metasR.reason);
  }
}

/**
 * Recalcula TODO el tablero a partir de las filas ya cacheadas en _rawCache
 * (sin volver a llamar a Google Sheets) para el MES_VIGENTE actual. La usa
 * changeMesVigente() cuando el selector de mes (Ene-Dic) cambia — cada hoja
 * que no se haya podido cargar todavía simplemente se salta (deja lo que ya
 * había en window.DATA), igual que loadLiveDataIntoDashboard.
 */
function rebuildAllFromCache() {
  syncMesesHistYActual();
  if (_rawCache["Base"]) {
    const live = buildIngresosMetric(_rawCache["Base"], ANIO_VIGENTE);
    window.DATA.total.ingresos = live.totalIngresos;
    for (const code of Object.keys(live.sedesOut)) {
      window.DATA.sedes[code].ingresos = live.sedesOut[code].ingresos;
    }
    window.DATA.servicios = live.serviciosOut;
  }

  if (_rawCache["Atenciones"] || _rawCache["Pacientes"] || _rawCache["Consultas"]) {
    const ingresosProyPesos = getIngresosProyPesosPorSede();
    const atenciones = buildMonthlyRealMetric(_rawCache["Atenciones"] || [], ANIO_VIGENTE, true, null, ingresosProyPesos);
    const pacientes = buildMonthlyRealMetric(_rawCache["Pacientes"] || [], ANIO_VIGENTE, false, atenciones);
    const consultas = buildConsultasMetric(_rawCache["Consultas"] || []);
    window.DATA.total.atenciones = { ...window.DATA.total.atenciones, ...atenciones.total };
    window.DATA.total.pacientes = { ...window.DATA.total.pacientes, ...pacientes.total };
    window.DATA.total.consultas = { ...window.DATA.total.consultas, ...consultas.total };
    for (const code of SEDES) {
      window.DATA.sedes[code].atenciones = { ...window.DATA.sedes[code].atenciones, ...atenciones[code] };
      window.DATA.sedes[code].pacientes = { ...window.DATA.sedes[code].pacientes, ...pacientes[code] };
      window.DATA.sedes[code].consultas = { ...window.DATA.sedes[code].consultas, ...consultas[code] };
    }
  }
  if (_rawCache["ConsultasRankingLive"]) {
    window.DATA.consultas_ranking = buildRankingFromCache();
  }

  // HubSpot no tiene fuente 2025 (pipeline "Interesa2" solo se ha estado
  // subiendo para 2026) — con ANIO_VIGENTE=2025 se deja todo en 0 en vez de
  // mostrar los números de 2026 disfrazados de 2025 (ver nota junto a
  // ANIO_VIGENTE arriba; instrucción explícita: "Hubspot no hay información,
  // dejalo en 0").
  if (ANIO_VIGENTE !== 2026) {
    const vacio = { hist: [], actual: 0 };
    window.DATA.hubspot = {
      ...window.DATA.hubspot,
      leads: { ...vacio }, citas: { ...vacio }, conversion_pct: { ...vacio },
      conversion_por_sede: {}, cohortes: [],
      _sinDatosEsteAnio: true,
    };
  } else if (_rawCache["Hubspot"]) {
    const base = buildHubspotMetric(_rawCache["Hubspot"]);
    window.DATA.hubspot = {
      ...window.DATA.hubspot, ...base,
      conversion_por_sede: _rawCache["HubspotSedeMensual"] ? buildHubspotSedeMensualMetric(_rawCache["HubspotSedeMensual"]) : (_rawCache["HubspotSede"] ? buildHubspotSedeMetric(_rawCache["HubspotSede"]) : (window.DATA.hubspot || {}).conversion_por_sede), // 22-dic-2026: antes solo miraba la hoja vieja "HubspotSede" y dejaba las gráficas por sede con el dato de la visita anterior tras el refresco en segundo plano
      cohortes: _rawCache["HubspotCohortes"] ? buildHubspotCohortes(_rawCache["HubspotCohortes"]) : (window.DATA.hubspot || {}).cohortes,
      _sinDatosEsteAnio: false,
    };
  }

  if (_rawCache["ConceptosMensual"]) {
    const conceptosMensual = buildConceptosMensualMetric(_rawCache["ConceptosMensual"]);
    const conceptosHier = _rawCache["ConceptosHier"] ? buildConceptosHierMetric(_rawCache["ConceptosHier"]) : window.DATA.conceptosHier;
    window.DATA.conceptosMensual = conceptosMensual;
    window.DATA.conceptosHier = conceptosHier;
    window.DATA.conceptos = computeConceptosView(conceptosMensual, conceptosHier);
  }
  if (_rawCache["SubrogacionPacientes"]) {
    window.DATA.subrogacion = buildSubrogacionMetric(_rawCache["SubrogacionPacientes"]);
  }
  if (_rawCache["ConceptosPorMedico"]) {
    window.DATA.conceptosPorMedico = buildConceptosPorMedicoMetric(_rawCache["ConceptosPorMedico"]);
  }
  if (_rawCache["PorMedico"]) {
    window.DATA.doctores = buildDoctoresMetric(_rawCache["PorMedico"]);
  }
  if (_rawCache["Metas"]) {
    const metas = buildMonthlyMetaMetric(_rawCache["Metas"]);
    if (metas._hasData) {
      window.DATA.total.meta = metas.total;
      for (const code of SEDES) window.DATA.sedes[code].meta = metas[code];
    }
  }
}

/**
 * Punto de entrada del selector de mes (Ene-Dic) en index.html. Cambia
 * MES_VIGENTE, recalcula todo desde la cache y vuelve a dibujar el tablero.
 * Ningún panel cuya hoja fuente todavía no tenga ese mes cargado va a
 * tronar — simplemente muestra 0 / "sin venta" para ese mes, como cualquier
 * otro mes sin datos.
 */
function changeMesVigente(nuevoMes) {
  MES_VIGENTE = nuevoMes;
  rebuildAllFromCache();
  if (typeof renderAll === "function") renderAll();
}
window.changeMesVigente = changeMesVigente;
window.getMesVigente = () => MES_VIGENTE;
window.MESES_12 = MESES_12;

/**
 * Punto de entrada del selector de año (2025/2026) GLOBAL, en la barra de
 * filtros de arriba (junto a Sede/Periodo/Mes Vigente). Afecta TODO el
 * tablero (ver nota junto a ANIO_VIGENTE arriba) — recalcula desde
 * _rawCache (todas las hojas relevantes ya se piden en ambos años desde el
 * primer load, no vuelve a pedirle nada a Sheets) y vuelve a dibujar todo el
 * tablero, igual que changeMesVigente.
 */
function changeAnioVigente(nuevoAnio) {
  ANIO_VIGENTE = Number(nuevoAnio);
  rebuildAllFromCache();
  if (typeof renderAll === "function") renderAll();
}
window.changeAnioVigente = changeAnioVigente;
window.getAnioVigente = () => ANIO_VIGENTE;

/**
 * (13-nov-2026) Serie mensual REAL (12 meses) del año anterior a ANIO_VIGENTE, para la vista
 * Año (2025 vs 2026). key: "ingresos" (MDP, suma de servicios de Base) | "atenciones" |
 * "pacientes" | "consultas" (real). scope: "total" (CDMX+GDL+MTP) o código de sede.
 * Devuelve null si la hoja no tiene filas de ese año (nunca se inventa).
 */
window.getPrevYearMonthly = function (scope, key) {
  const prev = ANIO_VIGENTE - 1;
  const out = new Array(12).fill(0);
  let any = false;
  const okSede = (code) => SEDES.includes(code) && (scope === "total" || !scope || code === scope);
  if (key === "ingresos") {
    const rows = _rawCache["Base"];
    if (!rows) return null;
    for (const r of rows) {
      const [sede, serv, mesNumRaw, , realRaw, , , , anioRaw] = r;
      if (!sede || !serv || serv === "Sin clasificar" || !(serv in SERVICIO_LABEL)) continue;
      const fa = (anioRaw !== "" && anioRaw != null) ? Number(anioRaw) : ANIO_VIGENTE;
      if (fa !== prev) continue;
      const code = SEDE_CODE[sede];
      if (!code || !okSede(code)) continue;
      const m = Number(mesNumRaw);
      if (m >= 1 && m <= 12) { out[m - 1] += num(realRaw) / 1e6; any = true; }
    }
  } else {
    const hoja = { atenciones: "Atenciones", pacientes: "Pacientes", consultas: "Consultas" }[key];
    const rows = hoja && _rawCache[hoja];
    if (!rows) return null;
    const idxAnio = key === "consultas" ? 5 : 4;
    for (const r of rows) {
      const sede = r[0];
      if (!okSede(sede)) continue;
      if (anioDeFila(r[idxAnio]) !== prev) continue;
      const m = Number(r[1]);
      if (m >= 1 && m <= 12) { out[m - 1] += num(r[3]); any = true; }
    }
  }
  return any ? out : null;
};

/**
 * Las gráficas "Evolutivo con proyección" (buildSeries() en index.html)
 * arman sus labels con [...D.meses_hist, D.mes_actual, "Proy."] — esos dos
 * campos venían fijos en data.js (Ene-Jul / "Ago") y nunca se recalculaban
 * al cambiar MES_VIGENTE, por lo que al pasar a septiembre las labels (9)
 * dejaban de cuadrar con los values (10) y Chart.js recortaba la última
 * barra: la etiqueta "Proy." terminaba mostrando el valor REAL del mes en
 * vez de la proyección. Se recalculan aquí para que labels y values de
 * buildSeries() siempre queden alineados, sin importar el mes vigente.
 */
function syncMesesHistYActual() {
  window.DATA.meses_hist = MESES_12.slice(0, MES_VIGENTE - 1);
  window.DATA.mes_actual = MESES_12[MES_VIGENTE - 1];
}
window.syncMesesHistYActual = syncMesesHistYActual;

/*
  ============================================================================
  HUBSPOT — DEALS POR MECANISMO DE CONVERSIÓN (LT conversion) — 20-oct-2026
  ============================================================================
  Pedido de Jorge/Bru: desglose de deals (pipeline "Interesa2") por la propiedad
  lt_conversion_mechanism (Typeform, WhatsApp, LunaCal...). Hay un valor por
  formulario, así que se agrupa: Typeform = todo lo que empieza con "typeform -",
  Partial typeform = todo lo que empieza con "partial typeform"; "Otros" = resto
  de valores; "(Sin valor)" = deals sin mecanismo.

  Fuente: hoja "HubspotMecanismo" (Mecanismo, MesNum, MesLabel, Leads, Citas;
  Leads = deals creados en el mes, Citas = deals con Fecha_CitaAgendada_Int2 en
  el mes). El Apps Script solo deja leer hojas de su lista, así que esas filas
  se espejan por fórmula (ARRAYFORMULA) al final de "HubspotSedeMensual" con
  Sede = nombre del mecanismo; buildHubspotSedeMensualMetric ignora toda fila
  cuyo Sede no sea CDMX/GDL/MTP, así que no afecta nada más. Si esa hoja aún no
  trae esas filas (caché vieja), se usa MEC_RESPALDO (corte 2-nov).
  La sección se inyecta en el DOM antes de "Consultas: evolutivo y agenda" (no
  hace falta tocar index.html) y se redibuja en cada renderAll().
  ============================================================================
*/
const MEC_ORDEN = ["WhatsApp ATOM", "WhatsApp ATOM bubble", "Typeform", "Partial typeform", "LunaCal", "Instagram DM", "(Sin valor)", "Otros"];
const MEC_COLOR = {
  "WhatsApp ATOM": "#0F766E", "WhatsApp ATOM bubble": "#6FBDB3", "Typeform": "#7096B0", "Partial typeform": "#B5CAD9",
  "LunaCal": "#B45309", "Instagram DM": "#D46A93", "(Sin valor)": "#C9CDD3", "Otros": "#8B8F97",
};
const MEC_MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const MEC_RESPALDO = [["WhatsApp ATOM",1,"Ene",178,77],["WhatsApp ATOM",2,"Feb",136,62],["WhatsApp ATOM",3,"Mar",94,51],["WhatsApp ATOM",4,"Abr",153,86],["WhatsApp ATOM",5,"May",738,119],["WhatsApp ATOM",6,"Jun",589,112],["WhatsApp ATOM",7,"Jul",462,131],["WhatsApp ATOM",8,"Ago",455,135],["WhatsApp ATOM",9,"Sep",563,105],["WhatsApp ATOM",10,"Oct",578,103],["WhatsApp ATOM",11,"Nov",33,5],["WhatsApp ATOM bubble",1,"Ene",0,0],["WhatsApp ATOM bubble",2,"Feb",0,0],["WhatsApp ATOM bubble",3,"Mar",0,0],["WhatsApp ATOM bubble",4,"Abr",0,0],["WhatsApp ATOM bubble",5,"May",53,5],["WhatsApp ATOM bubble",6,"Jun",169,25],["WhatsApp ATOM bubble",7,"Jul",384,56],["WhatsApp ATOM bubble",8,"Ago",613,95],["WhatsApp ATOM bubble",9,"Sep",612,85],["WhatsApp ATOM bubble",10,"Oct",395,78],["WhatsApp ATOM bubble",11,"Nov",12,1],["Typeform",1,"Ene",492,31],["Typeform",2,"Feb",686,54],["Typeform",3,"Mar",668,83],["Typeform",4,"Abr",578,70],["Typeform",5,"May",457,66],["Typeform",6,"Jun",237,30],["Typeform",7,"Jul",234,44],["Typeform",8,"Ago",154,31],["Typeform",9,"Sep",87,21],["Typeform",10,"Oct",72,20],["Typeform",11,"Nov",5,1],["Partial typeform",1,"Ene",0,0],["Partial typeform",2,"Feb",4,2],["Partial typeform",3,"Mar",14,8],["Partial typeform",4,"Abr",10,4],["Partial typeform",5,"May",255,23],["Partial typeform",6,"Jun",219,18],["Partial typeform",7,"Jul",240,28],["Partial typeform",8,"Ago",451,58],["Partial typeform",9,"Sep",535,56],["Partial typeform",10,"Oct",519,57],["Partial typeform",11,"Nov",19,2],["LunaCal",1,"Ene",80,48],["LunaCal",2,"Feb",177,66],["LunaCal",3,"Mar",199,135],["LunaCal",4,"Abr",211,123],["LunaCal",5,"May",187,105],["LunaCal",6,"Jun",132,71],["LunaCal",7,"Jul",142,89],["LunaCal",8,"Ago",196,134],["LunaCal",9,"Sep",200,164],["LunaCal",10,"Oct",246,215],["LunaCal",11,"Nov",17,15],["Instagram DM",1,"Ene",0,0],["Instagram DM",2,"Feb",0,0],["Instagram DM",3,"Mar",0,0],["Instagram DM",4,"Abr",0,0],["Instagram DM",5,"May",0,0],["Instagram DM",6,"Jun",0,0],["Instagram DM",7,"Jul",0,0],["Instagram DM",8,"Ago",0,0],["Instagram DM",9,"Sep",61,1],["Instagram DM",10,"Oct",196,4],["Instagram DM",11,"Nov",14,1],["(Sin valor)",1,"Ene",83,32],["(Sin valor)",2,"Feb",56,46],["(Sin valor)",3,"Mar",45,41],["(Sin valor)",4,"Abr",47,45],["(Sin valor)",5,"May",62,49],["(Sin valor)",6,"Jun",85,57],["(Sin valor)",7,"Jul",70,69],["(Sin valor)",8,"Ago",41,38],["(Sin valor)",9,"Sep",28,27],["(Sin valor)",10,"Oct",30,28],["(Sin valor)",11,"Nov",3,2],["Otros",1,"Ene",0,0],["Otros",2,"Feb",0,0],["Otros",3,"Mar",0,0],["Otros",4,"Abr",0,0],["Otros",5,"May",0,0],["Otros",6,"Jun",4,2],["Otros",7,"Jul",1,1],["Otros",8,"Ago",11,10],["Otros",9,"Sep",9,9],["Otros",10,"Oct",21,9],["Otros",11,"Nov",0,0]]; // [Mecanismo, MesNum, MesLabel, Leads, Citas] — corte 2-nov-2026 (nov parcial)

function mecScopeClave() {
  const sc = (typeof currentScope !== "undefined") ? currentScope : "total";
  return (sc === "CDMX" || sc === "GDL" || sc === "MTP") ? sc : "ALL";
}

function mecDatos() {
  const clave = mecScopeClave();
  const E = (typeof window !== "undefined") ? window.MEC_SEDE : null;
  // Fuente principal: consulta directa a HubSpot por sede (data_mec.js, corte 29-nov). Si no está, se usa la hoja / respaldo (solo compañía completa).
  if (E && E[clave]) {
    const leads = {}, citas = {};
    for (const g of MEC_ORDEN) {
      leads[g] = Array(12).fill(0); citas[g] = Array(12).fill(0);
      (E[clave].leads[g] || []).forEach((v, k) => { leads[g][k] = v; });
      (E[clave].citas[g] || []).forEach((v, k) => { citas[g][k] = v; });
    }
    let ult = 0;
    for (let m = 0; m < 12; m++) if (MEC_ORDEN.some(g => leads[g][m] > 0)) ult = m + 1;
    // deals sin clínica asignada (Pendiente / vacío) = compañía − suma de sedes; solo aplica a la vista de una sede
    let sinSede = 0;
    if (clave !== "ALL" && E.ALL) {
      for (const g of MEC_ORDEN) {
        const a = E.ALL.leads[g] || [];
        for (let m = 0; m < ult; m++) sinSede += (a[m] || 0);
      }
      for (const g of MEC_ORDEN) for (const sc of ["CDMX", "GDL", "MTP"]) {
        const a = (E[sc] && E[sc].leads[g]) || [];
        for (let m = 0; m < ult; m++) sinSede -= (a[m] || 0);
      }
    }
    return { leads, citas, ult, fuente: E.fuente + ", corte " + E.corte.slice(8) + "-" + ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"][(+E.corte.slice(5, 7) || 12) - 1], clave, sinSede };
  }
  const crudo = _rawCache["HubspotSedeMensual"];
  let filas = [];
  if (Array.isArray(crudo)) {
    for (const r of crudo) {
      if (r && MEC_ORDEN.indexOf(r[2]) !== -1) filas.push([r[2], Number(r[0]), r[1], num(r[3]), num(r[4])]);
    }
  }
  const fuente = filas.length ? "Google Sheets" : "respaldo estático (26-oct)";
  if (!filas.length) filas = MEC_RESPALDO;
  const leads = {}, citas = {};
  for (const g of MEC_ORDEN) { leads[g] = Array(12).fill(0); citas[g] = Array(12).fill(0); }
  for (const [g, m, , l, c] of filas) {
    if (!leads[g] || !(m >= 1 && m <= 12)) continue;
    leads[g][m - 1] += l; citas[g][m - 1] += c;
  }
  let ult = 0;
  for (let m = 0; m < 12; m++) if (MEC_ORDEN.some(g => leads[g][m] > 0)) ult = m + 1;
  return { leads, citas, ult, fuente, clave: "ALL", sinSede: 0 };
}

function mecFmt(n) { return Math.round(n).toLocaleString("es-MX"); }
function mecPct(n, base, dec) { return base ? (n / base * 100).toFixed(dec || 0) + "%" : "—"; }

function buildHubspotMecanismo() {
  const ancla = document.getElementById("consultas-section");
  if (!ancla || typeof Chart === "undefined") return;
  const D = mecDatos();
  if (!D.ult) return;
  const mes = D.ult, i = mes - 1, ant = i - 1;
  const parcial = (mes === MES_VIGENTE && typeof CORTE_HUBSPOT_DIA === "number" && CORTE_HUBSPOT_DIA < diasEnMes(MES_VIGENTE));
  const etqMes = MEC_MESES[i] + (parcial ? " (al " + CORTE_HUBSPOT_DIA + ")" : "");
  const totL = m => MEC_ORDEN.reduce((s, g) => s + D.leads[g][m], 0);
  const totC = m => MEC_ORDEN.reduce((s, g) => s + D.citas[g][m], 0);

  const scNombre = { CDMX: "CDMX", GDL: "Guadalajara", MTP: "Metepec" };
  const scSel = (typeof currentScope !== "undefined") ? currentScope : "total";
  const alcanceTxt = D.clave !== "ALL"
    ? "sede: " + scNombre[D.clave] + (D.clave === "CDMX" ? " (Ciudad de México + Benito Juárez)" : D.clave === "GDL" ? " (Guadalajara + Puerto Vallarta + Sahuayo)" : "") + " · cambia con el filtro de sede"
    : (scSel === "total" ? "todas las sedes (incluye deals sin clínica asignada) · cambia con el filtro de sede" : "vista compañía completa: esta vista no tiene desglose por sede");
  const sufSede = D.clave !== "ALL" ? " · " + scNombre[D.clave] : "";

  let cont = document.getElementById("mecanismo-section");
  if (!cont) {
    cont = document.createElement("div");
    cont.id = "mecanismo-section";
    const sub = ancla.previousElementSibling, tit = sub && sub.previousElementSibling;
    (tit || ancla).parentNode.insertBefore(cont, tit || ancla);
  }

  // --- tabla del mes más reciente: mezcla, citas y conversión
  let filasMes = "";
  for (const g of MEC_ORDEN) {
    const l = D.leads[g][i], c = D.citas[g][i];
    const mix = totL(i) ? l / totL(i) * 100 : 0, mixAnt = ant >= 0 && totL(ant) ? D.leads[g][ant] / totL(ant) * 100 : 0;
    const d = mix - mixAnt, dTxt = ant < 0 || (l === 0 && D.leads[g][ant] === 0) ? "—"
      : (Math.abs(d) < 0.5 ? "= 0 pp" : (d > 0 ? '<span class="up">▲ +' : '<span class="down">▼ ') + d.toFixed(0) + " pp</span>");
    filasMes += `<tr><td><span style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${MEC_COLOR[g]};margin-right:7px;"></span>${g}</td>
      <td class="num">${mecFmt(l)}</td><td class="num">${mix.toFixed(0)}%</td><td class="num">${mecFmt(c)}</td><td class="num">${mecPct(c, l)}</td><td class="num">${dTxt}</td></tr>`;
  }
  filasMes += `<tr style="font-weight:700;border-top:2px solid var(--border);"><td>Total</td><td class="num">${mecFmt(totL(i))}</td><td class="num">100%</td><td class="num">${mecFmt(totC(i))}</td><td class="num">${mecPct(totC(i), totL(i))}</td><td class="num"></td></tr>`;

  // --- tabla Ene..mes: deals por mecanismo
  let cab = "", cuerpo = "";
  for (let m = 0; m < mes; m++) cab += `<th class="num" style="text-align:right;">${MEC_MESES[m]}${m === i && parcial ? "*" : ""}</th>`;
  for (const g of MEC_ORDEN) {
    const tot = D.leads[g].slice(0, mes).reduce((a, b) => a + b, 0);
    if (!tot) continue;
    let tds = "";
    for (let m = 0; m < mes; m++) tds += `<td class="num"${m === i ? ' style="background:#F4F4F2;"' : ""}>${mecFmt(D.leads[g][m])}</td>`;
    cuerpo += `<tr><td>${g}</td>${tds}<td class="num" style="font-weight:700;">${mecFmt(tot)}</td></tr>`;
  }
  let tdsT = "", totAnio = 0;
  for (let m = 0; m < mes; m++) { tdsT += `<td class="num"${m === i ? ' style="background:#F4F4F2;"' : ""}>${mecFmt(totL(m))}</td>`; totAnio += totL(m); }
  cuerpo += `<tr style="font-weight:700;border-top:2px solid var(--border);"><td>Total</td>${tdsT}<td class="num">${mecFmt(totAnio)}</td></tr>`;

  cont.innerHTML = `
    <div class="section-title">HubSpot — Deals por mecanismo de conversión (LT conversion)</div>
    <p class="section-sub">Pipeline "Interesa2" · deals creados por mes según lt_conversion_mechanism · Typeform = todo "typeform -…", Partial typeform = todo "partial typeform…" · ${alcanceTxt}</p>
    <div class="grid-2">
      <div class="panel"><div class="panel-title">Deals por mecanismo — ${MEC_MESES[0]} a ${MEC_MESES[i]}${sufSede}</div>
        <div class="chart-box tall"><canvas id="chart-mecanismo"></canvas></div></div>
      <div class="panel"><div class="panel-title">Mezcla y conversión — ${etqMes}${sufSede}</div>
        <table><thead><tr><th>Mecanismo</th><th class="num" style="text-align:right;">Deals</th><th class="num" style="text-align:right;">Mezcla</th><th class="num" style="text-align:right;">Citas</th><th class="num" style="text-align:right;">Citas ÷ deals</th><th class="num" style="text-align:right;">Mezcla vs ${ant >= 0 ? MEC_MESES[ant] : "—"}</th></tr></thead><tbody>${filasMes}</tbody></table>
        <div style="font-size:11px; color:var(--axis); margin-top:8px; font-style:italic;">Citas = deals con cita agendada en el mes (fecha de agendamiento); deals = creados en el mes. No es una cohorte: leads recientes aún no completan su ventana de conversión${parcial ? ", y " + MEC_MESES[i] + " es parcial" : ""}.</div></div>
    </div>
    <div class="panel" style="margin-top:16px;"><div class="panel-title">Deals creados por mecanismo y mes — ${ANIO_VIGENTE}${sufSede}</div>
      <div class="scroll-table" style="margin-top:6px;"><table><thead><tr><th>Mecanismo</th>${cab}<th class="num" style="text-align:right;">Total</th></tr></thead><tbody>${cuerpo}</tbody></table></div>
      <div style="font-size:11px; color:var(--axis); margin-top:8px; font-style:italic;">${parcial ? "* Mes en curso, parcial al día " + CORTE_HUBSPOT_DIA + ". " : ""}"Otros" = llamada, aircall, referido, lead ads facebook, instagram, whatsapp, correo y otros valores sueltos. Fuente: ${D.fuente}.${D.clave !== "ALL" ? " Solo deals con clínica asignada a la sede; " + mecFmt(D.sinSede) + " deals Ene–" + MEC_MESES[i] + " sin clínica (Pendiente / vacío) aparecen únicamente en \"Todas las sedes\"." : ""} Puede diferir en pocos deals de la hoja "Hubspot" porque HubSpot cambia después del corte.</div></div>`;

  // --- gráfica apilada
  const id = "chart-mecanismo";
  if (typeof destroyChart === "function") destroyChart(id);
  const cv = document.getElementById(id);
  if (!cv) return;
  const labels = MEC_MESES.slice(0, mes).map((m, k) => k === i && parcial ? m + "*" : m);
  const conjuntos = MEC_ORDEN.filter(g => D.leads[g].slice(0, mes).some(v => v > 0)).map(g => ({
    label: g, data: D.leads[g].slice(0, mes), backgroundColor: MEC_COLOR[g], borderColor: "#FFFFFF", borderWidth: 1, borderRadius: 0, stack: "m",
  }));
  const mecTotales = {
    id: "mecTotales",
    afterDatasetsDraw(chart) {
      const { ctx } = chart;
      ctx.save();
      ctx.font = "700 11px Calibri, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "bottom"; ctx.fillStyle = COLORS.text;
      for (let m = 0; m < mes; m++) {
        let top = null;
        chart.data.datasets.forEach((ds, k) => { if (ds.data[m]) top = chart.getDatasetMeta(k).data[m]; });
        if (top) ctx.fillText(mecFmt(totL(m)), top.x, top.y - 4);
      }
      ctx.restore();
    },
  };
  const ch = new Chart(cv.getContext("2d"), {
    type: "bar", data: { labels, datasets: conjuntos }, plugins: [mecTotales],
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        stackedTotalLabels: false, // el plugin global del tablero suma solo los 2 primeros datasets; aquí se dibuja el total real (mecTotales)
        legend: { position: "bottom", labels: { boxWidth: 10, boxHeight: 10, font: { size: 11 } } },
        tooltip: { mode: "index", intersect: false, callbacks: {
          label: c => c.parsed.y ? ` ${c.dataset.label}: ${mecFmt(c.parsed.y)} (${mecPct(c.parsed.y, totL(c.dataIndex))})` : null,
          footer: its => its.length ? "Total: " + mecFmt(totL(its[0].dataIndex)) : "" } },
      },
      scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, beginAtZero: true, grid: { color: "#E5E5E2" }, ticks: { callback: v => mecFmt(v) } } },
    },
  });
  if (typeof charts !== "undefined") charts[id] = ch;
}
window.buildHubspotMecanismo = buildHubspotMecanismo;

// ---- Consultas: etiquetas y nota de la proyección (se aplica tras cada renderAll)
function ajustarConsultasProyUI() {
  const cont = document.getElementById("consultas-section");
  if (!cont) return;
  const sub = cont.previousElementSibling;
  let nota = document.getElementById("consultas-proy-nota");
  if (typeof currentScope !== "undefined" && (currentScope === "IECH" || currentScope === "CMV")) { // IECH (Obispado): consultas asistidas con su propio panel; solo se corrige "Real a la fecha" del KPI
    if (nota) nota.remove();
    try {
      if (typeof currentPeriod !== "undefined" && currentPeriod === "mes") {
        const rm = Number(monthlySeries(currentScope, "consultas").real);
        if (isFinite(rm)) document.querySelectorAll("#kpi-row .kpi-card").forEach(c => { const l = c.querySelector(".kpi-label"), sb = c.querySelector(".kpi-sub"); if (l && /Consultas/.test(l.textContent) && sb && /Real a la fecha/.test(sb.textContent)) sb.textContent = "Real a la fecha: " + Math.round(rm); });
      }
    } catch (_) {}
    return;
  }
  if (!consultasProyActiva()) { if (nota) nota.remove(); try { aplicarBJCerrado(); } catch (_) {} return; }
  if (sub && sub.classList.contains("section-sub")) {
    sub.textContent = "Consultas terminadas (real) + agenda pendiente × show rate + citas nuevas esperadas para completar el mes";
  }
  const sc = (typeof currentScope !== "undefined" && currentScope !== "total") ? currentScope : "total";
  const e = sc === "total" ? CONSULTAS_PROY.total : CONSULTAS_PROY.sedes[sc];
  if (!e) return;
  // KPI "Consultas": la línea "Real a la fecha" mostraba la proyección (real + agendado); se corrige con el real del mes (solo vista Mes).
  try {
    if (typeof currentPeriod !== "undefined" && currentPeriod === "mes") {
      const rm = Number(monthlySeries(sc, "consultas").real);
      if (isFinite(rm)) {
        document.querySelectorAll("#kpi-row .kpi-card").forEach(c => {
          const l = c.querySelector(".kpi-label"), sb = c.querySelector(".kpi-sub");
          if (l && /Consultas/.test(l.textContent) && sb && /Real a la fecha/.test(sb.textContent)) sb.textContent = "Real a la fecha: " + Math.round(rm);
        });
      }
    }
  } catch (_) {}
  const ch = typeof charts !== "undefined" && charts["chart-consultas-stack"];
  const modeloRitmo = CONSULTAS_PROY.modelo === "ritmo";
  if (modeloRitmo && sub && sub.classList.contains("section-sub")) {
    sub.textContent = "Consultas terminadas (real) + resto del mes proyectado por ritmo de días hábiles (sin agenda leída)";
  }
  if (modeloRitmo && ch && ch.data && ch.data.datasets && ch.data.datasets.length === 2 && ch.data.datasets[1].label === "Agendado") {
    ch.data.datasets[1].label = "Resto del mes (ritmo)"; ch.update("none");
  } else if (ch && ch.data && ch.data.datasets && ch.data.datasets.length === 2 && ch.data.datasets[1].label === "Agendado") {
    // Parte el segmento "Agendado" en dos colores: agenda ya agendada (× show rate) y citas nuevas esperadas.
    const ds1 = ch.data.datasets[1], n = ds1.data.length, k = n - 1;
    const agenTot = Number(ds1.data[k]) || 0;
    let realMes = NaN;
    try { realMes = Number(monthlySeries(sc, "consultas").real); } catch (_) {}
    if (!isFinite(realMes)) realMes = e.base - agenTot;
    const agenda = e.piso - realMes, nuevas = e.base - e.piso;
    // Solo se parte si el segmento coincide con el modelo (real + agenda × show rate + nuevas = base); si no, se deja como estaba.
    if (agenTot > 0 && agenda >= 0 && nuevas >= 0 && Math.abs(agenda + nuevas - agenTot) < 0.5) {
      const mk = v => ds1.data.map((_, i) => i === k ? v : 0);
      ds1.label = "Agendadas (× show rate " + CONSULTAS_PROY.showRateCorto + ")";
      ds1.data = mk(agenda);
      ds1.backgroundColor = COLORS.pink;
      ch.data.datasets.push({
        label: "Nuevas citas esperadas", data: mk(nuevas), backgroundColor: COLORS.teal,
        borderRadius: 4, maxBarThickness: ds1.maxBarThickness || 34, stack: ds1.stack || "s",
      });
      const rawOpt = ch.config.options || (ch.config.options = {});
      rawOpt.plugins = rawOpt.plugins || {};
      rawOpt.plugins.stackedTotalLabels = false; // el plugin global suma solo 2 datasets
      if (!window.__consTotReg && typeof Chart !== "undefined") {
        window.__consTotReg = true;
        Chart.register({
          id: "consultasTotales3",
          afterDatasetsDraw(c) {
            if (!c.canvas || c.canvas.id !== "chart-consultas-stack" || c.data.datasets.length < 3 || (c.options.plugins && c.options.plugins.claseMode)) return;
            const { ctx } = c; ctx.save();
            ctx.font = "700 11px Calibri, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "bottom"; ctx.fillStyle = "#1F2937";
            c.getDatasetMeta(0).data.forEach((bar, i) => {
              const tot = c.data.datasets.reduce((a, d) => a + (Number(d.data[i]) || 0), 0);
              if (!tot) return;
              let top = bar;
              for (let j = c.data.datasets.length - 1; j >= 0; j--) { if (Number(c.data.datasets[j].data[i])) { top = c.getDatasetMeta(j).data[i]; break; } }
              ctx.fillText(String(Math.round(tot)), top.x, top.y - 4);
            });
            ctx.restore();
          },
        });
      }
      let bjTxt = "";
      if (sc === "CDMX" && CONSULTAS_BJ.mes === CONSULTAS_PROY.mes && CONSULTAS_BJ.real > 0 && CONSULTAS_BJ.real <= realMes) {
        const ds0 = ch.data.datasets[0];
        ds0.label = "Real — Ciudad de México";
        ds0.data = ds0.data.map((v, i) => i === k ? v - CONSULTAS_BJ.real : v);
        ch.data.datasets.splice(1, 0, {
          label: "Real — Benito Juárez (Dra. Mónica)", data: ds0.data.map((_, i) => i === k ? CONSULTAS_BJ.real : 0),
          backgroundColor: COLORS.amber, borderRadius: 4, maxBarThickness: ds0.maxBarThickness || 34, stack: ds0.stack || "s",
        });
        bjTxt = ' (Ciudad de México <b style="color:var(--text)">' + Math.round(realMes - CONSULTAS_BJ.real) + '</b> · Benito Juárez <b style="color:var(--text)">' + CONSULTAS_BJ.real + '</b>)';
      }
      ch.update("none");
      const cap = ch.canvas.closest(".panel") && ch.canvas.closest(".panel").querySelector(".chart-box + div");
      if (cap && /Real MTD/.test(cap.textContent)) {
        cap.innerHTML = 'Real MTD: <b style="color:var(--text)">' + Math.round(realMes) + '</b>' + bjTxt + ' · Agendadas × show rate: <b style="color:var(--text)">' + Math.round(agenda) +
          '</b> · Nuevas citas esperadas: <b style="color:var(--text)">' + Math.round(nuevas) + '</b> · Proyección: <b style="color:var(--text)">' + Math.round(e.base) + '</b>';
      }
    } else {
      ds1.label = "Agenda + nuevas citas esperadas"; ch.update("none");
    }
  }
  if (!nota) {
    nota = document.createElement("p");
    nota.id = "consultas-proy-nota";
    nota.className = "section-sub";
    nota.style.cssText = "margin:10px 0 0;";
    cont.parentNode.insertBefore(nota, cont.nextSibling);
  }
  nota.innerHTML = modeloRitmo
    ? "<b>Proyección " + MESES_12[CONSULTAS_PROY.mes - 1] + " (" + (sc === "total" ? "total" : sc) + "): " + e.base + " consultas</b> · rango " + e.min + "–" + e.max +
      " · real al " + CONSULTAS_PROY.corte + "-" + MESES_12[CONSULTAS_PROY.mes - 1].toLowerCase() + ": " + e.piso + ". Primera proyección por ritmo (real + días hábiles equivalentes restantes × ritmo ago-oct); aún sin agenda leída. No incluye consultas fuera del grupo Primera Vez."
    : "<b>Proyección " + MESES_12[CONSULTAS_PROY.mes - 1] + " (" + (sc === "total" ? "total" : sc) + "): " + e.base + " consultas</b> · rango " + e.min + "–" + e.max +
      " · piso " + e.piso + " (real + agenda pendiente × show rate " + CONSULTAS_PROY.showRate + "). Corte " + CONSULTAS_PROY.corte + "-" + MESES_12[CONSULTAS_PROY.mes - 1].toLowerCase() + ". Modelo: real + agenda pendiente × show rate, más citas nuevas esperadas (la agenda de diciembre aún no madura) con factor estacional de diciembre (0.714 vs sep–nov) y días hábiles ponderados (24 y 31-dic medio día); rango = sensibilidad del factor estacional y del show rate (±). Proyección preliminar: se afina cada corte. No incluye consultas fuera del grupo Primera Vez.";
}

// Mes cerrado (nov-2026): parte el Real de CDMX en Ciudad de México + Benito Juárez (Dra. Mónica) en la gráfica de consultas, igual que en el mes en curso.
function aplicarBJCerrado() {
  if (ANIO_VIGENTE !== 2026 || MES_VIGENTE !== CONSULTAS_BJ.mes || !(CONSULTAS_BJ.real > 0)) return;
  const sc = (typeof currentScope !== "undefined") ? currentScope : "total";
  if (sc !== "CDMX") return;
  const ch = typeof charts !== "undefined" && charts["chart-consultas-stack"];
  if (!ch || !ch.data || !ch.data.datasets || ch.data.datasets.length !== 2) return;
  const ds0 = ch.data.datasets[0], k = ds0.data.length - 1;
  const realMes = Number(ds0.data[k]);
  if (!isFinite(realMes) || CONSULTAS_BJ.real > realMes) return;
  ds0.label = "Real — Ciudad de México";
  ds0.data = ds0.data.map((v, i) => i === k ? v - CONSULTAS_BJ.real : v);
  ch.data.datasets.splice(1, 0, {
    label: "Real — Benito Juárez (Dra. Mónica)", data: ds0.data.map((_, i) => i === k ? CONSULTAS_BJ.real : 0),
    backgroundColor: COLORS.amber, borderRadius: 4, maxBarThickness: ds0.maxBarThickness || 34, stack: ds0.stack || "s",
  });
  ch.update("none");
}
window.ajustarConsultasProyUI = ajustarConsultasProyUI;

// ---- CIERRE DE MES (2-nov-2026): quita del texto de la página lo que habla de proyección/agenda cuando el
// mes vigente ya está cerrado (index.html no se toca, así que se reescribe el texto tras cada renderAll).
function ajustarCierreUI() {
  // Color de las insignias de No show (Marite, 24-nov-2026): si el no show SUBE es malo (rojo); si BAJA es bueno (verde); sin cambio, neutro.
  for (const e of document.querySelectorAll("span.down, span.up, span.neutral")) {
    if (e.children.length) continue;
    const t = e.textContent.trim();
    if (!/No show/i.test(t)) continue;
    const m = t.match(/([+-]?\d+(?:\.\d+)?)\s*pts/);
    const d = m ? parseFloat(m[1]) : (t.startsWith("▲") ? 1 : t.startsWith("▼") ? -1 : 0);
    e.classList.remove("up", "down", "neutral"); e.style.color = "";
    if (d > 0.05) { e.classList.add("down"); e.style.color = "var(--red)"; }
    else if (d < -0.05) { e.classList.add("up"); }
    else { e.classList.add("neutral"); const t2 = t.replace(/^[▲▼]\s*/, ""); if (t2 !== t) e.textContent = t2; }
  }
  let cerrado = false;
  try { cerrado = ANIO_VIGENTE === 2026 && MES_VIGENTE === CORTE_MES && mesVigenteCerrado(MES_VIGENTE) && CORTE_REAL_DIA >= diasEnMes(MES_VIGENTE); } catch (_) {}
  if (!cerrado) return;
  const REEMPLAZOS = [
    [/ \+ proyecci[óo]n donde aplica/, " · mes cerrado, sin proyección"],
    [/Consultas: evolutivo y agenda/, "Consultas: evolutivo"],
    [/Consultas terminadas \(real\) \+ citas agendadas confirmadas para completar el mes/, "Consultas terminadas (real) del mes cerrado"],
    [/Real MTD: <b[^>]*>(\d+)<\/b>[^<]*(<b[^>]*>[^<]*<\/b>[^<]*)*/, "Real del mes (cerrado): <b>$1</b>"],
    [/Real MTD: (\d+) · Agendad[^·]*· Proyecci[óo]n: \d+/, "Real del mes (cerrado): $1"],
    [/^Evolutivo con proyección$/, "Evolutivo del mes"],
    [/Ingresos proyectados por servicio \(MDP\) del mes en curso/, "Ingresos por servicio (MDP) del mes vigente"],
  ];
  const hojas = [...document.querySelectorAll("body *")].filter(e => !["SCRIPT", "STYLE", "CANVAS", "SVG"].includes(e.tagName) && [...e.children].every(c => ["B", "SPAN", "I", "EM", "STRONG"].includes(c.tagName)));
  for (const e of hojas) {
    const h = e.innerHTML;
    if (!h || h.length > 600) continue;
    let nh = h;
    for (const [re, rep] of REEMPLAZOS) nh = nh.replace(re, rep);
    if (nh !== h) e.innerHTML = nh;
  }
  // Etiqueta "proy." junto a los KPI -> "cierre"
  for (const e of document.querySelectorAll("body *")) {
    if (e.children.length === 0 && e.textContent.trim() === "proy.") e.textContent = "cierre";
  }
}
window.ajustarCierreUI = ajustarCierreUI;

// ---- Ranking de consultas: octubre = proyección, nota y clic en el nombre -> evolutivo mensual
function serieRankingConsulta(nombre) {
  const codes = currentScope === "total" ? SEDES : [currentScope];
  const mk = rows => {
    const p = parseConsultasRankingRows(rows); const out = Array(12).fill(0); let hay = false;
    for (const c of codes) { const sr = p[c] && p[c][nombre]; if (sr) { hay = true; sr.forEach((v, i) => out[i] += v); } }
    return hay ? out : null;
  };
  const r26 = _rawCache["ConsultasRankingLive"], r25 = _rawCache["ConsultasRankingLive2025"];
  if (ANIO_VIGENTE === 2025) return { a: mk(r25 || []), ly: null };
  if (window.consultasClase && window.consultasClase !== "all" && typeof window.claseSerieConcepto === "function") return { a: window.claseSerieConcepto(currentScope, window.consultasClase, nombre), ly: null }; // filtro Fertilidad / Ginecología
  return { a: mk(aplicarOverrideVRepro(r26 || [])), ly: mk(r25 || []) };
}
// ---- Ingresos (cargos) por motivo de consulta: sirve para separar efecto precio de efecto volumen.
// Motivo del ranking (citas) -> conceptos de cobro de "ConceptosMensual" (regex sobre el nombre sin acentos, en minúsculas).
// Motivos sin concepto de cobro equivalente claro (IP's, gratis, materno fetal) no muestran ingresos.
const MOTIVO_COBRO = [
  ["check up ginecologico",          /^check ?up ginecolog/],
  ["check up integral",              /^check ?up integral/],
  ["fertility check up mujeres",     /^check ?up ?(fertilidad ?)?mujer/],
  ["fertility check up hombres",     /^check ?up ?(fertilidad ?)?(hombre|masculino)/],
  ["fertility check up parejas",     /^check ?up ?(fertilidad ?)?pareja/],
  ["consulta primera vez",           /^consulta (de )?primera vez( presencial)?( cdmx| gdl| met)?$|^consulta presencial|^consulta 14% off/],
  ["check-up somp",                  /^(consulta|cita) (de )?primera vez somp/],
  ["check-up sop",                   /^(consulta|cita) (de )?primera vez sop/],
  ["consulta primera vez online",    /^consulta (de )?primera vez (online|en linea)|^consulta online/],
  ["consulta obstetricia",           /^consulta obstetric/],
  ["consulta ginecologica",          /^consulta ginecolog/],
];
function _normTxt(t) { return String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim(); }
function cobroDeMotivo(nombre) {
  const rule = MOTIVO_COBRO.find(r => r[0] === _normTxt(nombre));
  const cm = window.DATA && window.DATA.conceptosMensual && window.DATA.conceptosMensual[currentScope];
  if (!rule || !cm) return null;
  const ing = Array(12).fill(0), at = Array(12).fill(0), conceptos = [];
  for (const [conc, ser] of Object.entries(cm)) {
    if (!rule[1].test(_normTxt(conc))) continue;
    conceptos.push(conc);
    for (let i = 0; i < 12; i++) { ing[i] += Number(ser.ingresos[i]) || 0; at[i] += Number(ser.atenciones[i]) || 0; }
  }
  return conceptos.length ? { ing, at, conceptos } : null;
}
function abrirEvolutivoConsulta(nombre) {
  const modal = document.getElementById("concept-modal");
  const title = document.getElementById("concept-modal-title");
  const body = document.getElementById("concept-modal-body");
  if (!modal || !title || !body) return;
  const { a } = serieRankingConsulta(nombre);
  const nM = MES_VIGENTE;
  const proy = ANIO_VIGENTE === 2026 && consultasProyActiva();
  title.textContent = "Consultas · " + nombre + (currentScope === "total" ? "" : " · " + currentScope);
  if (!a) { body.innerHTML = '<div class="unavailable" style="height:auto; padding:20px;">No hay histórico mensual disponible para este concepto en esta sede.</div>'; modal.style.display = "flex"; return; }
  const vals = a.slice(0, nM), cur = vals[nM - 1] || 0, lm = nM > 1 ? (vals[nM - 2] || 0) : 0;
  const u3 = vals.slice(Math.max(0, nM - 4), nM - 1), u3avg = u3.length ? u3.reduce((x, y) => x + y, 0) / u3.length : 0;
  const pct = (x, y) => y ? Math.round((x / y - 1) * 100) : null;
  const chip = (p, nom) => p === null ? '<span style="color:var(--axis);font-weight:700;">Nuevo</span>' :
    '<span style="color:' + (p >= 0 ? '#0F766E' : '#B45309') + ';font-weight:700;">' + (p >= 0 ? "▲ +" : "▼ ") + p + '% (' + (nom >= 0 ? "+" : "") + nom + ')</span>';
  const cobro = cobroDeMotivo(nombre);
  const K = v => "$" + Math.round((v || 0) / 1000).toLocaleString("es-MX") + "K";
  const P = v => "$" + Math.round(v || 0).toLocaleString("es-MX");
  let ingHtml = "";
  if (cobro) {
    const i0 = cobro.ing[nM - 1], iL = nM > 1 ? cobro.ing[nM - 2] : 0, a0 = cobro.at[nM - 1], aL = nM > 1 ? cobro.at[nM - 2] : 0;
    const t0 = a0 ? i0 / a0 : 0, tL = aL ? iL / aL : 0;
    ingHtml = '<div style="font-size:12px;color:var(--axis);margin-bottom:8px;">Ingresos ' + MESES_12[nM - 1] + ' (real al ' + CORTE_REAL_DIA + '): <b style="color:var(--text);">' + K(i0) + '</b> vs ' + MESES_12[nM - 2] + ' ' + K(iL) +
      ' · Cargos: <b style="color:var(--text);">' + a0 + '</b> vs ' + aL + ' · Ticket medio: <b style="color:var(--text);">' + P(t0) + '</b> vs ' + P(tL) + (tL ? ' ' + chip(pct(t0, tL), Math.round(t0 - tL)) : '') + '</div>';
  }
  body.innerHTML = '<div style="font-size:12px;color:var(--axis);margin-bottom:8px;">' + MESES_12[nM - 1] + (proy ? " (proyección)" : "") + ': <b style="color:var(--text);">' + cur + '</b> · vs LM ' + chip(pct(cur, lm), cur - lm) +
    (u3.length ? ' · vs U3M ' + chip(pct(cur, u3avg), Math.round(cur - u3avg)) : '') + '</div>' + ingHtml +
    '<div style="height:280px;"><canvas id="rank-evol-canvas"></canvas></div>' +
    '<div style="font-size:11px;color:var(--axis);margin-top:6px;">Barras: ' + (proy ? 'Oct = proyección (terminadas + agenda × show rate + citas nuevas esperadas); ' : '') + 'meses anteriores = consultas terminadas.' +
    (cobro ? ' Línea: ingresos facturados en miles de pesos ($K, sin IVA) de los conceptos «' + cobro.conceptos.join('», «') + '»; ' + MESES_12[nM - 1] + ' es real al corte (no proyectado). Ticket medio = ingresos ÷ cargos: si sube con cargos estables es precio; si cae es más descuento/promo.'
           : ' Este motivo no tiene un concepto de cobro equivalente claro, por eso no se muestra ingreso.') + '</div>';
  modal.style.display = "flex";
  const cv = document.getElementById("rank-evol-canvas");
  if (typeof charts !== "undefined" && charts["rank-evol"]) { try { charts["rank-evol"].destroy(); } catch (_) {} }
  const labels = MESES_12.slice(0, nM);
  const datasets = [{ type: "bar", label: "Consultas" + (proy ? " (" + MESES_12[nM - 1] + " = proyección)" : ""), data: vals, backgroundColor: vals.map((_, i) => i === nM - 1 ? COLORS.blue : COLORS.gray), borderRadius: 4, maxBarThickness: 34, order: 2, yAxisID: "y" }];
  const maxBar = Math.max(1, ...vals);
  let maxIng = 1;
  if (cobro) {
    const ingK = cobro.ing.slice(0, nM).map(v => Math.round(v / 100) / 10); // miles con 1 decimal
    maxIng = Math.max(1, ...ingK);
    datasets.push({ type: "line", label: "Ingresos ($ miles)", data: ingK, yAxisID: "y1", borderColor: COLORS.teal, backgroundColor: COLORS.teal, borderWidth: 2, pointRadius: 4, order: 1, fill: false, tension: 0,
      pointBackgroundColor: ingK.map((_, i) => i === nM - 1 ? "#FFFFFF" : COLORS.teal), pointBorderColor: COLORS.teal, pointBorderWidth: 2,
      segment: { borderDash: c => c.p1DataIndex === nM - 1 ? [4, 4] : undefined } });
  }
  const barLbl = { id: "rankEvolLbl", afterDatasetsDraw(c) {
    const { ctx } = c; ctx.save(); ctx.font = "700 11px Calibri, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "bottom"; ctx.fillStyle = "#1F2937";
    c.getDatasetMeta(0).data.forEach((b, i) => ctx.fillText(String(c.data.datasets[0].data[i]), b.x, b.y - 4));
    if (c.data.datasets[1]) { ctx.fillStyle = COLORS.teal; c.getDatasetMeta(1).data.forEach((pt, i) => ctx.fillText("$" + Number(c.data.datasets[1].data[i]).toLocaleString("es-MX", { maximumFractionDigits: 1 }) + "K", pt.x, pt.y - 7)); }
    ctx.restore(); } };
  charts["rank-evol"] = new Chart(cv.getContext("2d"), { data: { labels, datasets }, plugins: [barLbl],
    options: { responsive: true, maintainAspectRatio: false, layout: { padding: { top: 18 } },
      plugins: { legend: { display: !!cobro, position: "bottom", labels: { boxWidth: 10, font: { size: 11 } } },
        tooltip: { callbacks: { label: c => {
          if (c.dataset.yAxisID !== "y1") return c.dataset.label + ": " + c.parsed.y;
          const at = cobro.at[c.dataIndex], ing = cobro.ing[c.dataIndex];
          return "Ingresos: " + P(ing) + " · " + at + " cargos · ticket " + P(at ? ing / at : 0); } } } },
      scales: {
        // con ingresos: las barras ocupan la mitad de abajo y la línea la de arriba, para que no se encimen las etiquetas
        y: { display: false, beginAtZero: true, max: cobro ? maxBar * 2.2 : undefined, grace: cobro ? 0 : "20%" },
        y1: { display: false, position: "right", min: -maxIng * 1.15, max: maxIng * 1.15, grid: { drawOnChartArea: false } },
        x: { grid: { display: false }, ticks: { font: { size: 11 } } } } } });
}
window.abrirEvolutivoConsulta = abrirEvolutivoConsulta;
function engancharRankingClick() {
  const cv = document.getElementById("chart-ranking");
  if (!cv || cv.__rankClick) return;
  cv.__rankClick = true;
  const idxAt = ev => {
    const ch = typeof charts !== "undefined" && charts["chart-ranking"]; if (!ch || !ch.scales || !ch.scales.y) return -1;
    const r = cv.getBoundingClientRect(), y = ev.clientY - r.top, ca = ch.chartArea;
    if (y < ca.top || y > ca.bottom) return -1;
    const i = Math.round(ch.scales.y.getValueForPixel(y));
    return (i >= 0 && i < ch.data.labels.length) ? i : -1;
  };
  cv.addEventListener("mousemove", ev => { cv.style.cursor = idxAt(ev) >= 0 ? "pointer" : "default"; });
  cv.addEventListener("click", ev => { const i = idxAt(ev); if (i >= 0) { const ch = charts["chart-ranking"]; abrirEvolutivoConsulta((ch.$nombres || ch.data.labels)[i]); } });
}
function ajustarRankingUI() {
  const cv = document.getElementById("chart-ranking"); if (!cv) return;
  const panel = cv.closest(".panel"); if (!panel) return;
  const ch = typeof charts !== "undefined" && charts["chart-ranking"];
  if (ch && !ch.$nombres) { // marca cada concepto como clicable: "Nombre ▸"
    ch.$nombres = ch.data.labels.slice();
    ch.data.labels = ch.$nombres.map(n => n + "  ▸");
    ch.update("none");
  }
  const tot = ch ? ch.data.datasets[0].data.reduce((x, y) => x + (Number(y) || 0), 0) : 0;
  const proy = ANIO_VIGENTE === 2026 && consultasProyActiva();
  const t = panel.querySelector(".panel-title");
  if (t && proy && !/proyecci/i.test(t.textContent)) t.textContent += " (proyección)";
  let nota = document.getElementById("ranking-consultas-nota");
  if (!nota) { nota = document.createElement("div"); nota.id = "ranking-consultas-nota"; nota.style.cssText = "font-size:11.5px; color:var(--axis); margin-top:6px;"; cv.closest(".chart-box").insertAdjacentElement("afterend", nota); }
  nota.innerHTML = (proy ? "Suma del ranking = proyección del mes: <b style=\"color:var(--text)\">" + tot + "</b>. " : "Total del ranking: <b style=\"color:var(--text)\">" + tot + "</b>. ") +
    "vs LM = mes vs mes anterior completo. Haz clic en un concepto (▸) para ver su evolutivo mensual.";
}


// =====================================================================
// Conversión: consulta de primera vez / check-up de fertilidad → tratamiento
// Datos: data_conv.js (window.CONV_DATA, se regenera cada corte; si falta, la
// sección no aparece). Reacciona a los filtros globales del tablero: Sede,
// Periodo, Mes vigente y Año. Cohorte = pacientes cuya primera consulta de
// primera vez / check-up de fertilidad fue en ese mes. Tratamiento = primer
// ciclo FIV/captura, vitrificación, transferencia (prep. endometrial/
// descongelación) o IIU/coito programado posterior a la consulta; la donación
// de óvulos cuenta cuando inicia el ciclo de FIV. Pacientes con tratamiento
// previo a la consulta se excluyen.
// =====================================================================
let CONV_FALLO = false;
const CV_MES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const cvF = n => (n == null || isNaN(n)) ? "—" : Math.round(n).toLocaleString("es-MX");
const cvP = (n, d) => (n == null || isNaN(n)) ? "—" : Number(n).toFixed(d == null ? 1 : d) + "%";
const cvMesEtq = i => CV_MES[i % 12] + " " + String(2025 + Math.floor(i / 12)).slice(2);
function cvMediana(a) { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }

function cvModelo(S, D) {
  const coh = S.coh, cerr = D.meses.indexOf(D.cerrado), K = 12, pk = [];
  for (let k = 0; k <= K; k++) {
    let n = 0, s = 0;
    coh.forEach((c, i) => { if (i + k <= cerr) { n += c[1]; s += c[2][k]; } });
    pk.push(n ? s / n : 0);
  }
  const T = coh.length, total = T + 2, real = [], esp = [];
  for (let t = 0; t < total; t++) {
    let r = 0, e = 0;
    coh.forEach((c, i) => {
      const k = t - i;
      if (k >= 0 && k < c[2].length && t < T) r += c[2][k];
      if (k >= 0 && k <= K) e += c[1] * pk[k];
    });
    real.push(t < T ? r : null); esp.push(e);
  }
  return { pk, real, esp, T, cerr };
}

function buildConversion() {
  const ancla = document.getElementById("medicos-section");
  if (!ancla) return;
  if (!window.CONV_DATA) {
    if (CONV_FALLO || window.__convCargando) return;
    window.__convCargando = true;
    const s = document.createElement("script");
    s.src = "data_conv.js?v=" + Date.now();
    s.onload = () => { window.__convCargando = false; try { cvRender(); } catch (e) { console.warn("Sección conversión:", e); } };
    s.onerror = () => { window.__convCargando = false; CONV_FALLO = true; console.warn("data_conv.js no disponible: sección de conversión omitida"); };
    document.head.appendChild(s);
    return;
  }
  cvRender();
}
window.buildConversion = buildConversion;

// Sección Conversión (rediseño 30-nov-2026): se conservan el mapa de calor por mes de consulta y la tabla por médico;
// se quitaron las gráficas de ≤3 meses y real-vs-esperado y la tabla de derivaciones; se agregó "Tratamientos iniciados por mes de inicio"
// (coh[i][2] por diagonal + días de coh[i][6]). El origen consulta vs check-up requiere regenerar data_conv.js (no está guardado).
function cvRender() {
  const ancla = document.getElementById("medicos-section");
  if (!ancla || typeof Chart === "undefined" || !window.CONV_DATA) return;
  const D = window.CONV_DATA;
  const sede = (typeof currentScope !== "undefined" && currentScope !== "total") ? currentScope : "Total";
  const sedeTxt = sede === "Total" ? "todas las sedes" : sede;
  const S = D.scopes[sede], M = cvModelo(S, D);
  const Y = ANIO_VIGENTE, MV = MES_VIGENTE, per = (typeof currentPeriod !== "undefined") ? currentPeriod : "mes";

  // ---------- ventana de cohortes según Periodo / Mes / Año
  const base = (Y - 2025) * 12;
  let m1 = MV, m2 = MV, etqV;
  if (per === "anio") { m1 = 1; etqV = "Ene–" + CV_MES[MV - 1] + " " + Y; }
  else if (per === "trimestre") { const q = Math.floor((MV - 1) / 3); m1 = q * 3 + 1; m2 = q * 3 + 3; etqV = "T" + (q + 1) + " " + Y; }
  else etqV = CV_MES[MV - 1] + " " + Y;
  const i1 = base + m1 - 1, i2 = Math.min(base + m2 - 1, D.meses.length - 1);
  const enV = i => i >= i1 && i <= i2;
  const cohV = S.coh.filter((c, i) => enV(i));
  const sum = (arr, f) => arr.reduce((a, c) => a + f(c), 0);
  const N = sum(cohV, c => c[1]), td = sum(cohV, c => c[3]);
  const n90 = sum(cohV, c => c[4]), x90 = sum(cohV, c => c[5]);
  const dias = [].concat(...cohV.map(c => c[6])), med = cvMediana(dias), media = dias.length ? dias.reduce((a, b) => a + b, 0) / dias.length : null;
  const madura = n90 >= 30;

  // ---------- inicios reales vs esperados en la ventana
  const realV = M.real.reduce((a, v, t) => a + (enV(t) && v != null ? v : 0), 0);
  const espV = M.esp.reduce((a, v, t) => a + (enV(t) ? v : 0), 0);
  const cierreIdx = D.meses.length - 1;
  const diasMes = new Date(+D.corte.slice(0, 4), +D.corte.slice(5, 7), 0).getDate();
  const espCorte = M.esp.reduce((a, v, t) => a + (enV(t) ? (t === cierreIdx ? v * D.dia / diasMes : v) : 0), 0);
  const parcial = i2 >= cierreIdx;
  const dif = espCorte ? (realV / espCorte - 1) * 100 : null;
  const tk = (S.tk.Todos || [0, 0])[1];

  // ---------- tratamientos iniciados por mes de INICIO: de qué cohorte vienen y cuánto tardaron
  // coh[i][2][k] = pacientes de la cohorte i (mes de consulta) que iniciaron k meses después;
  // coh[i][6] = días consulta→inicio ordenados de menor a mayor (se reparten por orden entre los k).
  const nTm = D.meses.length, tm = [];
  for (let t = 0; t < nTm; t++) tm.push({ n: 0, lag: [0, 0, 0], d: [] });
  S.coh.forEach((c, i) => {
    let pos = 0;
    for (let k = 0; k < c[2].length; k++) {
      const n = c[2][k], t = i + k;
      for (let j = 0; j < n; j++) { if (t < nTm) tm[t].d.push(c[6][pos + j]); }
      if (t < nTm) { tm[t].n += n; tm[t].lag[k === 0 ? 0 : k <= 2 ? 1 : 2] += n; }
      pos += n;
    }
  });
  const labT = [], dtL = [[], [], []]; let filT = "", totN = 0, totD = [], totE = 0;
  for (let m = 0; m < 12; m++) {
    const t = base + m; if (t >= M.T + 2) break;
    const real = t < M.T, o = tm[t] || { n: 0, lag: [0, 0, 0], d: [] };
    const prom = o.d.length ? o.d.reduce((a, b) => a + b, 0) / o.d.length : null, medT = cvMediana(o.d);
    labT.push(CV_MES[m] + (t === cierreIdx ? "*" : ""));
    for (let q = 0; q < 3; q++) dtL[q].push(real ? o.lag[q] : null);
    if (real) { totN += o.n; totD = totD.concat(o.d); }
    totE += M.esp[t];
    const sel = enV(t);
    filT += `<tr${sel ? ' style="outline:2px solid var(--teal);outline-offset:-2px;"' : ""}><td style="font-weight:${sel ? 700 : 400};">${CV_MES[m]} ${Y}${t === cierreIdx ? ' <span style="color:var(--axis);font-size:11px;">(parcial)</span>' : (!real ? ' <span style="color:var(--axis);font-size:11px;">(pronóstico)</span>' : "")}</td>
      <td class="num" style="font-weight:700;">${real ? cvF(o.n) : "—"}</td>
      <td class="num" style="color:var(--axis);">${cvF(M.esp[t])}</td>
      <td class="num" style="font-weight:700;">${prom == null ? "—" : cvF(prom)}</td><td class="num">${medT == null ? "—" : cvF(medT)}</td>
      <td class="num">${real ? cvF(o.lag[0]) : "—"}</td><td class="num">${real ? cvF(o.lag[1]) : "—"}</td><td class="num">${real ? cvF(o.lag[2]) : "—"}</td></tr>`;
  }
  const totProm = totD.length ? totD.reduce((a, b) => a + b, 0) / totD.length : null;
  filT += `<tr style="font-weight:700;border-top:2px solid var(--border);"><td>Total ${Y}</td><td class="num">${cvF(totN)}</td><td class="num" style="color:var(--axis);">${cvF(totE)}</td><td class="num">${totProm == null ? "—" : cvF(totProm)}</td><td class="num">${cvMediana(totD) == null ? "—" : cvF(cvMediana(totD))}</td><td class="num"></td><td class="num"></td><td class="num"></td></tr>`;

  let cont = document.getElementById("conversion-section");
  if (!cont) {
    cont = document.createElement("div");
    cont.id = "conversion-section";
    ancla.insertAdjacentElement("afterend", cont);
  }

  // ---------- KPIs (según Sede + Periodo + Mes + Año)
  const kpi = (lab, big, sub) => `<div class="kpi-card"><div class="kpi-label">${lab}</div><div class="kpi-big">${big}</div><div class="kpi-sub">${sub}</div></div>`;
  const ev = S.ev;
  const kpis = `<div class="kpi-row" style="margin-top:10px;">
    ${kpi("Pacientes nuevos con consulta", cvF(N), "1ª consulta o check-up de fertilidad · " + etqV)}
    ${kpi("Ya iniciaron tratamiento", cvF(td) + ' <span style="font-size:13px;font-weight:400;color:var(--axis);">' + cvP(N ? td / N * 100 : null) + "</span>", madura ? "acumulado al corte de conversión " + (function(){ const c = (window.CONV_DATA || {}).corte; return c ? (+c.slice(8)) + "-" + ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"][+c.slice(5, 7) - 1] + "-" + c.slice(0, 4) : D.corte; })() : "cohorte aún en maduración (consultas recientes)")}
    ${kpi("Conversión a 90 días", cvP(n90 ? x90 / n90 * 100 : null), n90 ? "n = " + cvF(n90) + " con ≥90 d de seguimiento" : "aún sin 90 días de seguimiento")}
    ${kpi("Días a iniciar tratamiento", med == null ? "—" : cvF(med) + ' <span style="font-size:13px;font-weight:400;color:var(--axis);">mediana</span>', media == null ? "sin conversiones todavía" : "promedio " + cvF(media) + " d · " + cvF(dias.length) + " pacientes")}
  </div>
  <div style="font-size:11.5px;color:var(--axis);margin-top:6px;">Referencia ${sedeTxt}, todas las cohortes ene-25 → corte: a 30 d <b style="color:var(--text)">${cvP(ev["30"][1])}</b> · 60 d <b style="color:var(--text)">${cvP(ev["60"][1])}</b> · 90 d <b style="color:var(--text)">${cvP(ev["90"][1])}</b> · 180 d <b style="color:var(--text)">${cvP(ev["180"][1])}</b> · mediana ${cvF(S.med)} d.</div>`;

  // ---------- heatmap solo del año seleccionado
  const KMAX = 9;
  let th = '<th>Mes de consulta</th><th class="num" style="text-align:right;">Pacientes nuevos</th>';
  for (let k = 0; k <= KMAX; k++) th += `<th class="num" style="text-align:right;">${k === 0 ? "Mismo mes" : "+" + k + (k === 1 ? " mes" : " meses")}</th>`;
  th += '<th class="num" style="text-align:right;">A la fecha</th>';
  let body = "";
  for (let m = 0; m < 12; m++) {
    const i = base + m; if (i >= S.coh.length) break;
    const c = S.coh[i], Nc = c[1]; if (!Nc) continue;
    let acum = 0, tds = "";
    for (let k = 0; k <= KMAX; k++) {
      acum += c[2][k];
      if (i + k > M.cerr) { tds += '<td class="num" style="color:#C9CDD3;">·</td>'; continue; }
      const p = acum / Nc * 100, a = Math.min(p / 22, 1) * 0.75;
      tds += `<td class="num" style="background:rgba(15,118,110,${a.toFixed(2)});${a > 0.45 ? "color:#fff;" : ""}">${p.toFixed(1)}%</td>`;
    }
    const tot = c[2].reduce((x, y) => x + y, 0), sel = enV(i);
    body += `<tr${sel ? ' style="outline:2px solid var(--teal);outline-offset:-2px;"' : ""}><td style="font-weight:${sel ? 700 : 400};">${CV_MES[m]} ${Y}${i > M.cerr ? ' <span style="color:var(--axis);font-size:11px;">(en curso)</span>' : ""}</td><td class="num">${cvF(Nc)}</td>${tds}<td class="num" style="font-weight:700;">${cvP(tot / Nc * 100)}</td></tr>`;
  }

  // ---------- médicos (ventana del periodo; si aún no hay 90 d de seguimiento, usa el año hasta el último mes maduro)
  let ventM = enV, etqM = etqV, avisoM = "";
  if (!madura) {
    const ult = Math.max(...S.coh.map((c, i) => c[4] >= 20 ? i : -1).filter(i => i >= base && i < base + 12));
    ventM = i => i >= base && i <= ult;
    etqM = "Ene–" + (ult >= base ? CV_MES[ult - base] : "—") + " " + Y;
    avisoM = `El periodo elegido (${etqV}) todavía no tiene 90 días de seguimiento; la tabla muestra las consultas de ${etqM}.`;
  }
  const por = {};
  S.docm.forEach(r => {
    if (!ventM(r[1])) return;
    const o = por[r[0]] || (por[r[0]] = { n: 0, n90: 0, x90: 0, td: 0, ncv: 0, same: 0, sd: 0, cd: 0, rec: 0 });
    o.n += r[2]; o.n90 += r[3]; o.x90 += r[4]; o.td += r[5]; o.ncv += r[6]; o.same += r[7]; o.sd += r[8]; o.cd += r[9];
  });
  const matC = {};
  S.chg.forEach(x => { if (!ventM(x[2])) return; if (por[x[1]]) por[x[1]].rec++; const k = x[0] + "→" + x[1]; matC[k] = (matC[k] || 0) + 1; });
  const MINN = 50;
  const docs = Object.entries(por).filter(([, o]) => o.n >= 10).sort((a, b) => {
    const la = a[1].n90 < MINN, lb = b[1].n90 < MINN; if (la !== lb) return la ? 1 : -1;
    return (b[1].n90 ? b[1].x90 / b[1].n90 : 0) - (a[1].n90 ? a[1].x90 / a[1].n90 : 0);
  });
  let fd = "";
  docs.forEach(([nom, o]) => {
    const bajo = o.n90 < MINN, est = bajo ? ' style="color:var(--axis);font-style:italic;"' : "";
    fd += `<tr${est}><td>${nom}${bajo ? ' <span title="Menos de ' + MINN + ' consultas con 90 días de seguimiento: lectura indicativa" style="font-size:10px;border:1px solid var(--border);border-radius:4px;padding:0 4px;">n bajo</span>' : ""}</td>
      <td class="num">${cvF(o.n)}</td><td class="num" style="font-weight:700;">${o.n90 ? cvP(o.x90 / o.n90 * 100) : "—"}<span style="font-weight:400;color:var(--axis);font-size:10.5px;"> (${cvF(o.n90)})</span></td>
      <td class="num">${cvP(o.n ? o.td / o.n * 100 : null)}</td><td class="num">${o.cd ? cvF(o.sd / o.cd) : "—"}</td>
      <td class="num">${o.ncv ? Math.round(o.same / o.ncv * 100) + "%" : "—"}<span style="color:var(--axis);font-size:10.5px;"> (${o.ncv})</span></td>
      <td class="num">${cvF(o.ncv - o.same)}</td><td class="num">${cvF(o.rec)}</td></tr>`;
  });
  const totNcv = docs.reduce((a, [, o]) => a + o.ncv, 0), totSame = docs.reduce((a, [, o]) => a + o.same, 0);
  const matRows = Object.entries(matC).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, n]) => { const [a, b] = k.split("→"); return `<tr><td>${a}</td><td>→ ${b}</td><td class="num">${n}</td></tr>`; }).join("");

  cont.innerHTML = `
    <div class="section-title">Conversión: consulta de primera vez / check-up → tratamiento</div>
    <p class="section-sub">Pacientes nuevos que tuvieron su primera consulta o check-up de fertilidad y cuántos inician tratamiento (FIV, captura, vitrificación, transferencia, IIU o coito programado; la donación cuenta cuando inicia el FIV) · ${sedeTxt} · reacciona a Sede, Periodo, Mes y Año · corte ${D.corte}<br>No es el mismo conteo que «Consultas» de arriba: aquí son pacientes únicos nuevos (primera entrada de fertilidad en su historia) y se excluyen Check-up SOMP/SOP, Ginecológico, IP's, obstetricia y quien ya tenía entrada o tratamiento previo.</p>
    ${kpis}
    <div class="panel" style="margin-top:16px;"><div class="panel-title">Pacientes nuevas por mes de consulta — ${Y}: % acumulado que ya inició tratamiento</div>
      <div class="scroll-table" style="margin-top:6px;"><table><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table></div>
      <div style="font-size:11px;color:var(--axis);margin-top:8px;font-style:italic;">Cada fila = pacientes cuya primera consulta o check-up de fertilidad fue ese mes (cuenta una vez por paciente; excluye IP's, SOP/SOMP, ginecología y a quienes ya habían iniciado tratamiento antes, por eso no coincide 1:1 con la sección Consultas). "·" = ventana aún no observable. Recuadro = periodo seleccionado.</div></div>
    <div class="panel" style="margin-top:16px;"><div class="panel-title">Tratamientos iniciados por mes de inicio — ${sedeTxt} · ${Y}: de qué consulta vienen y cuánto tardaron</div>
      <div class="chart-box tall"><canvas id="chart-conv-ini"></canvas></div>
      <div class="scroll-table" style="margin-top:8px;"><table><thead><tr><th>Mes de inicio</th><th class="num" style="text-align:right;">Tratamientos iniciados</th><th class="num" style="text-align:right;">Esperado</th><th class="num" style="text-align:right;">Días prom.</th><th class="num" style="text-align:right;">Mediana (d)</th><th class="num" style="text-align:right;">Consulta del mismo mes</th><th class="num" style="text-align:right;">Consulta 1–2 meses antes</th><th class="num" style="text-align:right;">Consulta 3+ meses antes</th></tr></thead><tbody>${filT}</tbody></table></div>
      <div style="font-size:11px;color:var(--axis);margin-top:8px;font-style:italic;">Tratamiento iniciado = primer tratamiento (FIV, captura, vitrificación, transferencia, IIU o coito programado) de pacientes cuya consulta de primera vez / check-up está en la base. "Días" = de esa consulta al inicio. Los meses de inicio de 2025 solo ven consultas desde ene-25, por eso allí el tiempo promedio queda subestimado. El promedio por mes se reparte por orden de días entre los meses de espera (aproximado en los límites de mes). El tipo de la consulta de entrada (primera vez vs. check-up) no está guardado en esta base: pendiente de abrir ese corte. <b style="color:var(--text)">Esperado</b> = lo que aportan las consultas de meses anteriores según la curva histórica (≈ ${cvP(M.pk[0] * 100)} el mismo mes, ${cvP(M.pk[1] * 100)} al mes siguiente, ${cvP(M.pk[2] * 100)} a los 2 meses).${parcial ? " * Mes en curso, parcial al día " + D.dia + "." : ""}</div></div>
    <div class="panel" style="margin-top:16px;"><div class="panel-title">Por médico de la consulta — ${sedeTxt} · ${etqM}</div>
      ${avisoM ? '<div style="font-size:11.5px;color:var(--amber);margin:2px 0 6px;">' + avisoM + "</div>" : ""}
      <div class="scroll-table" style="margin-top:6px;"><table><thead><tr><th>Médico</th><th class="num" style="text-align:right;">Pacientes nuevos</th><th class="num" style="text-align:right;">Conv. 90 d (n)</th><th class="num" style="text-align:right;">Ya iniciaron</th><th class="num" style="text-align:right;">Días prom.</th><th class="num" style="text-align:right;">Mismo médico (n)</th><th class="num" style="text-align:right;">Deriva</th><th class="num" style="text-align:right;">Recibe</th></tr></thead><tbody>${fd || '<tr><td colspan="8" style="color:var(--axis);">Sin datos para este periodo</td></tr>'}</tbody></table></div>
      <div style="font-size:11px;color:var(--axis);margin-top:8px;font-style:italic;">Se atribuye al médico que dio la consulta. "Mismo médico" = % que inició tratamiento con el mismo médico${totNcv ? " (" + Math.round(totSame / totNcv * 100) + "% en este periodo)" : ""}; "Deriva" = inició con otro médico; "Recibe" = pacientes derivados que llegan a su agenda. n bajo = menos de ${MINN} consultas con 90 d de seguimiento.</div></div>
    <div style="font-size:11px;color:var(--axis);margin-top:8px;font-style:italic;">Primeros inicios = primer tratamiento de pacientes cuya consulta de entrada está en la base (≈1/3 de quienes inician tratamiento; el resto ya era paciente, tuvo consulta antes de 2025 o entró directo a paquete), no el total de inicios de la clínica. La historia previa a ene-2025 no está en la base. Consultas de entrada (citas terminadas) e inicios de tratamiento (cargos): vRepro hasta el ${(() => { const p = String(D.corte).split("-"); return (+p[2]) + "-" + ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"][(+p[1]) - 1]; })()} (se reconstruye en cada corte: pueden variar ±1–3 pacientes por cohorte vs. cortes anteriores).${parcial ? " * Mes en curso, parcial al día " + D.dia + "." : ""}</div>`;

  // ---------- gráfica: tratamientos iniciados por mes, apilados por antigüedad de la consulta
  const id = "chart-conv-ini";
  if (typeof destroyChart === "function") destroyChart(id);
  const cv = document.getElementById(id);
  if (cv) {
    const ds = (lab, q, col) => ({ type: "bar", label: lab, data: dtL[q], backgroundColor: col, borderRadius: 0, stack: "a" });
    const ch = new Chart(cv.getContext("2d"), {
      data: { labels: labT, datasets: [ds("Consulta del mismo mes", 0, COLORS.teal), ds("Consulta 1–2 meses antes", 1, "#5FB3AA"), ds("Consulta 3+ meses antes", 2, "#BFE3DE")] },
      options: { responsive: true, maintainAspectRatio: false, interaction: { mode: "index", intersect: false },
        plugins: { stackedTotalLabels: false, legend: { position: "bottom", labels: { boxWidth: 10, boxHeight: 10, font: { size: 11 } } },
          tooltip: { callbacks: { label: c => c.parsed.y == null ? null : ` ${c.dataset.label}: ${cvF(c.parsed.y)}` } } },
        scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, beginAtZero: true, grid: { color: "#E5E5E2" } } } },
    });
    if (typeof charts !== "undefined") charts[id] = ch;
  }
}
window.cvRender = cvRender;

// Engancha renderAll (definida en index.html, que carga después): cada vez que el
// tablero se redibuja, redibuja esta sección; si ya estaba dibujado, la pinta ya.
(function engancharMecanismo() {
  let intentos = 0;
  const t = setInterval(() => {
    intentos++;
    if (typeof renderAll === "function" && !renderAll.__mec) {
      const orig = renderAll;
      const nueva = function () {
        const r = orig.apply(this, arguments);
        try { buildHubspotMecanismo(); } catch (e) { console.warn("Sección mecanismo de conversión:", e); }
        try { buildConversion(); } catch (e) { console.warn("Sección conversión consulta→tratamiento:", e); }
        try { ajustarConsultasProyUI(); } catch (e) { console.warn("Nota proyección consultas:", e); }
        try { ajustarCierreUI(); } catch (e) { console.warn("Texto de cierre de mes:", e); }
        try { ajustarRankingUI(); engancharRankingClick(); } catch (e) { console.warn("Ranking consultas:", e); }
        return r;
      };
      nueva.__mec = true;
      window.renderAll = nueva;
      try { if (document.getElementById("hubspot-charts") && document.getElementById("hubspot-charts").children.length) { buildHubspotMecanismo(); buildConversion(); } ajustarConsultasProyUI(); ajustarCierreUI(); ajustarRankingUI(); engancharRankingClick(); } catch (e) { console.warn(e); }
      clearInterval(t);
    } else if (intentos > 300) clearInterval(t);
  }, 100);
})();

// ===== Highlights redactados de meses CERRADOS (ACTUALIZADO 3-nov-2026) =====
// index.html solo muestra los Highlights de data.js cuando el mes elegido es el del corte
// (hoy Nov); para cualquier otro mes arma unos automáticos (buildHighlightsAuto). Aquí se
// guardan los de octubre redactados a mano (cifras de cargos, Total Venta pre-IVA, al 31-oct;
// pueden diferir ligeramente del "Real" de Base). Clave = número de mes. Para agregar otro mes
// cerrado basta añadir una entrada con las mismas 4 llaves (total, CDMX, GDL, MTP).
window.HIGHLIGHTS_MES_MANUAL = {
  10: {
    total: [
      "Octubre cierra en $16.47M: +8% vs septiembre ($15.22M), +2% vs agosto ($16.11M) y el mes más alto de mar–oct. CDMX aporta 84% ($13.80M), Guadalajara 12% ($2.00M) y Metepec 4% ($0.67M); 960 pacientes con cargo.",
      "Casos más altos: Padilla García $547.8K (paquete Fresh Egg Donor Surrogacy, 12-oct), Chalita Rapp $421.9K (incluye PGT-A por $162.9K, 29-oct), Álvarez $297.0K (Surrogacy Fresh Egg, 23-oct), Rosano Monjaras $288.5K, Bustos Jiménez $246.0K y Rodríguez Montero (GDL) $243.8K (Ovodonors óvulos congelados, 30-oct). El top 10 suma $2.89M (17.5% del mes): no hay dependencia de un solo caso.",
      "Subrogación aporta $1.55M (~9% del mes): 2 paquetes Fresh Egg Donor Surrogacy ($841K) y 2 All Inclusive Surrogacy CDMX ($181K c/u). También 5 ventas de FIV con 3 Transferencias en CDMX ($120.7K c/u, $603K). Varios tickets grandes cayeron entre el 29 y el 31-oct, así que parte del cierre es de fin de mes."
    ],
    CDMX: [
      "CDMX cierra en $13.80M: +4% vs septiembre ($13.33M) y +11% vs agosto ($12.43M). Concentra 9 de los 10 casos más altos del mes.",
      "Motores: paquetes de subrogación (Padilla $544K, Álvarez $297K, 2 All Inclusive de $181K), 5 FIV con 3 Transferencias ($603K) y PGT-A de Chalita Rapp ($163K)."
    ],
    GDL: [
      "GDL cierra en $2.00M: +38% vs septiembre ($1.46M), pero -28% vs agosto ($2.78M).",
      "El mayor caso es Rodríguez Montero con $243.8K (Ovodonors óvulos congelados, 30-oct), 12% de la sede, registrado el penúltimo día del mes."
    ],
    MTP: [
      "Metepec cierra en $666K: +54% vs septiembre ($431K), pero -26% vs agosto ($897K).",
      "El alza es FIV con 3 Transferencias: 4 ventas en octubre ($298.9K: Martínez Guzmán $81.9K, Gutiérrez del Río $81.9K, Nava Nava $69.6K, León Olivares $65.5K) vs 1 en septiembre ($69.6K); explica +$229K de los +$235K.",
      "Farmacia sube $60K ($218K vs $158K) arrastrada por esas mismas pacientes y aparecen 2 FET ($59.8K). Hubo 41 pacientes con cargo vs 57 en septiembre: más ticket, menos volumen.",
      "Mes concentrado, no tendencia consolidada: el top 5 es 81% del ingreso (66% en septiembre) y la venta del 31-oct (León Olivares, $65.5K) entró el último día."
    ]
  }
};
(function engancharHighlightsMeses() {
  let intentos = 0;
  const t = setInterval(function () {
    intentos++;
    const f = window.buildHighlightsAuto, s = window.buildServicios;
    if (typeof f === "function" && typeof s === "function") {
      if (!f.__hlm) {
        const nf = function (scope) {
          try {
            const m = typeof window.getMesVigente === "function" ? window.getMesVigente() : null;
            const man = window.HIGHLIGHTS_MES_MANUAL && window.HIGHLIGHTS_MES_MANUAL[m];
            if (man && man[scope]) return man[scope];
          } catch (e) { console.warn("Highlights por mes:", e); }
          return f.apply(this, arguments);
        };
        nf.__hlm = true;
        window.buildHighlightsAuto = nf;
      }
      if (!s.__hlm) {
        const ns = function () {
          const r = s.apply(this, arguments);
          try {
            const m = typeof window.getMesVigente === "function" ? window.getMesVigente() : null;
            if (window.HIGHLIGHTS_MES_MANUAL && window.HIGHLIGHTS_MES_MANUAL[m]) {
              const sec = document.getElementById("servicios-section");
              if (sec) sec.querySelectorAll("div").forEach(function (d) {
                if (d.children.length === 0 && /^Highlights autom/.test(d.textContent)) {
                  d.textContent = "Highlights redactados a mano para el cierre de " + (typeof nombreMesLargo === "function" ? nombreMesLargo(m) : "este mes") + " (cargos al 31-oct).";
                }
              });
            }
          } catch (e) { console.warn("Nota highlights:", e); }
          return r;
        };
        ns.__hlm = true;
        window.buildServicios = ns;
      }
      try { if (typeof window.renderAll === "function") window.renderAll(); } catch (e) { console.warn(e); }
      clearInterval(t);
    } else if (intentos > 300) clearInterval(t);
  }, 100);
})();
