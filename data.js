/*
  ============================================================================
  DATOS DEL DASHBOARD — Fertilidad Integral
  ============================================================================
  ESTE ES EL ÚNICO ARCHIVO QUE DEBES EDITAR CADA MES.
  No toques index.html ni chart.min.js.

  Cómo actualizar (cada corte de mes, ej. cierre de mes):
    1. Añade el nuevo mes real al final de cada arreglo "hist" (histórico).
    2. Actualiza "mes actual": cambia su valor por el real acumulado a la fecha de corte.
    3. Actualiza "proy" con la nueva proyección a cierre de mes.
    4. Actualiza vsLM (vs. mes anterior) y vsU3M (vs. promedio de los
       últimos 3 meses cerrados) — ambos en % (ej. 22 significa +22%).
    5. Actualiza servicios[], highlights[], hubspot y consultas_ranking
       con los nuevos hallazgos del mes.
    6. Guarda el archivo y vuelve a subirlo a GitHub (ver README.md).

  Formato de números: usa punto decimal (12.7, no 12,7). Sin comas de miles.
  ============================================================================
*/

// ACTUALIZADO 7-dic-2026: CORTE 6-dic-2026 (diciembre, días 1 al 6). Ingresos, Atenciones, Pacientes, Servicios, Consultas (incl. clase Fertilidad/Ginecología en data_clase.js), No Show, ranking, HubSpot y Highlights al 6-dic.
// ACTUALIZADO 30-nov-2026: CORTE 29-NOV-2026 (noviembre, 29 días de Real: 1 al 29 nov). Ingresos, Atenciones, Pacientes, Servicios y Highlights al 29-nov; Consultas, No Show, ranking, HubSpot y Subrogación (pacientes) también al 29-nov; Médicos al 29-nov (hojas vivas; base 23-nov + delta vRepro 24-29); la conversión a tratamiento (cohortes de primera consulta) sigue al 23-nov hasta su actualización.
// ACTUALIZADO 24-nov-2026: CORTE 23-NOV-2026 (noviembre, 23 días de Real: 1 al 23 nov). Proyección de noviembre $17.36M (ajustada el 10-nov por mantenimientos y subrogación; antes $17.95M) con el bloqueo de agenda de Metepec (16 al 20-nov) ya terminado. Octubre ya cerrado e incluido en "hist".
// Este archivo es el RESPALDO ESTÁTICO si el fetch en vivo (data-live.js) falla. Proyección central de ingresos = Base!F del Sheet
// (ritmo por día hábil ponderado con peso por recencia); Atenciones/Pacientes por curva de ritmo por sede; Consultas por ritmo (sin agenda).
// Highlights manuales. Ingresos, Atenciones, Pacientes, Servicios y Subrogación al 18-nov (cargos de vRepro; el Drive de Cargos llega al 31-oct).
// Consultas (primera vez), No Show y ranking de consultas actualizados al 18-nov (vRepro, Primera Vez Terminada / No Asiste). HubSpot (leads, citas, cohortes, mecanismos) también al 18-nov. Conversión (data_conv.js) se refresca por separado.
// ACTUALIZADO 14-dic-2026: CORTE 13-dic-2026 (diciembre, días 1 al 13). Ingresos, Atenciones, Pacientes, Servicios, Consultas (incl. clase Fertilidad/Ginecología en data_clase.js), No Show, ranking, HubSpot, Subrogación (pacientes) y Highlights al 13-dic. IECH (data_iech.js) y Medifert (data_medifert.js) con sus reportes del 13-dic. Clínica Valle (data_cmv.js) también al 13-dic: real $0.59M, proyección $1.28M (antes $1.42M al 6-dic).
// ACTUALIZADO 15-dic-2026: CORTE 14-dic-2026 (diciembre, días 1 al 14). Ingresos, Atenciones, Pacientes, Servicios, Consultas (incl. clase Fertilidad/Ginecología en data_clase.js), No Show, ranking, HubSpot, Subrogación (pacientes) y Highlights al 14-dic. Medifert (data_medifert.js) con su reporte del 14-dic. IECH (data_iech.js) sigue al 13-dic y Clínica Valle (data_cmv.js) al 6-dic (sin reporte nuevo).
// ACTUALIZADO 15-dic-2026: CORTE 14-dic-2026 (diciembre, días 1 al 14). Ingresos, Atenciones, Pacientes, Servicios, Consultas (incl. clase Fertilidad/Ginecología en data_clase.js), No Show, ranking, HubSpot, Subrogación (pacientes) y Highlights al 14-dic. Medifert (data_medifert.js) con su reporte del 14-dic. IECH (data_iech.js) sigue al 13-dic y Clínica Valle (data_cmv.js) al 6-dic (sin reporte nuevo).
// ACTUALIZADO 15-dic-2026: CORTE 14-dic-2026 (diciembre, días 1 al 14). Ingresos, Atenciones, Pacientes, Servicios, Consultas (incl. clase Fertilidad/Ginecología en data_clase.js), No Show, ranking, HubSpot, Subrogación (pacientes) y Highlights al 14-dic. Medifert (data_medifert.js) con su reporte del 14-dic. IECH (data_iech.js) sigue al 13-dic y Clínica Valle (data_cmv.js) al 6-dic (sin reporte nuevo).
// ACTUALIZADO 21-dic-2026: CORTE 20-dic-2026 (diciembre, días 1 al 20). Ingresos, Atenciones, Pacientes, Servicios, Consultas (incl. clase Fertilidad/Ginecología en data_clase.js), No Show, ranking, Subrogación (pacientes) y Highlights al 20-dic. Medifert (data_medifert.js), IECH (data_iech.js) y Clínica Valle (data_cmv.js) con sus reportes al 20-dic. HubSpot sigue al 14-dic (anomalía de fecha de cita agendada el 15-dic).
// ACTUALIZADO 22-dic-2026: CORTE 21-dic-2026 (diciembre, días 1 al 21). Ingresos, Atenciones, Pacientes, Servicios, Consultas (incl. clase Fertilidad/Ginecología en data_clase.js), No Show, ranking, Subrogación (pacientes) y Highlights al 21-dic. Medifert (data_medifert.js) con su reporte al 21-dic; IECH (data_iech.js) y Clínica Valle (data_cmv.js) siguen con sus reportes al 20-dic. HubSpot sigue al 14-dic (anomalía de fecha de cita agendada el 15-dic).
window.DATA = {
  "corte": "21-dic-2026",
  "meses_hist": [
    "Ene",
    "Feb",
    "Mar",
    "Abr",
    "May",
    "Jun",
    "Jul",
    "Ago",
    "Sep",
    "Oct",
    "Nov"
  ],
  "mes_actual": "Dic",
  "total": {
    "nombre": "Todas las sedes",
    "ingresos": {
      "hist": [
        12,
        12,
        13.2,
        12.5,
        12.8,
        12.1,
        12,
        16.1,
        15.2,
        16.5,
        19.29
      ],
      "actual": 12.45,
      "proy": 14.98,
      "vsLM": -22,
      "vsU3M": -12,
      "nota": "DICIEMBRE AL CORTE DEL 21-DIC (16.65 de 23.2 días ponderados; Real = $12,451,354 sin IVA: CDMX $10.38M, Guadalajara $1.47M y Metepec $0.60M). Proyección $14.98M (rango $14.98M–$16.78M, el alto = sin ajuste estacional): -22% vs noviembre ($19.29M). Método: Real + días ponderados restantes × ritmo base, con ritmo base = mezcla de los 21 primeros días y el histórico sep–nov (peso 50% al ritmo del mes: a = Wel/(Wel+10)), SIN almacenamientos/renovaciones de gametos y SIN subrogación; cola de almacenamientos según el promedio sep–nov; subrogación = real + 50% del promedio sep–nov por el resto del mes. Pesos de días: lun–vie 1, sáb 0.55, dom 0; feriados (25-dic) 0; 24 y 31-dic 0.5 (supuesto). Factor estacional de diciembre sobre el remanente: CDMX 0.615, GDL 0.42 y MTP 0.51 (sin cambios). El lunes 21-dic aportó $0.46M (CDMX $0.33M, GDL $0.12M, MTP $0.01M); la semana del 14 al 19-dic cerró en $4.03M. Los cargos del 19-dic se revisaron a la baja en $1.3K (3 cargos de laboratorio quedaron en $0)."
    },
    "atenciones": {
      "hist": [
        2498,
        2295,
        2577,
        2522,
        2562,
        2331,
        2561,
        3106,
        3543,
        3147,
        3574
      ],
      "actual": 2146,
      "proy": 2629,
      "vsLM": -26,
      "vsU3M": -23,
      "nota": "Real al 21-dic: 2,146 líneas de cargo (CDMX 1,600, GDL 385, MTP 161). Proyección 2,629 (ritmo del mes mezclado con el histórico sep–nov, sin líneas de almacenamiento, con el mismo factor estacional): -26% vs noviembre (3,574)."
    },
    "pacientes": {
      "hist": [
        589,
        613,
        735,
        773,
        762,
        732,
        741,
        1000,
        1323,
        962,
        1084
      ],
      "actual": 733,
      "proy": 800,
      "vsLM": -26,
      "vsU3M": -29,
      "nota": "Real al 21-dic: 733 pacientes únicos (CDMX 535, GDL 156, MTP 42; suma por sede). Proyección 800 = atenciones proyectadas × razón pacientes/atención de la sede: -26% vs noviembre (1,084)."
    },
    "consultas": {
      "hist": [
        168,
        167,
        235,
        220,
        225,
        271,
        255,
        316,
        320,
        278,
        346
      ],
      "real": 182,
      "agendado": 58,
      "proy": 249,
      "vsLM": -28,
      "vsU3M": -21,
      "nota": "Diciembre al corte del 21-dic: 182 consultas de primera vez terminadas (CDMX 104, GDL 59, MTP 19; grupo Primera Vez completo en vRepro, incluye check-ups y consultas ginecológicas) y agenda pendiente de 58 citas (22 al 31-dic, Citado/Confirmada: CDMX 29, GDL 27, MTP 2). Proyección 249 (rango 243–255; piso 229 = real + agenda × show rate 80%): -28% vs noviembre (346). Se aplicó estacionalidad (0.714 vs sep–nov) y días hábiles ponderados (24 y 31-dic medio día); la agenda de la última semana aún no madura. Por clase: real 1–21 dic Fertilidad 119 / Ginecología 63; proyección Fertilidad 165 / Ginecología 84. No Show 19.5% (44 inasistencias sobre 226 citas de primera vez, del 1 al 21-dic; CDMX 22, GDL 12 y MTP 10). Benito Juárez (Dra. Mónica Olavarria): 8 en lo que va del mes. La agenda cuenta también las citas Confirmadas.",
      "top_cat": "Consulta primera vez"
    },
    "noshow": {
      "hist": [
        8.8,
        6.2,
        14,
        15.7,
        19.1,
        14.8,
        14.7,
        15.3,
        16.4,
        19.9,
        19
      ],
      "actual": 19.5,
      "prom": 14.9,
      "deltaPts": 4.6
    }
  },
  "sedes": {
    "CDMX": {
      "nombre": "Ciudad de México",
      "ingresos": {
        "hist": [
          10.2,
          9.8,
          10.3,
          10.5,
          10.2,
          9.3,
          10,
          12.4,
          13.3,
          13.8,
          16.64
        ],
        "actual": 10.378,
        "proy": 12.549,
        "vsLM": -25,
        "vsU3M": -14,
        "nota": "Real al 21-dic $10.38M; proyección $12.55M (-25% vs noviembre, $16.64M); factor estacional 0.615 (sin cambios). Subrogación real $1.27M (5 programas + 4 valoraciones) y proyectada $1.40M. Incluye PGT-A por $1.94M en el mes."
      },
      "atenciones": {
        "hist": [
          2099,
          1795,
          1944,
          2018,
          1977,
          1717,
          1910,
          2069,
          2658,
          2394,
          2717
        ],
        "actual": 1600,
        "proy": 1986,
        "vsLM": -27,
        "vsU3M": -23
      },
      "pacientes": {
        "hist": [
          455,
          470,
          530,
          587,
          566,
          500,
          506,
          618,
          931,
          669,
          743
        ],
        "actual": 535,
        "proy": 544,
        "vsLM": -27,
        "vsU3M": -30
      },
      "consultas": {
        "hist": [
          127,
          105,
          144,
          145,
          133,
          169,
          141,
          137,
          145,
          145,
          191
        ],
        "real": 104,
        "agendado": 29,
        "proy": 138,
        "vsLM": -28,
        "vsU3M": -14,
        "top_cat": "Consulta primera vez",
        "top_n": 72
      },
      "noshow": {
        "hist": [
          7.4,
          7.9,
          11.2,
          14.2,
          19.9,
          10.2,
          13,
          11,
          13.7,
          14.7,
          15.1
        ],
        "actual": 17.5,
        "prom": 12.6,
        "deltaPts": 4.9
      }
    },
    "GDL": {
      "nombre": "Guadalajara",
      "ingresos": {
        "hist": [
          1.3,
          1.5,
          2.1,
          1.5,
          1.9,
          2.4,
          1.5,
          2.8,
          1.5,
          2,
          2.33
        ],
        "actual": 1.473,
        "proy": 1.723,
        "vsLM": -26,
        "vsU3M": -11,
        "nota": "Real al 21-dic $1.47M; proyección $1.72M (-26% vs noviembre, $2.33M; factor estacional 0.42). Incluye donante en fresco Ovodonors $87K (1-dic) y donante de esperma en fresco $35K. El lunes 21-dic sumó $0.12M."
      },
      "atenciones": {
        "hist": [
          261,
          311,
          420,
          326,
          416,
          507,
          428,
          751,
          660,
          555,
          664
        ],
        "actual": 385,
        "proy": 451,
        "vsLM": -32,
        "vsU3M": -28
      },
      "pacientes": {
        "hist": [
          103,
          98,
          158,
          136,
          163,
          195,
          175,
          287,
          299,
          226,
          265
        ],
        "actual": 156,
        "proy": 180,
        "vsLM": -32,
        "vsU3M": -32
      },
      "consultas": {
        "hist": [
          33,
          41,
          75,
          55,
          79,
          93,
          87,
          133,
          123,
          108,
          121
        ],
        "real": 59,
        "agendado": 27,
        "proy": 85,
        "vsLM": -30,
        "vsU3M": -28,
        "top_cat": "Check up Ginecologico",
        "top_n": 31
      },
      "noshow": {
        "hist": [
          13.2,
          2.4,
          15.7,
          17.9,
          16.8,
          19.1,
          17.1,
          14.2,
          15.8,
          23.4,
          19.9
        ],
        "actual": 16.9,
        "prom": 16,
        "deltaPts": 0.9
      }
    },
    "MTP": {
      "nombre": "Metepec",
      "ingresos": {
        "hist": [
          0.5,
          0.7,
          0.8,
          0.5,
          0.6,
          0.4,
          0.5,
          0.9,
          0.4,
          0.7,
          0.322
        ],
        "actual": 0.6,
        "proy": 0.705,
        "vsLM": 119,
        "vsU3M": 49,
        "nota": "Real al 21-dic $600K; proyección $705K, +119% vs noviembre ($322K) por el peso de los 5 paquetes FIV con 3 transferencias ($287K en el mes). El lunes 21-dic sumó $10K. Reglas de estacionalidad igual que el resto de sedes."
      },
      "atenciones": {
        "hist": [
          138,
          189,
          213,
          178,
          169,
          107,
          223,
          286,
          225,
          198,
          193
        ],
        "actual": 161,
        "proy": 192,
        "vsLM": -1,
        "vsU3M": -6
      },
      "pacientes": {
        "hist": [
          31,
          45,
          47,
          50,
          33,
          37,
          60,
          95,
          93,
          67,
          76
        ],
        "actual": 42,
        "proy": 76,
        "vsLM": 0,
        "vsU3M": -3
      },
      "consultas": {
        "hist": [
          8,
          21,
          16,
          20,
          13,
          9,
          27,
          46,
          52,
          25,
          34
        ],
        "real": 19,
        "agendado": 2,
        "proy": 26,
        "vsLM": -24,
        "vsU3M": -30,
        "top_cat": "Consulta primera vez",
        "top_n": 14
      },
      "noshow": {
        "hist": [
          11.1,
          4.5,
          27.3,
          20,
          23.5,
          40,
          15.6,
          28.1,
          24.6,
          30.6,
          33.3
        ],
        "actual": 34.5,
        "prom": 23.5,
        "deltaPts": 11
      }
    }
  },
  "servicios": {
    "total": [
      {
        "nombre": "Congelación de Gametos",
        "valor": 3.29,
        "vsLM": -15,
        "vsU3M": -10
      },
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 3.23,
        "vsLM": -31,
        "vsU3M": -20
      },
      {
        "nombre": "Laboratorio",
        "valor": 3.15,
        "vsLM": 18,
        "vsU3M": 22
      },
      {
        "nombre": "Farmacia",
        "valor": 2.67,
        "vsLM": -36,
        "vsU3M": -22
      },
      {
        "nombre": "Subrogación",
        "valor": 1.4,
        "vsLM": -28,
        "vsU3M": -5
      },
      {
        "nombre": "Procedimientos / Quirúrgicos",
        "valor": 0.44,
        "vsLM": 83,
        "vsU3M": 42
      },
      {
        "nombre": "Consultas",
        "valor": 0.34,
        "vsLM": -21,
        "vsU3M": -23
      },
      {
        "nombre": "Donación",
        "valor": 0.34,
        "vsLM": -70,
        "vsU3M": -61
      },
      {
        "nombre": "Imágenes",
        "valor": 0.08,
        "vsLM": 20,
        "vsU3M": -11
      },
      {
        "nombre": "Wellness",
        "valor": 0.03,
        "vsLM": -35,
        "vsU3M": -43
      },
      {
        "nombre": "Otros",
        "valor": 0.01,
        "vsLM": -80,
        "vsU3M": -75
      }
    ],
    "CDMX": [
      {
        "nombre": "Congelación de Gametos",
        "valor": 2.84,
        "vsLM": -16,
        "vsU3M": -8
      },
      {
        "nombre": "Laboratorio",
        "valor": 2.68,
        "vsLM": 24,
        "vsU3M": 20
      },
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 2.65,
        "vsLM": -33,
        "vsU3M": -24
      },
      {
        "nombre": "Farmacia",
        "valor": 2.18,
        "vsLM": -41,
        "vsU3M": -27
      },
      {
        "nombre": "Subrogación",
        "valor": 1.4,
        "vsLM": -28,
        "vsU3M": -4
      },
      {
        "nombre": "Procedimientos / Quirúrgicos",
        "valor": 0.34,
        "vsLM": 82,
        "vsU3M": 32
      },
      {
        "nombre": "Donación",
        "valor": 0.2,
        "vsLM": -81,
        "vsU3M": -73
      },
      {
        "nombre": "Consultas",
        "valor": 0.17,
        "vsLM": -8,
        "vsU3M": -17
      },
      {
        "nombre": "Imágenes",
        "valor": 0.06,
        "vsLM": 26,
        "vsU3M": -21
      },
      {
        "nombre": "Wellness",
        "valor": 0.02,
        "vsLM": -31,
        "vsU3M": -40
      },
      {
        "nombre": "Otros",
        "valor": 0.01,
        "vsLM": -81,
        "vsU3M": -73
      }
    ],
    "GDL": [
      {
        "nombre": "Laboratorio",
        "valor": 0.43,
        "vsLM": -6,
        "vsU3M": 42
      },
      {
        "nombre": "Congelación de Gametos",
        "valor": 0.37,
        "vsLM": -24,
        "vsU3M": -27
      },
      {
        "nombre": "Farmacia",
        "valor": 0.28,
        "vsLM": 4,
        "vsU3M": 0
      },
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 0.26,
        "vsLM": -63,
        "vsU3M": -37
      },
      {
        "nombre": "Consultas",
        "valor": 0.14,
        "vsLM": -34,
        "vsU3M": -33
      },
      {
        "nombre": "Donación",
        "valor": 0.14,
        "vsLM": 54,
        "vsU3M": 9
      },
      {
        "nombre": "Procedimientos / Quirúrgicos",
        "valor": 0.07,
        "vsLM": 45,
        "vsU3M": 50
      },
      {
        "nombre": "Imágenes",
        "valor": 0.02,
        "vsLM": 57,
        "vsU3M": 60
      },
      {
        "nombre": "Wellness",
        "valor": 0.01,
        "vsLM": -46,
        "vsU3M": -50
      },
      {
        "nombre": "Subrogación",
        "valor": 0,
        "vsLM": -96,
        "vsU3M": -94
      }
    ],
    "MTP": [
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 0.33,
        "vsLM": 1411,
        "vsU3M": 117
      },
      {
        "nombre": "Farmacia",
        "valor": 0.21,
        "vsLM": 11,
        "vsU3M": 13
      },
      {
        "nombre": "Congelación de Gametos",
        "valor": 0.08,
        "vsLM": 1154,
        "vsU3M": 79
      },
      {
        "nombre": "Laboratorio",
        "valor": 0.04,
        "vsLM": -36,
        "vsU3M": -32
      },
      {
        "nombre": "Consultas",
        "valor": 0.02,
        "vsLM": -14,
        "vsU3M": -2
      },
      {
        "nombre": "Procedimientos / Quirúrgicos",
        "valor": 0.02,
        "vsLM": 0,
        "vsU3M": 0
      },
      {
        "nombre": "Imágenes",
        "valor": 0,
        "vsLM": -73,
        "vsU3M": -57
      },
      {
        "nombre": "Wellness",
        "valor": 0,
        "vsLM": -76,
        "vsU3M": -80
      }
    ]
  },
  "highlights": {
    "total": [
      "Diciembre al corte del 21-dic: $12.45M reales sin IVA (CDMX $10.38M, GDL $1.47M, MTP $0.60M); proyección al cierre $14.98M (-22% vs noviembre, $19.29M). La proyección incorpora estacionalidad de diciembre (en 2025 diciembre cayó 26% en CDMX, 54% en GDL y 42% en MTP vs noviembre); sin ajuste estacional el escenario alto es $16.78M. Factores sobre el remanente: CDMX 0.615, GDL 0.42, MTP 0.51 (sin cambios).",
      "Días fuertes del mes: miércoles 2-dic ($1.57M, con $0.74M de renovaciones/almacenamiento de gametos en CDMX), viernes 4-dic ($1.31M), lunes 14-dic ($1.19M) y miércoles 16-dic ($1.04M, con $0.60M de subrogación). La semana del 14 al 19-dic cerró en $4.03M (7–13-dic: $3.81M; 30-nov al 6-dic: $4.15M en dic); el lunes 21-dic abrió la última semana con $0.46M. Quedan 24, 25 y 31-dic como días de remanente bajo.",
      "Por servicio (proyección): Congelación de Gametos $3.29M, Tratamientos FIV/ICSI $3.23M, Laboratorio $3.15M, Farmacia $2.67M, Subrogación $1.40M. Subrogación real a la fecha $1.27M (5 programas + 4 valoraciones).",
      "Atenciones 2,146 reales (2,629 proyectadas) y Pacientes únicos 733 (800 proyectados).",
      "Consultas de primera vez 182 al 21-dic (proyección 249: Fertilidad 165 / Ginecología 84); HubSpot (Interesa2) sigue al corte del 14-dic (947 leads y 184 citas agendadas): la fecha de cita agendada se sobrescribió masivamente el 15-dic en HubSpot y sigue sin registrar citas del 16 al 21-dic. Ver cada sección."
    ],
    "CDMX": [
      "CDMX al corte del 21-dic: $10.38M reales sin IVA (83% de la proyección de $12.55M); factor 0.615 sobre el remanente (patrón dic-25 0.56 ajustado al alza por la tendencia YoY, ≈1.8× dic-25). Subrogación $1.27M real; PGT-A $1.94M en el mes.",
      "1,600 atenciones y 535 pacientes únicos al 21-dic. Consultas de primera vez: 104 reales (proyección 138, -28% vs noviembre); No Show 17.5% (22 de 126 citas).",
      "HubSpot (Interesa2) al 14-dic (Ciudad de México + Benito Juárez): 393 leads y 87 citas agendadas (22% de conversión al corte). Sin actualizar al 21-dic por la anomalía en la fecha de cita agendada (ver Highlights de Todas las sedes)."
    ],
    "GDL": [
      "Guadalajara al 21-dic: $1.47M reales sin IVA; proyección $1.72M (factor 0.42; dic-25 cayó 54% vs nov-25 en GDL).",
      "385 atenciones y 156 pacientes únicos al 21-dic. Consultas de primera vez: 59 reales (proyección 85, -28% vs noviembre); No Show 16.9% (12 de 71 citas). Ginecología pesa más aquí.",
      "HubSpot (Interesa2) al 14-dic (Guadalajara + Puerto Vallarta + Sahuayo): 304 leads y 55 citas agendadas (18% de conversión al corte). Sin actualizar al 21-dic."
    ],
    "MTP": [
      "Metepec al 21-dic: $0.60M reales sin IVA; proyección $0.70M (+119% vs noviembre $0.32M por los paquetes FIV con 3 transferencias).",
      "161 atenciones y 42 pacientes únicos al 21-dic. Consultas de primera vez: 19 reales (proyección 26, -23% vs noviembre); No Show 34.5% (10 de 29 citas).",
      "HubSpot (Interesa2) al 14-dic (Metepec): 98 leads y 15 citas agendadas (15% de conversión al corte). Sin actualizar al 21-dic."
    ]
  },
  "consultas_ranking": {
    "CDMX": [
      {
        "nombre": "Consulta primera vez",
        "valor": 72,
        "vsLM": -44,
        "nomLM": -56
      },
      {
        "nombre": "Fertility Check up Mujeres",
        "valor": 26,
        "vsLM": 18,
        "nomLM": 4
      },
      {
        "nombre": "Consulta de Primera Vez IP's",
        "valor": 9,
        "vsLM": -31,
        "nomLM": -4
      },
      {
        "nombre": "Fertility Check up Parejas",
        "valor": 9,
        "vsLM": 29,
        "nomLM": 2
      },
      {
        "nombre": "Check up Ginecologico",
        "valor": 8,
        "vsLM": 60,
        "nomLM": 3
      },
      {
        "nombre": "Check up Integral",
        "valor": 7,
        "vsLM": 250,
        "nomLM": 5
      },
      {
        "nombre": "Check-up SOP",
        "valor": 4,
        "vsLM": -20,
        "nomLM": -1
      },
      {
        "nombre": "Consulta ginecológica",
        "valor": 1,
        "vsLM": null,
        "nuevo": true,
        "nomLM": 1
      },
      {
        "nombre": "Consulta Obstetricia",
        "valor": 1,
        "vsLM": null,
        "nuevo": true,
        "nomLM": 1
      },
      {
        "nombre": "Fertility Check up Hombres",
        "valor": 1,
        "vsLM": -83,
        "nomLM": -5
      }
    ],
    "GDL": [
      {
        "nombre": "Check up Ginecologico",
        "valor": 31,
        "vsLM": 0,
        "nomLM": 0
      },
      {
        "nombre": "Consulta primera vez",
        "valor": 17,
        "vsLM": -37,
        "nomLM": -10
      },
      {
        "nombre": "Fertility Check up Mujeres",
        "valor": 14,
        "vsLM": 27,
        "nomLM": 3
      },
      {
        "nombre": "Check up Integral",
        "valor": 10,
        "vsLM": -23,
        "nomLM": -3
      },
      {
        "nombre": "Check-up SOP",
        "valor": 7,
        "vsLM": -61,
        "nomLM": -11
      },
      {
        "nombre": "Fertility Check up Parejas",
        "valor": 3,
        "vsLM": -57,
        "nomLM": -4
      },
      {
        "nombre": "Consulta materno fetal",
        "valor": 1,
        "vsLM": null,
        "nuevo": true,
        "nomLM": 1
      },
      {
        "nombre": "Consulta Obstetricia",
        "valor": 1,
        "vsLM": -75,
        "nomLM": -3
      },
      {
        "nombre": "Consulta ginecológica",
        "valor": 1,
        "vsLM": -86,
        "nomLM": -6
      }
    ],
    "MTP": [
      {
        "nombre": "Consulta primera vez",
        "valor": 14,
        "vsLM": -44,
        "nomLM": -11
      },
      {
        "nombre": "Check up Ginecologico",
        "valor": 10,
        "vsLM": 400,
        "nomLM": 8
      },
      {
        "nombre": "Check up Integral",
        "valor": 2,
        "vsLM": null,
        "nuevo": true,
        "nomLM": 2
      }
    ],
    "total": [
      {
        "nombre": "Consulta primera vez",
        "valor": 103,
        "vsLM": -43,
        "nomLM": -77
      },
      {
        "nombre": "Check up Ginecologico",
        "valor": 49,
        "vsLM": 29,
        "nomLM": 11
      },
      {
        "nombre": "Fertility Check up Mujeres",
        "valor": 40,
        "vsLM": 21,
        "nomLM": 7
      },
      {
        "nombre": "Check up Integral",
        "valor": 19,
        "vsLM": 27,
        "nomLM": 4
      },
      {
        "nombre": "Fertility Check up Parejas",
        "valor": 12,
        "vsLM": -14,
        "nomLM": -2
      },
      {
        "nombre": "Check-up SOP",
        "valor": 11,
        "vsLM": -52,
        "nomLM": -12
      },
      {
        "nombre": "Consulta de Primera Vez IP's",
        "valor": 9,
        "vsLM": -31,
        "nomLM": -4
      },
      {
        "nombre": "Consulta ginecológica",
        "valor": 2,
        "vsLM": -71,
        "nomLM": -5
      },
      {
        "nombre": "Consulta Obstetricia",
        "valor": 2,
        "vsLM": -50,
        "nomLM": -2
      },
      {
        "nombre": "Fertility Check up Hombres",
        "valor": 1,
        "vsLM": -83,
        "nomLM": -5
      },
      {
        "nombre": "Consulta materno fetal",
        "valor": 1,
        "vsLM": null,
        "nuevo": true,
        "nomLM": 1
      }
    ]
  },
  "hubspot": {
    "leads": {
      "hist": [
        832,
        1059,
        1020,
        999,
        1752,
        1435,
        1533,
        1921,
        2090,
        2052,
        1740
      ],
      "actual": 947
    },
    "citas": {
      "hist": [
        188,
        230,
        318,
        328,
        367,
        315,
        419,
        501,
        471,
        528,
        429
      ],
      "actual": 184
    },
    "conversion_pct": {
      "hist": [
        23,
        22,
        31,
        33,
        21,
        22,
        27,
        26,
        23,
        26,
        25
      ],
      "actual": 19
    },
    "conversion_por_sede": {
      "CDMX": {
        "mensual": [
          26,
          27,
          38,
          41,
          21,
          25,
          33,
          24,
          23,
          30,
          32,
          22
        ],
        "total2026": 28,
        "leads": [
          481,
          482,
          473,
          513,
          922,
          686,
          657,
          788,
          1000,
          909,
          730,
          393
        ],
        "citas": [
          125,
          129,
          181,
          209,
          194,
          170,
          214,
          187,
          227,
          270,
          235,
          87
        ]
      },
      "GDL": {
        "mensual": [
          19,
          16,
          26,
          21,
          20,
          17,
          20,
          25,
          19,
          23,
          21,
          18
        ],
        "total2026": 21,
        "leads": [
          245,
          387,
          406,
          337,
          615,
          569,
          619,
          732,
          708,
          717,
          653,
          304
        ],
        "citas": [
          47,
          63,
          107,
          72,
          122,
          99,
          125,
          181,
          135,
          165,
          134,
          55
        ]
      },
      "MTP": {
        "mensual": [
          25,
          28,
          38,
          46,
          20,
          14,
          32,
          36,
          36,
          34,
          20,
          15
        ],
        "total2026": 30,
        "leads": [
          44,
          104,
          66,
          57,
          87,
          72,
          151,
          271,
          172,
          200,
          113,
          98
        ],
        "citas": [
          11,
          29,
          25,
          26,
          17,
          10,
          49,
          97,
          62,
          67,
          23,
          15
        ]
      }
    },
    "cohortes": [
      {
        "mes": "Ene-26",
        "leads": 832,
        "m0": 21,
        "m1": 1,
        "m2": 0,
        "sin": 78
      },
      {
        "mes": "Feb-26",
        "leads": 1059,
        "m0": 20,
        "m1": 2,
        "m2": 0,
        "sin": 78
      },
      {
        "mes": "Mar-26",
        "leads": 1020,
        "m0": 28,
        "m1": 1,
        "m2": 0,
        "sin": 71
      },
      {
        "mes": "Abr-26",
        "leads": 999,
        "m0": 31,
        "m1": 3,
        "m2": 0,
        "sin": 66
      },
      {
        "mes": "May-26",
        "leads": 1752,
        "m0": 19,
        "m1": 1,
        "m2": 1,
        "sin": 79
      },
      {
        "mes": "Jun-26",
        "leads": 1435,
        "m0": 20,
        "m1": 2,
        "m2": 0,
        "sin": 78
      },
      {
        "mes": "Jul-26",
        "leads": 1533,
        "m0": 24,
        "m1": 2,
        "m2": 0,
        "sin": 74
      },
      {
        "mes": "Ago-26",
        "leads": 1921,
        "m0": 24,
        "m1": 1,
        "m2": 0,
        "sin": 75
      },
      {
        "mes": "Sep-26",
        "leads": 2090,
        "m0": 21,
        "m1": 1,
        "m2": 0,
        "sin": 78
      },
      {
        "mes": "Oct-26",
        "leads": 2052,
        "m0": 23,
        "m1": 1,
        "m2": 0,
        "sin": 76
      },
      {
        "mes": "Nov-26",
        "leads": 1740,
        "m0": 21,
        "m1": 1,
        "m2": 0,
        "sin": 78
      },
      {
        "mes": "Dic-26",
        "leads": 947,
        "m0": 17,
        "m1": 0,
        "m2": 0,
        "sin": 83
      }
    ]
  },
  "subrogacion": {
    "total": {
      "labels": [
        "Ene",
        "Feb",
        "Mar",
        "Abr",
        "May",
        "Jun",
        "Jul",
        "Ago",
        "Sep",
        "Oct",
        "Nov"
      ],
      "hist": {
        "Valoración": [
          16,
          4,
          0,
          4,
          11,
          4,
          3,
          3,
          92,
          15,
          23
        ],
        "Programa Activo": [
          0,
          2,
          0,
          1,
          1,
          2,
          3,
          7,
          4,
          10,
          8
        ]
      },
      "actual": {
        "Valoración": {
          "pacientes": 1,
          "ingreso": 1422.41,
          "ticket": 1422.41
        },
        "Programa Activo": {
          "pacientes": 4,
          "ingreso": 840142.44,
          "ticket": 210035.61
        }
      },
      "totalPacientesYTD": {
        "Valoración": 176,
        "Programa Activo": 42
      },
      "ingresoYTD": 8456676.93
    },
    "CDMX": {
      "labels": [
        "Ene",
        "Feb",
        "Mar",
        "Abr",
        "May",
        "Jun",
        "Jul",
        "Ago",
        "Sep",
        "Oct",
        "Nov"
      ],
      "hist": {
        "Valoración": [
          16,
          4,
          0,
          4,
          11,
          4,
          3,
          3,
          91,
          15,
          22
        ],
        "Programa Activo": [
          0,
          1,
          0,
          1,
          1,
          2,
          3,
          7,
          4,
          10,
          8
        ]
      },
      "actual": {
        "Valoración": {
          "pacientes": 1,
          "ingreso": 1422.41,
          "ticket": 1422.41
        },
        "Programa Activo": {
          "pacientes": 4,
          "ingreso": 840142.44,
          "ticket": 210035.61
        }
      },
      "totalPacientesYTD": {
        "Valoración": 174,
        "Programa Activo": 41
      },
      "ingresoYTD": 8401073.49
    },
    "GDL": {
      "labels": [
        "Ene",
        "Feb",
        "Mar",
        "Abr",
        "May",
        "Jun",
        "Jul",
        "Ago",
        "Sep",
        "Oct",
        "Nov"
      ],
      "hist": {
        "Valoración": [
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          1,
          0,
          1
        ],
        "Programa Activo": [
          0,
          1,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0
        ]
      },
      "actual": {
        "Valoración": {
          "pacientes": 0,
          "ingreso": 0,
          "ticket": 0
        },
        "Programa Activo": {
          "pacientes": 0,
          "ingreso": 0,
          "ticket": 0
        }
      },
      "totalPacientesYTD": {
        "Valoración": 2,
        "Programa Activo": 1
      },
      "ingresoYTD": 55603.44
    },
    "MTP": {
      "labels": [
        "Ene",
        "Feb",
        "Mar",
        "Abr",
        "May",
        "Jun",
        "Jul",
        "Ago",
        "Sep",
        "Oct",
        "Nov"
      ],
      "hist": {
        "Valoración": [
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0
        ],
        "Programa Activo": [
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0
        ]
      },
      "actual": {
        "Valoración": {
          "pacientes": 0,
          "ingreso": 0,
          "ticket": 0
        },
        "Programa Activo": {
          "pacientes": 0,
          "ingreso": 0,
          "ticket": 0
        }
      },
      "totalPacientesYTD": {
        "Valoración": 0,
        "Programa Activo": 0
      },
      "ingresoYTD": 0
    }
  },
  "conceptos": {}
};
