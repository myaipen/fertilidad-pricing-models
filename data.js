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
window.DATA = {
  "corte": "6-dic-2026",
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
      "actual": 4.34,
      "proy": 17.08,
      "vsLM": -11,
      "vsU3M": 1,
      "nota": "DICIEMBRE AL CORTE DEL 6-DIC (4.55 de 23.2 días ponderados; Real = $4,344,297: CDMX $3.84M, Guadalajara $0.39M y Metepec $0.11M). Proyección $17.08M (rango $17.08M–$22.02M, el alto = sin ajuste estacional): -11% vs noviembre ($19.29M). Método (v2, 7-dic): Real + días ponderados restantes × ritmo de los 6 primeros días (sin almacenamientos/renovaciones de gametos ni subrogación) × factor de rampa × factor estacional. Rampa = cuánto más rápido se cobra el resto del mes que los 6 primeros días, medida en noviembre-26 (CDMX 1.57; GDL y MTP agrupadas 1.33; en octubre CDMX fue 2.04, se usa el valor más bajo). El método anterior mezclaba el ritmo de los 6 días con el promedio histórico sep–nov (69% al histórico) y no consideraba que los primeros días del mes siempre cobran menos que el resto: dejaba la proyección de CDMX por debajo de noviembre y octubre pese a llevar más acumulado que ambos al mismo día. Cola de almacenamientos según el máximo avance histórico a esta fecha; subrogación = real + 50% del promedio sep–nov por el resto del mes. Pesos de días: lun–vie 1, sáb 0.55, dom 0; feriados (25-dic) 0; 24 y 31-dic 0.5 (supuesto). Factor estacional de diciembre calibrado con dic-25 vs sep–nov-25 (CDMX 0.74, GDL 0.50, MTP 0.51; una sola observación, por eso se publica también el rango alto). Diciembre 2025 cayó -26% (CDMX), -54% (GDL) y -42% (MTP) vs noviembre 2025."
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
      "actual": 701,
      "proy": 2894,
      "vsLM": -19,
      "vsU3M": -15,
      "nota": "Real al 6-dic: 701 líneas de cargo (CDMX 539, GDL 121, MTP 41). Proyección 2,894 (ritmo de los 6 primeros días × rampa de noviembre en líneas (CDMX 1.37, GDL/MTP 1.37), sin líneas de almacenamiento, con el mismo factor estacional): -19% vs noviembre (3,574)."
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
      "actual": 363,
      "proy": 866,
      "vsLM": -20,
      "vsU3M": -23,
      "nota": "Real al 6-dic: 363 pacientes únicos (CDMX 292, GDL 55, MTP 16; suma por sede). Proyección 866 = atenciones proyectadas × razón pacientes/atención de la sede: -20% vs noviembre (1,084)."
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
      "real": 42,
      "agendado": 176,
      "proy": 218,
      "vsLM": -37,
      "vsU3M": -31,
      "nota": "Diciembre al corte del 6-dic: 42 consultas de primera vez terminadas (CDMX 26, GDL 11, MTP 5; grupo Primera Vez completo en vRepro, incluye check-ups y consultas ginecológicas) y agenda pendiente de 99 citas (7 al 31-dic). Proyección 218 (rango 206–232; piso 121 = real + agenda × show rate 80%): -37% vs noviembre (346). La agenda de diciembre aún no madura y se aplicó estacionalidad (0.714 vs sep–nov) y días hábiles ponderados (24 y 31-dic medio día). Por clase (nuevo filtro): real 1–6 dic Fertilidad 32 / Ginecología 10; proyección Fertilidad 161 / Ginecología 57. No Show 16.0% (8 inasistencias sobre 50 citas de primera vez, del 1 al 6-dic; CDMX 4, GDL 1 y MTP 3). Benito Juárez (Dra. Mónica Olavarria): 0 en lo que va del mes.",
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
        19.0
      ],
      "actual": 16.0,
      "prom": 14.9,
      "deltaPts": 1.1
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
        "actual": 3.84,
        "proy": 15.3,
        "vsLM": -8,
        "vsU3M": 5,
        "nota": "Real al 6-dic $3.84M (noviembre al mismo día: $3.01M; octubre: $1.69M); proyección $15.30M (-8% vs noviembre, $16.64M). Subrogación proyectada $1.43M (Real $0.84M: 3 paquetes All Inclusive + 1 paquete con donante en fresco)."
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
        "actual": 539,
        "proy": 2292,
        "vsLM": -16,
        "vsU3M": -11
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
        "actual": 292,
        "proy": 627,
        "vsLM": -16,
        "vsU3M": -20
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
        "real": 26,
        "agendado": 99,
        "proy": 125,
        "vsLM": -35,
        "vsU3M": -22,
        "top_cat": "Consulta primera vez",
        "top_n": 74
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
        "actual": 13.3,
        "prom": 12.6,
        "deltaPts": 0.7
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
        "actual": 0.39,
        "proy": 1.38,
        "vsLM": -41,
        "vsU3M": -29,
        "nota": "Real al 6-dic $0.39M; proyección $1.38M (-41% vs noviembre, $2.33M). Incluye donante en fresco Ovodonors $87K (1-dic) y una carga/cancelación de PGT-A de 200 uds el 1-dic que netea en cero."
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
        "actual": 121,
        "proy": 447,
        "vsLM": -33,
        "vsU3M": -29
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
        "actual": 55,
        "proy": 178,
        "vsLM": -33,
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
        "real": 11,
        "agendado": 59,
        "proy": 70,
        "vsLM": -42,
        "vsU3M": -40,
        "top_cat": "Check up Ginecologico",
        "top_n": 20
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
        "actual": 8.3,
        "prom": 16.0,
        "deltaPts": -7.7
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
        "actual": 0.11,
        "proy": 0.399,
        "vsLM": 24,
        "vsU3M": -16,
        "nota": "Real al 6-dic $110.3K (41 líneas de cargo); proyección $399K (24% vs noviembre, $322K)."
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
        "actual": 41,
        "proy": 155,
        "vsLM": -20,
        "vsU3M": -25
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
        "actual": 16,
        "proy": 61,
        "vsLM": -20,
        "vsU3M": -22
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
        "real": 5,
        "agendado": 18,
        "proy": 23,
        "vsLM": -32,
        "vsU3M": -38,
        "top_cat": "Consulta primera vez",
        "top_n": 16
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
        "actual": 37.5,
        "prom": 23.5,
        "deltaPts": 14.0
      }
    }
  },
  "servicios": {
    "total": [
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 4.11,
        "vsLM": -12,
        "vsU3M": 1
      },
      {
        "nombre": "Congelación de Gametos",
        "valor": 3.68,
        "vsLM": -5,
        "vsU3M": 1
      },
      {
        "nombre": "Farmacia",
        "valor": 3.51,
        "vsLM": -16,
        "vsU3M": 2
      },
      {
        "nombre": "Laboratorio",
        "valor": 2.62,
        "vsLM": -2,
        "vsU3M": 1
      },
      {
        "nombre": "Subrogación",
        "valor": 1.43,
        "vsLM": -27,
        "vsU3M": -3
      },
      {
        "nombre": "Donación",
        "valor": 0.87,
        "vsLM": -22,
        "vsU3M": 1
      },
      {
        "nombre": "Consultas",
        "valor": 0.39,
        "vsLM": -8,
        "vsU3M": -11
      },
      {
        "nombre": "Procedimientos / Quirúrgicos",
        "valor": 0.31,
        "vsLM": 30,
        "vsU3M": 0
      },
      {
        "nombre": "Imágenes",
        "valor": 0.09,
        "vsLM": 33,
        "vsU3M": -1
      },
      {
        "nombre": "Wellness",
        "valor": 0.05,
        "vsLM": 11,
        "vsU3M": -2
      },
      {
        "nombre": "Otros",
        "valor": 0.03,
        "vsLM": -20,
        "vsU3M": 2
      }
    ],
    "CDMX": [
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 3.68,
        "vsLM": -6,
        "vsU3M": 6
      },
      {
        "nombre": "Congelación de Gametos",
        "valor": 3.27,
        "vsLM": -3,
        "vsU3M": 6
      },
      {
        "nombre": "Farmacia",
        "valor": 3.15,
        "vsLM": -15,
        "vsU3M": 6
      },
      {
        "nombre": "Laboratorio",
        "valor": 2.35,
        "vsLM": 9,
        "vsU3M": 6
      },
      {
        "nombre": "Subrogación",
        "valor": 1.43,
        "vsLM": -26,
        "vsU3M": -2
      },
      {
        "nombre": "Donación",
        "valor": 0.78,
        "vsLM": -24,
        "vsU3M": 6
      },
      {
        "nombre": "Procedimientos / Quirúrgicos",
        "valor": 0.27,
        "vsLM": 46,
        "vsU3M": 6
      },
      {
        "nombre": "Consultas",
        "valor": 0.22,
        "vsLM": 17,
        "vsU3M": 6
      },
      {
        "nombre": "Imágenes",
        "valor": 0.07,
        "vsLM": 69,
        "vsU3M": 6
      },
      {
        "nombre": "Wellness",
        "valor": 0.04,
        "vsLM": 21,
        "vsU3M": 6
      },
      {
        "nombre": "Otros",
        "valor": 0.02,
        "vsLM": -26,
        "vsU3M": 6
      }
    ],
    "GDL": [
      {
        "nombre": "Congelación de Gametos",
        "valor": 0.37,
        "vsLM": -25,
        "vsU3M": -28
      },
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 0.3,
        "vsLM": -58,
        "vsU3M": -28
      },
      {
        "nombre": "Laboratorio",
        "valor": 0.22,
        "vsLM": -52,
        "vsU3M": -28
      },
      {
        "nombre": "Farmacia",
        "valor": 0.2,
        "vsLM": -25,
        "vsU3M": -28
      },
      {
        "nombre": "Consultas",
        "valor": 0.15,
        "vsLM": -29,
        "vsU3M": -28
      },
      {
        "nombre": "Donación",
        "valor": 0.09,
        "vsLM": 2,
        "vsU3M": -28
      },
      {
        "nombre": "Procedimientos / Quirúrgicos",
        "valor": 0.04,
        "vsLM": -30,
        "vsU3M": -28
      },
      {
        "nombre": "Imágenes",
        "valor": 0.01,
        "vsLM": -29,
        "vsU3M": -28
      },
      {
        "nombre": "Wellness",
        "valor": 0.01,
        "vsLM": -22,
        "vsU3M": -28
      },
      {
        "nombre": "Subrogación",
        "valor": 0.0,
        "vsLM": -100,
        "vsU3M": -100
      },
      {
        "nombre": "Otros",
        "valor": 0.0,
        "vsLM": 0,
        "vsU3M": -28
      }
    ],
    "MTP": [
      {
        "nombre": "Farmacia",
        "valor": 0.16,
        "vsLM": -17,
        "vsU3M": -16
      },
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 0.13,
        "vsLM": 487,
        "vsU3M": -16
      },
      {
        "nombre": "Laboratorio",
        "valor": 0.05,
        "vsLM": -21,
        "vsU3M": -16
      },
      {
        "nombre": "Congelación de Gametos",
        "valor": 0.04,
        "vsLM": 492,
        "vsU3M": -16
      },
      {
        "nombre": "Consultas",
        "valor": 0.02,
        "vsLM": -26,
        "vsU3M": -16
      },
      {
        "nombre": "Imágenes",
        "valor": 0.0,
        "vsLM": -46,
        "vsU3M": -16
      },
      {
        "nombre": "Wellness",
        "valor": 0.0,
        "vsLM": 1,
        "vsU3M": -16
      }
    ]
  },
  "highlights": {
    "total": [
      "Diciembre al corte del 6-dic: $4.34M reales sin IVA (CDMX $3.84M, GDL $0.39M, MTP $0.11M); proyección al cierre $17.08M (-11% vs noviembre, $19.29M). La proyección aplica la rampa de cobro de noviembre y la estacionalidad de diciembre (en 2025 diciembre cayó 26% en CDMX, 54% en GDL y 42% en MTP vs noviembre); sin ajuste estacional el escenario alto es $22.02M.",
      "Los días fuertes fueron el martes 2-dic ($1.58M, con $0.89M de renovaciones/almacenamiento de gametos en CDMX) y el viernes 4-dic ($1.46M, con 3 paquetes All Inclusive de subrogación por $0.54M); el 1-dic entró un paquete de subrogación con donante en fresco por $0.30M.",
      "Por servicio (proyección): Tratamientos FIV/ICSI $4.11M, Congelación de Gametos $3.68M, Farmacia $3.51M, Laboratorio $2.62M, Subrogación $1.43M. Subrogación real a la fecha: $0.84M (4 programas). Donación (Ovodonors / banco) se muestra aparte.",
      "Atenciones 701 reales (2,894 proyectadas) y Pacientes únicos 363 (866 proyectados).",
      "Consultas de primera vez 42 al 6-dic (proyección 218: Fertilidad 161 / Ginecología 57); HubSpot (Interesa2): 396 leads y 70 citas agendadas (18% al corte; el mes es parcial). Ver cada sección (corte 6-dic)."
    ],
    "CDMX": [
      "CDMX al corte del 6-dic: $3.84M reales sin IVA (88% de la venta del mes a la fecha; 27% más que noviembre al mismo día); proyección $15.30M (-8% vs noviembre) con rampa de noviembre y estacionalidad (dic-25 cayó 26% vs nov-25 en CDMX).",
      "539 atenciones y 292 pacientes únicos al 6-dic. Consultas de primera vez: 26 reales (proyección 125, -35% vs noviembre); No Show 13.3%.",
      "HubSpot (Interesa2) al 6-dic (Ciudad de México + Benito Juárez): 165 leads y 34 citas agendadas (21% de conversión al corte; en noviembre cerró en 32%). El mes es parcial: los deals recientes aún no completan su ventana para agendar."
    ],
    "GDL": [
      "Guadalajara al 6-dic: $0.39M reales sin IVA; la proyección de diciembre incorpora estacionalidad (dic-25 cayó 54% vs nov-25 en GDL).",
      "121 atenciones y 55 pacientes únicos al 6-dic. Consultas de primera vez: 11 reales (proyección 70, -42% vs noviembre); No Show 8.3%. Ginecología pesa más aquí (7 de 11 reales).",
      "HubSpot (Interesa2) al 6-dic (Guadalajara + Puerto Vallarta + Sahuayo): 122 leads y 19 citas agendadas (16% de conversión al corte; en noviembre 21%). El mes es parcial."
    ],
    "MTP": [
      "Metepec al 6-dic: $0.11M reales sin IVA; la proyección de diciembre incorpora estacionalidad (dic-25 cayó 42% vs nov-25 en MTP).",
      "41 atenciones y 16 pacientes únicos al 6-dic. Consultas de primera vez: 5 reales (proyección 23, -32% vs noviembre); No Show 37.5% (3 de 8 citas).",
      "HubSpot (Interesa2) al 6-dic (Metepec): 33 leads y 4 citas agendadas (12% de conversión al corte; en noviembre 20%). El mes es parcial."
    ]
  },
  "consultas_ranking": {
    "CDMX": [
      {
        "nombre": "Consulta primera vez",
        "valor": 74,
        "vsLM": -42,
        "nomLM": -54
      },
      {
        "nombre": "Fertility Check up Mujeres",
        "valor": 22,
        "vsLM": 0,
        "nomLM": 0
      },
      {
        "nombre": "Consulta de Primera Vez IP's",
        "valor": 9,
        "vsLM": -31,
        "nomLM": -4
      },
      {
        "nombre": "Fertility Check up Parejas",
        "valor": 7,
        "vsLM": 0,
        "nomLM": 0
      },
      {
        "nombre": "Check up Ginecologico",
        "valor": 5,
        "vsLM": 0,
        "nomLM": 0
      },
      {
        "nombre": "Fertility Check up Hombres",
        "valor": 3,
        "vsLM": -50,
        "nomLM": -3
      },
      {
        "nombre": "Check-up SOP",
        "valor": 2,
        "vsLM": -60,
        "nomLM": -3
      },
      {
        "nombre": "Check up Integral",
        "valor": 2,
        "vsLM": 0,
        "nomLM": 0
      },
      {
        "nombre": "Asesoria catalogos",
        "valor": 1,
        "vsLM": -67,
        "nomLM": -2
      }
    ],
    "GDL": [
      {
        "nombre": "Check up Ginecologico",
        "valor": 20,
        "vsLM": -35,
        "nomLM": -11
      },
      {
        "nombre": "Consulta primera vez",
        "valor": 14,
        "vsLM": -48,
        "nomLM": -13
      },
      {
        "nombre": "Check-up SOP",
        "valor": 11,
        "vsLM": -39,
        "nomLM": -7
      },
      {
        "nombre": "Fertility Check up Mujeres",
        "valor": 8,
        "vsLM": -27,
        "nomLM": -3
      },
      {
        "nombre": "Check up Integral",
        "valor": 8,
        "vsLM": -38,
        "nomLM": -5
      },
      {
        "nombre": "Consulta ginecológica",
        "valor": 3,
        "vsLM": -57,
        "nomLM": -4
      },
      {
        "nombre": "Fertility Check up Parejas",
        "valor": 3,
        "vsLM": -57,
        "nomLM": -4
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
        "vsLM": -50,
        "nomLM": -1
      }
    ],
    "MTP": [
      {
        "nombre": "Consulta primera vez",
        "valor": 16,
        "vsLM": -36,
        "nomLM": -9
      },
      {
        "nombre": "Check up Ginecologico",
        "valor": 3,
        "vsLM": 50,
        "nomLM": 1
      },
      {
        "nombre": "Fertility Check up Mujeres",
        "valor": 2,
        "vsLM": -60,
        "nomLM": -3
      },
      {
        "nombre": "Fertility Check up Parejas",
        "valor": 1,
        "vsLM": -50,
        "nomLM": -1
      },
      {
        "nombre": "Check-up SOP",
        "valor": 1,
        "vsLM": null,
        "nuevo": true,
        "nomLM": 1
      }
    ],
    "total": [
      {
        "nombre": "Consulta primera vez",
        "valor": 104,
        "vsLM": -42,
        "nomLM": -76
      },
      {
        "nombre": "Fertility Check up Mujeres",
        "valor": 32,
        "vsLM": -16,
        "nomLM": -6
      },
      {
        "nombre": "Check up Ginecologico",
        "valor": 28,
        "vsLM": -26,
        "nomLM": -10
      },
      {
        "nombre": "Check-up SOP",
        "valor": 14,
        "vsLM": -39,
        "nomLM": -9
      },
      {
        "nombre": "Fertility Check up Parejas",
        "valor": 11,
        "vsLM": -31,
        "nomLM": -5
      },
      {
        "nombre": "Check up Integral",
        "valor": 10,
        "vsLM": -33,
        "nomLM": -5
      },
      {
        "nombre": "Consulta de Primera Vez IP's",
        "valor": 9,
        "vsLM": -31,
        "nomLM": -4
      },
      {
        "nombre": "Fertility Check up Hombres",
        "valor": 4,
        "vsLM": -50,
        "nomLM": -4
      },
      {
        "nombre": "Consulta ginecológica",
        "valor": 3,
        "vsLM": -57,
        "nomLM": -4
      },
      {
        "nombre": "Consulta Obstetricia",
        "valor": 2,
        "vsLM": -50,
        "nomLM": -2
      },
      {
        "nombre": "Asesoria catalogos",
        "valor": 1,
        "vsLM": -75,
        "nomLM": -3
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
      "actual": 396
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
      "actual": 70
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
      "actual": 18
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
          21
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
          165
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
          34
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
          16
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
          122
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
          19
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
          12
        ],
        "total2026": 31,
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
          33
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
          4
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
        "leads": 396,
        "m0": 14,
        "m1": 0,
        "m2": 0,
        "sin": 86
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
          "pacientes": 0,
          "ingreso": 0,
          "ticket": 0
        },
        "Programa Activo": {
          "pacientes": 4,
          "ingreso": 840142.44,
          "ticket": 210035.61
        }
      },
      "totalPacientesYTD": {
        "Valoración": 175,
        "Programa Activo": 42
      },
      "ingresoYTD": 8455254.52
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
          "pacientes": 0,
          "ingreso": 0,
          "ticket": 0
        },
        "Programa Activo": {
          "pacientes": 4,
          "ingreso": 840142.44,
          "ticket": 210035.61
        }
      },
      "totalPacientesYTD": {
        "Valoración": 173,
        "Programa Activo": 41
      },
      "ingresoYTD": 8399651.08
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
