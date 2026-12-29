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

// Este archivo es el RESPALDO ESTÁTICO si el fetch en vivo (data-live.js) falla. Proyección central de ingresos = Base!F del Sheet
// (ritmo por día hábil ponderado con peso por recencia); Atenciones/Pacientes por curva de ritmo por sede; Consultas por ritmo (sin agenda).
// Highlights manuales. Ingresos, Atenciones, Pacientes, Servicios y Subrogación al 18-nov (cargos de vRepro; el Drive de Cargos llega al 31-oct).
// Consultas (primera vez), No Show y ranking de consultas actualizados al 18-nov (vRepro, Primera Vez Terminada / No Asiste). HubSpot (leads, citas, cohortes, mecanismos) también al 18-nov. Conversión (data_conv.js) se refresca por separado.
// ACTUALIZADO 29-dic-2026: CORTE 28-dic-2026 (diciembre, días 1 al 28). Ingresos (remanente 29–31-dic = ventas del 28-dic × 1.2, recalibrado con la venta real del lunes 28), Atenciones, Pacientes, Servicios, Consultas (incl. clase Fertilidad/Ginecología en data_clase.js), No Show, ranking, Subrogación (pacientes) y Highlights al 28-dic. Medifert, IECH y Clínica Valle siguen con sus reportes anteriores. HubSpot (leads 1,907 y citas 414, mecanismos, clínicas, cohortes y periodos; citas por entrada a la etapa Cita Médica Agendada) al 28-dic.
window.DATA = {
  "corte": "28-dic-2026",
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
      "actual": 13.745,
      "proy": 14.3,
      "vsLM": -26,
      "vsU3M": -16,
      "nota": "DICIEMBRE AL CORTE DEL 28-DIC (20.7 de 23.2 días ponderados; Real = $13,744,585 sin IVA: CDMX $11.36M, Guadalajara $1.75M y Metepec $0.64M). Proyección $14.30M (rango $14.02M–$14.67M): -26% vs noviembre ($19.29M) y +94% vs diciembre 2025 ($7.36M). Método (recalibrado este corte): quedan 29, 30 (martes y miércoles) y 31-dic (jueves, medio día). El lunes 28-dic vendió $0.46M (CDMX $0.42M), unas 5 veces lo que predecía el método anterior (factor 0.33 de 2025 sobre el ritmo del 22–26-dic, ~$0.09M), así que el remanente pasa a basarse en la venta real del 28-dic: remanente = cargos del 28-dic × 1.2 (29 y 30-dic al 50% de un lunes, 31-dic al 20%), con la mezcla por servicio del 22 al 28-dic; rango bajo ×0.6 y alto ×2.0. Remanente central $0.56M (antes $0.31M); con el criterio anterior el cierre sería $13.60M. Del 22 al 28-dic: 22-dic $0.36M, 23-dic $0.28M, 24-dic $0.12M, 26-dic $0.06M, 28-dic $0.46M; 25 y 27-dic sin cargos. La semana del 21 al 27-dic cerró en $1.29M (14–20-dic: $4.03M)."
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
      "actual": 2507,
      "proy": 2664,
      "vsLM": -25,
      "vsU3M": -22,
      "nota": "Real al 28-dic: 2,507 líneas de cargo (CDMX 1,818, GDL 503, MTP 186). Proyección 2,664 (real + líneas del 28-dic × 1.2 para 29–31-dic: CDMX 84, GDL 43, MTP 3 líneas el 28): -25% vs noviembre (3,574)."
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
      "actual": 838,
      "proy": 883,
      "vsLM": -19,
      "vsU3M": -21,
      "nota": "Real al 28-dic: 838 pacientes únicos (CDMX 585, GDL 204, MTP 49; suma por sede). Proyección 883 = real + atenciones restantes × tasa de pacientes nuevos del 22 al 28-dic (CDMX 23%, GDL 41%, MTP 28%): -19% vs noviembre (1,084)."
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
      "real": 222,
      "agendado": 33,
      "proy": 246,
      "vsLM": -29,
      "vsU3M": -22,
      "nota": "Diciembre al corte del 28-dic: 222 consultas de primera vez terminadas (CDMX 120, GDL 81, MTP 21; grupo Primera Vez completo en vRepro, incluye check-ups y consultas ginecológicas) y agenda pendiente de 33 citas (29 al 31-dic, Citado/Confirmada/En Consulta: CDMX 18, GDL 15, MTP 0). Proyección 246 (rango 245–248; piso 243 = real + agenda × show rate por sede: CDMX 65%, GDL 72%, MTP 70%, con -10% adicional en 29, 30 y 31-dic): -29% vs noviembre (346). El lunes 28-dic se terminaron 10 consultas (CDMX 5, GDL 4, MTP 1) y la agenda restante ya está casi toda registrada, así que el ritmo para 29–31-dic se topa en esa agenda. Por clase: real 1–28 dic Fertilidad 143 / Ginecología 79; proyección Fertilidad 161 / Ginecología 85. No Show 19.8% (53 inasistencias sobre 268 citas de primera vez, del 1 al 28-dic; CDMX 27, GDL 15 y MTP 11). Benito Juárez (Dra. Mónica Olavarria): 8 al 20-dic (sin actualizar). La agenda cuenta también las citas Confirmadas.",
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
      "actual": 19.8,
      "prom": 14.9,
      "deltaPts": 4.9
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
        "actual": 11.357,
        "proy": 11.856,
        "vsLM": -29,
        "vsU3M": -19,
        "nota": "Real al 28-dic $11.36M; proyección $11.86M (-29% vs noviembre, $16.64M; +81% vs diciembre 2025, $6.55M); remanente $0.50M para 29–31-dic (cargos del 28-dic × 1.2). El lunes 28-dic CDMX vendió $0.42M (84 líneas de cargo), vs $0.21M de remanente que proyectaba el corte anterior para los 4 días. Subrogación real $1.27M (5 programas + 8 valoraciones). Incluye PGT-A por $2.12M en el mes."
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
        "actual": 1818,
        "proy": 1919,
        "vsLM": -29,
        "vsU3M": -26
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
        "actual": 585,
        "proy": 608,
        "vsLM": -18,
        "vsU3M": -22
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
        "real": 120,
        "agendado": 18,
        "proy": 132,
        "vsLM": -31,
        "vsU3M": -18,
        "top_cat": "Consulta primera vez",
        "top_n": 63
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
        "actual": 18.9,
        "prom": 12.6,
        "deltaPts": 6.3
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
        "actual": 1.748,
        "proy": 1.795,
        "vsLM": -23,
        "vsU3M": -8,
        "nota": "Real al 28-dic $1.75M; proyección $1.80M (-23% vs noviembre, $2.33M; +239% vs diciembre 2025, $0.53M); remanente $0.05M para 29–31-dic (cargos del 28-dic $40K × 1.2). Del 21 al 28-dic sumó $0.28M (22-dic $0.10M, 23-dic $0.10M, 28-dic $0.04M). Incluye donante en fresco Ovodonors $87K (1-dic) y donante de esperma en fresco $35K."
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
        "actual": 503,
        "proy": 555,
        "vsLM": -16,
        "vsU3M": -11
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
        "actual": 204,
        "proy": 225,
        "vsLM": -15,
        "vsU3M": -15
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
        "real": 81,
        "agendado": 15,
        "proy": 92,
        "vsLM": -24,
        "vsU3M": -22,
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
        "actual": 16.1,
        "prom": 16,
        "deltaPts": 0.1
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
        "actual": 0.64,
        "proy": 0.649,
        "vsLM": 102,
        "vsU3M": 37,
        "nota": "Real al 28-dic $640K; proyección $649K, +102% vs noviembre ($322K) por el peso de los 5 paquetes FIV con 3 transferencias ($287K en el mes) y +133% vs diciembre 2025 ($278K); remanente $9K para 29–31-dic (28-dic: $8K)."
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
        "actual": 186,
        "proy": 190,
        "vsLM": -2,
        "vsU3M": -7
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
        "actual": 49,
        "proy": 50,
        "vsLM": -34,
        "vsU3M": -36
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
        "real": 21,
        "agendado": 0,
        "proy": 22,
        "vsLM": -35,
        "vsU3M": -41,
        "top_cat": "Consulta primera vez",
        "top_n": 12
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
        "actual": 34.4,
        "prom": 23.5,
        "deltaPts": 10.9
      }
    }
  },
  "servicios": {
    "total": [
      {
        "nombre": "Laboratorio",
        "valor": 3.36,
        "vsLM": 25,
        "vsU3M": 30
      },
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 3.04,
        "vsLM": -35,
        "vsU3M": -25
      },
      {
        "nombre": "Congelación de Gametos",
        "valor": 2.99,
        "vsLM": -23,
        "vsU3M": -18
      },
      {
        "nombre": "Farmacia",
        "valor": 2.4,
        "vsLM": -43,
        "vsU3M": -30
      },
      {
        "nombre": "Subrogación",
        "valor": 1.28,
        "vsLM": -35,
        "vsU3M": -13
      },
      {
        "nombre": "Procedimientos / Quirúrgicos",
        "valor": 0.42,
        "vsLM": 74,
        "vsU3M": 35
      },
      {
        "nombre": "Consultas",
        "valor": 0.38,
        "vsLM": -10,
        "vsU3M": -13
      },
      {
        "nombre": "Donación",
        "valor": 0.32,
        "vsLM": -72,
        "vsU3M": -63
      },
      {
        "nombre": "Imágenes",
        "valor": 0.08,
        "vsLM": 17,
        "vsU3M": -13
      },
      {
        "nombre": "Wellness",
        "valor": 0.03,
        "vsLM": -25,
        "vsU3M": -34
      },
      {
        "nombre": "Otros",
        "valor": 0,
        "vsLM": -92,
        "vsU3M": -90
      }
    ],
    "CDMX": [
      {
        "nombre": "Laboratorio",
        "valor": 2.81,
        "vsLM": 30,
        "vsU3M": 26
      },
      {
        "nombre": "Congelación de Gametos",
        "valor": 2.56,
        "vsLM": -24,
        "vsU3M": -17
      },
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 2.46,
        "vsLM": -38,
        "vsU3M": -30
      },
      {
        "nombre": "Farmacia",
        "valor": 1.95,
        "vsLM": -47,
        "vsU3M": -34
      },
      {
        "nombre": "Subrogación",
        "valor": 1.28,
        "vsLM": -34,
        "vsU3M": -12
      },
      {
        "nombre": "Procedimientos / Quirúrgicos",
        "valor": 0.33,
        "vsLM": 73,
        "vsU3M": 26
      },
      {
        "nombre": "Consultas",
        "valor": 0.2,
        "vsLM": 3,
        "vsU3M": -7
      },
      {
        "nombre": "Donación",
        "valor": 0.2,
        "vsLM": -81,
        "vsU3M": -73
      },
      {
        "nombre": "Imágenes",
        "valor": 0.05,
        "vsLM": 11,
        "vsU3M": -31
      },
      {
        "nombre": "Wellness",
        "valor": 0.03,
        "vsLM": -17,
        "vsU3M": -27
      },
      {
        "nombre": "Otros",
        "valor": 0,
        "vsLM": -92,
        "vsU3M": -89
      }
    ],
    "GDL": [
      {
        "nombre": "Laboratorio",
        "valor": 0.51,
        "vsLM": 13,
        "vsU3M": 71
      },
      {
        "nombre": "Congelación de Gametos",
        "valor": 0.35,
        "vsLM": -29,
        "vsU3M": -32
      },
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 0.28,
        "vsLM": -61,
        "vsU3M": -34
      },
      {
        "nombre": "Farmacia",
        "valor": 0.26,
        "vsLM": -2,
        "vsU3M": -5
      },
      {
        "nombre": "Consultas",
        "valor": 0.17,
        "vsLM": -20,
        "vsU3M": -19
      },
      {
        "nombre": "Donación",
        "valor": 0.12,
        "vsLM": 38,
        "vsU3M": -2
      },
      {
        "nombre": "Procedimientos / Quirúrgicos",
        "valor": 0.07,
        "vsLM": 34,
        "vsU3M": 38
      },
      {
        "nombre": "Imágenes",
        "valor": 0.02,
        "vsLM": 67,
        "vsU3M": 70
      },
      {
        "nombre": "Wellness",
        "valor": 0.01,
        "vsLM": -45,
        "vsU3M": -49
      },
      {
        "nombre": "Subrogación",
        "valor": 0,
        "vsLM": -100,
        "vsU3M": -100
      }
    ],
    "MTP": [
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 0.3,
        "vsLM": 1295,
        "vsU3M": 100
      },
      {
        "nombre": "Farmacia",
        "valor": 0.18,
        "vsLM": -6,
        "vsU3M": -4
      },
      {
        "nombre": "Congelación de Gametos",
        "valor": 0.08,
        "vsLM": 1244,
        "vsU3M": 92
      },
      {
        "nombre": "Laboratorio",
        "valor": 0.04,
        "vsLM": -42,
        "vsU3M": -38
      },
      {
        "nombre": "Consultas",
        "valor": 0.02,
        "vsLM": -27,
        "vsU3M": -17
      },
      {
        "nombre": "Procedimientos / Quirúrgicos",
        "valor": 0.02,
        "vsLM": 0,
        "vsU3M": 0
      },
      {
        "nombre": "Imágenes",
        "valor": 0.01,
        "vsLM": -33,
        "vsU3M": 5
      },
      {
        "nombre": "Wellness",
        "valor": 0,
        "vsLM": -100,
        "vsU3M": -100
      }
    ]
  },
  "highlights": {
    "total": [
      "Diciembre al corte del 28-dic: $13.74M reales sin IVA (CDMX $11.36M, GDL $1.75M, MTP $0.64M); proyección al cierre $14.30M (rango $14.02M–$14.67M; -26% vs noviembre, $19.29M; +94% vs diciembre 2025, $7.36M). Quedan 29, 30 y 31-dic: el lunes 28-dic vendió $0.46M (CDMX $0.42M), ~5 veces lo que predecía el método anterior, así que el remanente ($0.56M) se recalibró con la venta real del 28-dic × 1.2 (29 y 30-dic al 50% de un lunes, 31-dic al 20%). Con el criterio anterior el cierre sería $13.60M.",
      "Días fuertes del mes: miércoles 2-dic ($1.57M, con $0.74M de renovaciones/almacenamiento de gametos en CDMX), viernes 4-dic ($1.31M), lunes 14-dic ($1.19M) y miércoles 16-dic ($1.04M, con $0.60M de subrogación). Semanas: 30-nov al 6-dic $4.15M en dic; 7–13-dic $3.81M; 14–20-dic $4.03M; 21–27-dic $1.29M (lun 21 $0.46M, 22 $0.36M, 23 $0.28M, 24 $0.12M, 26 $0.06M; 25 y 27-dic sin cargos); lunes 28-dic $0.46M.",
      "Por servicio (proyección): Laboratorio $3.36M, Tratamientos FIV/ICSI $3.04M, Congelación de Gametos $2.99M, Farmacia $2.40M, Subrogación $1.28M. Subrogación real a la fecha $1.27M (5 programas + 8 valoraciones).",
      "Atenciones 2,507 reales (2,664 proyectadas) y Pacientes únicos 838 (883 proyectados).",
      "Consultas de primera vez 222 al 28-dic (proyección 246: Fertilidad 161 / Ginecología 85); HubSpot (Interesa2) al 28-dic: 1,907 leads y 414 citas agendadas en diciembre (22% de conversión al corte). Ver cada sección."
    ],
    "CDMX": [
      "CDMX al corte del 28-dic: $11.36M reales sin IVA (96% de la proyección de $11.86M, -29% vs noviembre y +81% vs diciembre 2025). Remanente de $0.50M para 29–31-dic (cargos del 28-dic × 1.2); el lunes 28-dic vendió $0.42M. Subrogación $1.27M real; PGT-A $2.12M en el mes.",
      "1,818 atenciones y 585 pacientes únicos al 28-dic. Consultas de primera vez: 120 reales (proyección 132, -31% vs noviembre); No Show 18.9% (27 de 143 citas).",
      "HubSpot (Interesa2) al 28-dic (Ciudad de México + Benito Juárez): 804 leads y 199 citas agendadas en diciembre (25% de conversión al corte)."
    ],
    "GDL": [
      "Guadalajara al 28-dic: $1.75M reales sin IVA; proyección $1.80M (-23% vs noviembre, +239% vs diciembre 2025); remanente $0.05M para 29–31-dic. Del 21 al 28-dic sumó $0.28M.",
      "503 atenciones y 204 pacientes únicos al 28-dic. Consultas de primera vez: 81 reales (proyección 92, -24% vs noviembre); No Show 16.1% (15 de 93 citas). Ginecología pesa más aquí.",
      "HubSpot (Interesa2) al 28-dic (Guadalajara + Puerto Vallarta + Sahuayo): 624 leads y 155 citas agendadas en diciembre (25% de conversión al corte)."
    ],
    "MTP": [
      "Metepec al 28-dic: $0.64M reales sin IVA; proyección $0.65M (+102% vs noviembre $0.32M por los paquetes FIV con 3 transferencias).",
      "186 atenciones y 49 pacientes únicos al 28-dic. Consultas de primera vez: 21 reales (proyección 22, -35% vs noviembre); No Show 34.4% (11 de 32 citas).",
      "HubSpot (Interesa2) al 28-dic (Metepec): 167 leads y 24 citas agendadas en diciembre (14% de conversión al corte)."
    ]
  },
  "consultas_ranking": {
    "CDMX": [
      {
        "nombre": "Consulta primera vez",
        "valor": 63,
        "vsLM": -51,
        "nomLM": -65
      },
      {
        "nombre": "Fertility Check up Mujeres",
        "valor": 31,
        "vsLM": 41,
        "nomLM": 9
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
        "valor": 7,
        "vsLM": 40,
        "nomLM": 2
      },
      {
        "nombre": "Check up Integral",
        "valor": 7,
        "vsLM": 250,
        "nomLM": 5
      },
      {
        "nombre": "Check-up SOP",
        "valor": 3,
        "vsLM": -40,
        "nomLM": -2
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
      },
      {
        "nombre": "Consulta ginecológica",
        "valor": 1,
        "vsLM": null,
        "nuevo": true,
        "nomLM": 1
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
        "valor": 18,
        "vsLM": -33,
        "nomLM": -9
      },
      {
        "nombre": "Fertility Check up Mujeres",
        "valor": 14,
        "vsLM": 27,
        "nomLM": 3
      },
      {
        "nombre": "Check up Integral",
        "valor": 13,
        "vsLM": 0,
        "nomLM": 0
      },
      {
        "nombre": "Check-up SOP",
        "valor": 7,
        "vsLM": -61,
        "nomLM": -11
      },
      {
        "nombre": "Fertility Check up Parejas",
        "valor": 4,
        "vsLM": -43,
        "nomLM": -3
      },
      {
        "nombre": "Consulta Obstetricia",
        "valor": 3,
        "vsLM": -25,
        "nomLM": -1
      },
      {
        "nombre": "Consulta materno fetal",
        "valor": 1,
        "vsLM": null,
        "nuevo": true,
        "nomLM": 1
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
        "valor": 12,
        "vsLM": -52,
        "nomLM": -13
      },
      {
        "nombre": "Check up Ginecologico",
        "valor": 7,
        "vsLM": 250,
        "nomLM": 5
      },
      {
        "nombre": "Check up Integral",
        "valor": 2,
        "vsLM": null,
        "nuevo": true,
        "nomLM": 2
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
        "valor": 93,
        "vsLM": -48,
        "nomLM": -87
      },
      {
        "nombre": "Fertility Check up Mujeres",
        "valor": 45,
        "vsLM": 36,
        "nomLM": 12
      },
      {
        "nombre": "Check up Ginecologico",
        "valor": 45,
        "vsLM": 18,
        "nomLM": 7
      },
      {
        "nombre": "Check up Integral",
        "valor": 22,
        "vsLM": 47,
        "nomLM": 7
      },
      {
        "nombre": "Fertility Check up Parejas",
        "valor": 13,
        "vsLM": -7,
        "nomLM": -1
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
        "nombre": "Consulta Obstetricia",
        "valor": 4,
        "vsLM": 0,
        "nomLM": 0
      },
      {
        "nombre": "Consulta ginecológica",
        "valor": 2,
        "vsLM": -71,
        "nomLM": -5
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
      "actual": 1907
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
      "actual": 414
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
      "actual": 22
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
          25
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
          804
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
          199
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
          25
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
          624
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
          155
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
          14
        ],
        "total2026": 29,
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
          167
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
          24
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
        "m1": 2,
        "m2": 0,
        "sin": 77
      },
      {
        "mes": "Dic-26",
        "leads": 1907,
        "m0": 19,
        "m1": 0,
        "m2": 0,
        "sin": 81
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
          "pacientes": 8,
          "ingreso": 11379.28,
          "ticket": 1422.41
        },
        "Programa Activo": {
          "pacientes": 5,
          "ingreso": 1263289.31,
          "ticket": 252657.86
        }
      },
      "totalPacientesYTD": {
        "Valoración": 183,
        "Programa Activo": 43
      },
      "ingresoYTD": 8889780.67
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
          "pacientes": 8,
          "ingreso": 11379.28,
          "ticket": 1422.41
        },
        "Programa Activo": {
          "pacientes": 5,
          "ingreso": 1263289.31,
          "ticket": 252657.86
        }
      },
      "totalPacientesYTD": {
        "Valoración": 181,
        "Programa Activo": 42
      },
      "ingresoYTD": 8834177.23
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
