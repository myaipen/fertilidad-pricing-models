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

// ACTUALIZADO 30-nov-2026: CORTE 29-NOV-2026 (noviembre, 29 días de Real: 1 al 29 nov). Ingresos, Atenciones, Pacientes, Servicios y Highlights al 29-nov; Consultas, No Show, ranking, HubSpot y Subrogación (pacientes) también al 29-nov; Médicos al 29-nov (hojas vivas; base 23-nov + delta vRepro 24-29); la conversión a tratamiento (cohortes de primera consulta) sigue al 23-nov hasta su actualización.
// ACTUALIZADO 24-nov-2026: CORTE 23-NOV-2026 (noviembre, 23 días de Real: 1 al 23 nov). Proyección de noviembre $17.36M (ajustada el 10-nov por mantenimientos y subrogación; antes $17.95M) con el bloqueo de agenda de Metepec (16 al 20-nov) ya terminado. Octubre ya cerrado e incluido en "hist".
// Este archivo es el RESPALDO ESTÁTICO si el fetch en vivo (data-live.js) falla. Proyección central de ingresos = Base!F del Sheet
// (ritmo por día hábil ponderado con peso por recencia); Atenciones/Pacientes por curva de ritmo por sede; Consultas por ritmo (sin agenda).
// Highlights manuales. Ingresos, Atenciones, Pacientes, Servicios y Subrogación al 18-nov (cargos de vRepro; el Drive de Cargos llega al 31-oct).
// Consultas (primera vez), No Show y ranking de consultas actualizados al 18-nov (vRepro, Primera Vez Terminada / No Asiste). HubSpot (leads, citas, cohortes, mecanismos) también al 18-nov. Conversión (data_conv.js) se refresca por separado.
window.DATA = {
  "corte": "30-nov-2026",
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
    "Oct"
  ],
  "mes_actual": "Nov",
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
        16.5
      ],
      "actual": 19.29,
      "proy": 19.29,
      "vsLM": 17,
      "vsU3M": 21,
      "nota": "NOVIEMBRE CERRADO (corte 30-nov, mes completo, sin IVA): $19,285,936 — CDMX $16.64M, Guadalajara $2.33M y Metepec $0.32M. +17% vs octubre ($16.47M) y +21% vs el promedio ago-oct. Ya no hay proyección: Proyectado = Real. Cifras re-leídas completas de vRepro (cargos del 1 al 30-nov): incluyen ediciones y bajas de líneas posteriores a cortes previos, por lo que el acumulado al 29-nov se restateó (-$0.1M, todo en CDMX: $14.66M vs $14.76M publicado) y el lunes 30-nov entró con $2.07M entre las tres sedes (CDMX $1.98M, GDL $44K, MTP $49K). Donación (paquetes Ovodonors) se separa como servicio propio: CDMX $1.03M. Pueden entrar cargos tardíos del 30-nov o ajustes de facturación en los próximos días."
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
        3147
      ],
      "actual": 3574,
      "proy": 3574,
      "vsLM": 14,
      "vsU3M": 9,
      "nota": "Noviembre cerrado: 3,574 líneas de cargo (CDMX 2,717, GDL 664, MTP 193): +14% vs octubre (3,147). Atenciones = líneas de cargo por sede; sin proyección."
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
        962
      ],
      "actual": 1084,
      "proy": 1084,
      "vsLM": 13,
      "vsU3M": -1,
      "nota": "Noviembre cerrado: 1,084 pacientes únicos (suma por sede: CDMX 743, GDL 265, MTP 76): +13% vs octubre (962)."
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
        278
      ],
      "real": 346,
      "agendado": 0,
      "proy": 346,
      "vsLM": 24,
      "vsU3M": 14,
      "nota": "Noviembre cerrado (30-nov): 346 consultas de primera vez terminadas (CDMX 191, GDL 121, MTP 34; grupo Primera Vez completo en vRepro, incluye check-ups y consultas ginecológicas), +24% vs octubre (278). La proyección del corte 29 era 351 (piso 348): el lunes 30-nov entraron 17 terminadas (CDMX 11, GDL 4, MTP 2) de una agenda de 24 citas; el día cerró con 4 No Asiste, 7 anuladas y 1 reasignada, por lo que el real quedó 5 por debajo de la proyección. No Show 19.0% (81 inasistencias sobre 427 citas de primera vez agendadas y atendidas, del 1 al 30-nov; CDMX 34, GDL 30 y MTP 17): se suman las del 30-nov al corte del 29; no se re-leyeron los estatus de los días anteriores. Benito Juárez (Dra. Mónica Olavarria) suma 14 de las 191 de CDMX.",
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
        19.9
      ],
      "actual": 19.0,
      "prom": 14.5,
      "deltaPts": 4.5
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
          13.8
        ],
        "actual": 16.64,
        "proy": 16.64,
        "vsLM": 21,
        "vsU3M": 26,
        "nota": "Noviembre cerrado: $16.64M (+21% vs octubre, $13.80M). Subrogación $1.93M; Donación $1.03M. El lunes 30-nov aportó $1.98M."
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
          2394
        ],
        "actual": 2717,
        "proy": 2717,
        "vsLM": 13,
        "vsU3M": 14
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
          669
        ],
        "actual": 743,
        "proy": 743,
        "vsLM": 11,
        "vsU3M": 0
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
          145
        ],
        "real": 191,
        "agendado": 0,
        "proy": 191,
        "vsLM": 32,
        "vsU3M": 34,
        "top_cat": "Consulta primera vez",
        "top_n": 128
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
          14.7
        ],
        "actual": 15.1,
        "prom": 12.3,
        "deltaPts": 2.8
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
          2
        ],
        "actual": 2.33,
        "proy": 2.33,
        "vsLM": 16,
        "vsU3M": 11,
        "nota": "Noviembre cerrado: $2.33M (+16% vs octubre, $2.00M)."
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
          555
        ],
        "actual": 664,
        "proy": 664,
        "vsLM": 20,
        "vsU3M": 1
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
          226
        ],
        "actual": 265,
        "proy": 265,
        "vsLM": 17,
        "vsU3M": -2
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
          108
        ],
        "real": 121,
        "agendado": 0,
        "proy": 121,
        "vsLM": 12,
        "vsU3M": 0,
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
          23.4
        ],
        "actual": 19.9,
        "prom": 15.6,
        "deltaPts": 4.3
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
          0.7
        ],
        "actual": 0.322,
        "proy": 0.322,
        "vsLM": -52,
        "vsU3M": -51,
        "nota": "Noviembre cerrado: $321.9K (193 líneas de cargo; -52% vs octubre, $666K). El 27-nov entraron $101K en un solo día (FIV/congelación)."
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
          198
        ],
        "actual": 193,
        "proy": 193,
        "vsLM": -3,
        "vsU3M": -18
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
          67
        ],
        "actual": 76,
        "proy": 76,
        "vsLM": 13,
        "vsU3M": -11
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
          25
        ],
        "real": 34,
        "agendado": 0,
        "proy": 34,
        "vsLM": 36,
        "vsU3M": -17,
        "top_cat": "Consulta primera vez",
        "top_n": 25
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
          30.6
        ],
        "actual": 33.3,
        "prom": 22.5,
        "deltaPts": 10.8
      }
    }
  },
  "servicios": {
    "total": [
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 4.67,
        "vsLM": 29,
        "vsU3M": 18
      },
      {
        "nombre": "Farmacia",
        "valor": 4.18,
        "vsLM": 19,
        "vsU3M": 33
      },
      {
        "nombre": "Congelación de Gametos",
        "valor": 3.87,
        "vsLM": 16,
        "vsU3M": 17
      },
      {
        "nombre": "Laboratorio",
        "valor": 2.68,
        "vsLM": -3,
        "vsU3M": 5
      },
      {
        "nombre": "Subrogación",
        "valor": 1.95,
        "vsLM": 23,
        "vsU3M": 48
      },
      {
        "nombre": "Donación",
        "valor": 1.12,
        "vsLM": 34,
        "vsU3M": 67
      },
      {
        "nombre": "Consultas",
        "valor": 0.43,
        "vsLM": 10,
        "vsU3M": -5
      },
      {
        "nombre": "Procedimientos / Quirúrgicos",
        "valor": 0.24,
        "vsLM": -22,
        "vsU3M": -36
      },
      {
        "nombre": "Imágenes",
        "valor": 0.07,
        "vsLM": 3,
        "vsU3M": -23
      },
      {
        "nombre": "Wellness",
        "valor": 0.04,
        "vsLM": -22,
        "vsU3M": 8
      },
      {
        "nombre": "Otros",
        "valor": 0.03,
        "vsLM": 136,
        "vsU3M": 107
      }
    ],
    "CDMX": [
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 3.93,
        "vsLM": 27,
        "vsU3M": 19
      },
      {
        "nombre": "Farmacia",
        "valor": 3.72,
        "vsLM": 29,
        "vsU3M": 43
      },
      {
        "nombre": "Congelación de Gametos",
        "valor": 3.37,
        "vsLM": 24,
        "vsU3M": 26
      },
      {
        "nombre": "Laboratorio",
        "valor": 2.16,
        "vsLM": -10,
        "vsU3M": 4
      },
      {
        "nombre": "Subrogación",
        "valor": 1.93,
        "vsLM": 22,
        "vsU3M": 47
      },
      {
        "nombre": "Donación",
        "valor": 1.03,
        "vsLM": 75,
        "vsU3M": 79
      },
      {
        "nombre": "Consultas",
        "valor": 0.19,
        "vsLM": 4,
        "vsU3M": -14
      },
      {
        "nombre": "Procedimientos / Quirúrgicos",
        "valor": 0.19,
        "vsLM": -24,
        "vsU3M": -39
      },
      {
        "nombre": "Imágenes",
        "valor": 0.04,
        "vsLM": -12,
        "vsU3M": -38
      },
      {
        "nombre": "Otros",
        "valor": 0.03,
        "vsLM": 529,
        "vsU3M": 153
      },
      {
        "nombre": "Wellness",
        "valor": 0.03,
        "vsLM": -24,
        "vsU3M": 6
      }
    ],
    "GDL": [
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 0.72,
        "vsLM": 313,
        "vsU3M": 72
      },
      {
        "nombre": "Congelación de Gametos",
        "valor": 0.49,
        "vsLM": -16,
        "vsU3M": -14
      },
      {
        "nombre": "Laboratorio",
        "valor": 0.45,
        "vsLM": 62,
        "vsU3M": 27
      },
      {
        "nombre": "Farmacia",
        "valor": 0.27,
        "vsLM": -38,
        "vsU3M": -22
      },
      {
        "nombre": "Consultas",
        "valor": 0.21,
        "vsLM": 9,
        "vsU3M": 0
      },
      {
        "nombre": "Donación",
        "valor": 0.09,
        "vsLM": -64,
        "vsU3M": -7
      },
      {
        "nombre": "Procedimientos / Quirúrgicos",
        "valor": 0.05,
        "vsLM": -15,
        "vsU3M": -8
      },
      {
        "nombre": "Subrogación",
        "valor": 0.02,
        "vsLM": 2150,
        "vsU3M": 187
      },
      {
        "nombre": "Imágenes",
        "valor": 0.01,
        "vsLM": 0,
        "vsU3M": 30
      },
      {
        "nombre": "Wellness",
        "valor": 0.01,
        "vsLM": -14,
        "vsU3M": 17
      },
      {
        "nombre": "Otros",
        "valor": 0.0,
        "vsLM": -100,
        "vsU3M": -100
      }
    ],
    "MTP": [
      {
        "nombre": "Farmacia",
        "valor": 0.19,
        "vsLM": -12,
        "vsU3M": -10
      },
      {
        "nombre": "Laboratorio",
        "valor": 0.06,
        "vsLM": 7,
        "vsU3M": -44
      },
      {
        "nombre": "Consultas",
        "valor": 0.03,
        "vsLM": 146,
        "vsU3M": 41
      },
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 0.02,
        "vsLM": -94,
        "vsU3M": -90
      },
      {
        "nombre": "Congelación de Gametos",
        "valor": 0.01,
        "vsLM": -63,
        "vsU3M": -92
      },
      {
        "nombre": "Imágenes",
        "valor": 0.01,
        "vsLM": 600,
        "vsU3M": 66
      },
      {
        "nombre": "Procedimientos / Quirúrgicos",
        "valor": 0.0,
        "vsLM": 0,
        "vsU3M": -100
      },
      {
        "nombre": "Wellness",
        "valor": 0.0,
        "vsLM": 0,
        "vsU3M": 15
      }
    ]
  },
  "highlights": {
    "total": [
      "Noviembre cerrado (corte 30-nov): $19.29M sin IVA, +17% vs octubre ($16.47M); el corte del 29-nov proyectaba $17.98M. CDMX aporta 86% ($16.64M), Guadalajara 12% ($2.33M) y Metepec 2% ($0.32M).",
      "El lunes 30-nov fue el día más fuerte del mes (el siguiente fue el viernes 27 con $1.39M): $2.07M entre las tres sedes, casi todo CDMX ($1.98M: FIV $0.71M, paquetes de donación Ovodonors $0.60M, Farmacia $0.30M, Congelación $0.28M). Metepec cierra en $0.32M (octubre $0.67M).",
      "Por servicio: Tratamientos FIV/ICSI $4.67M, Farmacia $4.18M, Congelación de Gametos $3.87M, Laboratorio $2.68M, Subrogación $1.95M. Donación (Ovodonors) suma $1.12M y se muestra aparte. Subrogación de CDMX: $1.93M.",
      "Atenciones 3,574 (+14% vs octubre) y Pacientes únicos 1,084 (+13%).",
      "Consultas de primera vez: 346 terminadas (+24% vs octubre); No Show 19.0%. HubSpot (todas las sedes, Interesa2) al 30-nov: 1,740 leads y 429 citas agendadas (25% de conversión vs 26% en octubre). La sección de conversión a tratamiento (cohortes de primera consulta) sigue al corte del 23-nov: requiere regenerar la base paciente por paciente."
    ],
    "CDMX": [
      "CDMX cierra noviembre en $16.64M (+21% vs octubre, +26% vs U3M): Tratamientos FIV/ICSI $3.93M, Farmacia $3.72M, Congelación de Gametos $3.37M, Laboratorio $2.16M, Subrogación $1.93M.",
      "2,717 atenciones (+13% vs octubre) y 743 pacientes (+11%). Consultas de primera vez: 191 (+32% vs octubre); No Show 15.1%.",
      "HubSpot (Interesa2) al 30-nov (Ciudad de México + Benito Juárez): 730 leads y 235 citas agendadas (32% de conversión vs 30% en octubre, con 909 leads y 270 citas). El mes es parcial para deals recientes: aún no completan su ventana para agendar."
    ],
    "GDL": [
      "Guadalajara cierra noviembre en $2.33M (+16% vs octubre, +11% vs U3M): Tratamientos FIV/ICSI $0.72M, Congelación de Gametos $0.49M, Laboratorio $0.45M, Farmacia $0.27M, Consultas $0.21M.",
      "664 atenciones (+20% vs octubre) y 265 pacientes (+17%). Consultas de primera vez: 121 (+12% vs octubre); No Show 19.9%.",
      "HubSpot (Interesa2) al 30-nov (Guadalajara + Puerto Vallarta + Sahuayo): 653 leads y 134 citas agendadas (21% de conversión vs 23% en octubre, con 717 leads y 165 citas). Incluye ~30 leads de Facebook Lead Ads de Puerto Vallarta que HubSpot cargó con retraso en noviembre."
    ],
    "MTP": [
      "Metepec cierra noviembre en $321.9K (-52% vs octubre, -51% vs U3M): Farmacia $0.19M, Laboratorio $0.06M, Consultas $0.03M, Tratamientos FIV/ICSI $0.02M, Congelación de Gametos $0.01M.",
      "193 atenciones (-3% vs octubre) y 76 pacientes (+13%). Consultas de primera vez: 34 (+36% vs octubre); No Show 33.3%.",
      "HubSpot (Interesa2) al 30-nov (Metepec): 113 leads y 23 citas agendadas (20% de conversión vs 34% en octubre, con 200 leads y 67 citas). El mes es parcial para deals recientes."
    ]
  },
  "consultas_ranking": {
    "CDMX": [
      {
        "nombre": "Consulta primera vez",
        "valor": 128,
        "vsLM": 58
      },
      {
        "nombre": "Fertility Check up Mujeres",
        "valor": 22,
        "vsLM": -19
      },
      {
        "nombre": "Consulta de Primera Vez IP's",
        "valor": 13,
        "vsLM": 8
      },
      {
        "nombre": "Fertility Check up Parejas",
        "valor": 7,
        "vsLM": -30
      },
      {
        "nombre": "Fertility Check up Hombres",
        "valor": 6,
        "vsLM": 500
      },
      {
        "nombre": "Check up Ginecologico",
        "valor": 5,
        "vsLM": -29
      },
      {
        "nombre": "Check-up SOP",
        "valor": 5,
        "vsLM": 67
      },
      {
        "nombre": "Asesoria catalogos",
        "valor": 3,
        "vsLM": 200
      },
      {
        "nombre": "Check up Integral",
        "valor": 2,
        "vsLM": -33
      }
    ],
    "GDL": [
      {
        "nombre": "Check up Ginecologico",
        "valor": 31,
        "vsLM": 24
      },
      {
        "nombre": "Consulta primera vez",
        "valor": 27,
        "vsLM": 59
      },
      {
        "nombre": "Check-up SOP",
        "valor": 18,
        "vsLM": -28
      },
      {
        "nombre": "Check up Integral",
        "valor": 13,
        "vsLM": 18
      },
      {
        "nombre": "Fertility Check up Mujeres",
        "valor": 11,
        "vsLM": -8
      },
      {
        "nombre": "Fertility Check up Parejas",
        "valor": 7,
        "vsLM": 40
      },
      {
        "nombre": "Consulta ginecológica",
        "valor": 7,
        "vsLM": 40
      },
      {
        "nombre": "Consulta Obstetricia",
        "valor": 4,
        "vsLM": -20
      },
      {
        "nombre": "Fertility Check up Hombres",
        "valor": 2,
        "vsLM": 100
      },
      {
        "nombre": "Asesoria catalogos",
        "valor": 1,
        "vsLM": null,
        "nuevo": true
      }
    ],
    "MTP": [
      {
        "nombre": "Consulta primera vez",
        "valor": 25,
        "vsLM": 25
      },
      {
        "nombre": "Fertility Check up Mujeres",
        "valor": 5,
        "vsLM": 400
      },
      {
        "nombre": "Check up Ginecologico",
        "valor": 2,
        "vsLM": 100
      },
      {
        "nombre": "Fertility Check up Parejas",
        "valor": 2,
        "vsLM": 100
      }
    ],
    "total": [
      {
        "nombre": "Consulta primera vez",
        "valor": 180,
        "vsLM": 53
      },
      {
        "nombre": "Fertility Check up Mujeres",
        "valor": 38,
        "vsLM": -5
      },
      {
        "nombre": "Check up Ginecologico",
        "valor": 38,
        "vsLM": 15
      },
      {
        "nombre": "Check-up SOP",
        "valor": 23,
        "vsLM": -23
      },
      {
        "nombre": "Fertility Check up Parejas",
        "valor": 16,
        "vsLM": 0
      },
      {
        "nombre": "Check up Integral",
        "valor": 15,
        "vsLM": 7
      },
      {
        "nombre": "Consulta de Primera Vez IP's",
        "valor": 13,
        "vsLM": 8
      },
      {
        "nombre": "Fertility Check up Hombres",
        "valor": 8,
        "vsLM": 300
      },
      {
        "nombre": "Consulta ginecológica",
        "valor": 7,
        "vsLM": 40
      },
      {
        "nombre": "Asesoria catalogos",
        "valor": 4,
        "vsLM": 300
      },
      {
        "nombre": "Consulta Obstetricia",
        "valor": 4,
        "vsLM": -20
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
        2052
      ],
      "actual": 1740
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
        528
      ],
      "actual": 429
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
        26
      ],
      "actual": 25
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
          null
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
          null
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
          null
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
          null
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
          null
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
          null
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
          null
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
          null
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
          null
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
        "m1": 0,
        "m2": 0,
        "sin": 79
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
          "pacientes": 23,
          "ingreso": 50689.57,
          "ticket": 2203.89
        },
        "Programa Activo": {
          "pacientes": 8,
          "ingreso": 1900142.42,
          "ticket": 237517.8
        }
      },
      "totalPacientesYTD": {
        "Valoración": 175,
        "Programa Activo": 38
      },
      "ingresoYTD": 7615112.08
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
          "pacientes": 22,
          "ingreso": 31293.02,
          "ticket": 1422.41
        },
        "Programa Activo": {
          "pacientes": 8,
          "ingreso": 1900142.42,
          "ticket": 237517.8
        }
      },
      "totalPacientesYTD": {
        "Valoración": 173,
        "Programa Activo": 37
      },
      "ingresoYTD": 7559508.64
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
          "pacientes": 1,
          "ingreso": 19396.55,
          "ticket": 19396.55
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
