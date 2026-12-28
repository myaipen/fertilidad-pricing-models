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
// ACTUALIZADO 28-dic-2026: CORTE 27-dic-2026 (diciembre, días 1 al 27). Ingresos (remanente 28–31-dic con ritmo 22–26-dic × razón 2025), Atenciones, Pacientes, Servicios, Consultas (incl. clase Fertilidad/Ginecología en data_clase.js), No Show, ranking, Subrogación (pacientes) y Highlights al 27-dic. Medifert, IECH y Clínica Valle siguen con sus reportes anteriores. HubSpot (leads 1,799 y citas 381, mecanismos, clínicas, cohortes y periodos; citas por entrada a la etapa Cita Médica Agendada) al 27-dic.
window.DATA = {
  "corte": "27-dic-2026",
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
      "actual": 13.282,
      "proy": 13.596,
      "vsLM": -30,
      "vsU3M": -20,
      "nota": "DICIEMBRE AL CORTE DEL 27-DIC (19.7 de 23.2 días ponderados; Real = $13,281,644 sin IVA: CDMX $10.94M, Guadalajara $1.71M y Metepec $0.63M). Proyección $13.60M (rango $13.44M–$13.91M): -30% vs noviembre ($19.29M) y +85% vs diciembre 2025 ($7.36M). Método (cambio vs cortes anteriores): quedan solo 3.5 días ponderados (lun 28, mar 29, mié 30 y jue 31 a medio día). Con tan pocos días, el factor estacional sobre el ritmo mensual ya no aplica: el remanente = ritmo diario observado del 22 al 26-dic (3.05 días ponderados) × 3.5 × 0.33, donde 0.33 es la razón de 2025 entre el ritmo del 28–31-dic y el del 22–27-dic (CDMX 0.36; las 3 sedes juntas 0.33: el 28–31-dic-25 vendió $0.16M). Rango: la mitad / el doble del remanente (por si cae algún paquete). Con el método anterior (factor 0.615/0.42/0.51 sobre el ritmo del mes) CDMX cerraba en $12.03M, GDL $1.85M y MTP $0.68M ($14.57M en total), pero los cargos reales del 22 al 26-dic (CDMX $0.56M, 21% del ritmo de las primeras 3 semanas) lo hacen inalcanzable. Del 22 al 27-dic: 22-dic $0.36M, 23-dic $0.28M, 24-dic $0.12M, 26-dic $0.06M; 25 y 27-dic sin cargos. La semana del 21 al 27-dic cerró en $1.29M (14–20-dic: $4.03M)."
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
      "actual": 2377,
      "proy": 2574,
      "vsLM": -28,
      "vsU3M": -25,
      "nota": "Real al 27-dic: 2,377 líneas de cargo (CDMX 1,734, GDL 460, MTP 183). Proyección 2,574 (real + ritmo de líneas del 22 al 26-dic × 3.5 días ponderados × 0.74, razón 2025 del 28–31 vs 22–27-dic): -28% vs noviembre (3,574)."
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
      "actual": 802,
      "proy": 861,
      "vsLM": -21,
      "vsU3M": -23,
      "nota": "Real al 27-dic: 802 pacientes únicos (CDMX 563, GDL 191, MTP 48; suma por sede). Proyección 861 = real + atenciones restantes × tasa de pacientes nuevos del 22 al 26-dic (CDMX 21%, GDL 47%, MTP 27%): -21% vs noviembre (1,084)."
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
      "real": 212,
      "agendado": 42,
      "proy": 241,
      "vsLM": -30,
      "vsU3M": -23,
      "nota": "Diciembre al corte del 27-dic: 212 consultas de primera vez terminadas (CDMX 115, GDL 77, MTP 20; grupo Primera Vez completo en vRepro, incluye check-ups y consultas ginecológicas) y agenda pendiente de 42 citas (28 al 31-dic, Citado/Confirmada/En Consulta: CDMX 22, GDL 19, MTP 1). Proyección 241 (rango 239–243; piso 238 = real + agenda × show rate por sede: CDMX 65%, GDL 72%, MTP 70%, con -10% adicional en 28, 29, 30 y 31-dic): -30% vs noviembre (346). Del 22 al 26-dic se terminaron 30 consultas (CDMX 11, GDL 18, MTP 1); la agenda del 22 al 24-dic (que se conocía el 21-dic) se cumplió sin altas de último momento, así que el ritmo para 28–31-dic se topa en el ritmo observado esos días y en la agenda ya registrada. Por clase: real 1–27 dic Fertilidad 138 / Ginecología 74; proyección Fertilidad 156 / Ginecología 85. No Show 19.1% (50 inasistencias sobre 262 citas de primera vez, del 1 al 27-dic; CDMX 26, GDL 13 y MTP 11). Benito Juárez (Dra. Mónica Olavarria): 8 al 20-dic (sin actualizar). La agenda cuenta también las citas Confirmadas.",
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
      "actual": 19.1,
      "prom": 14.9,
      "deltaPts": 4.2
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
        "actual": 10.941,
        "proy": 11.155,
        "vsLM": -33,
        "vsU3M": -23,
        "nota": "Real al 27-dic $10.94M; proyección $11.15M (-33% vs noviembre, $16.64M; +70% vs diciembre 2025, $6.55M); remanente $0.21M para 28–31-dic (ritmo 22–26-dic × 3.5 días × 0.33 de 2025). Antes, con factor 0.615, la proyección era $12.55M (corte 21) y $12.03M recalculada con el real al 27. Subrogación real $1.27M (5 programas + 7 valoraciones). Incluye PGT-A por $1.94M en el mes."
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
        "actual": 1734,
        "proy": 1848,
        "vsLM": -32,
        "vsU3M": -29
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
        "actual": 563,
        "proy": 587,
        "vsLM": -21,
        "vsU3M": -25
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
        "real": 115,
        "agendado": 22,
        "proy": 129,
        "vsLM": -32,
        "vsU3M": -20,
        "top_cat": "Consulta primera vez",
        "top_n": 64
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
        "actual": 18.4,
        "prom": 12.6,
        "deltaPts": 5.8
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
        "actual": 1.708,
        "proy": 1.797,
        "vsLM": -23,
        "vsU3M": -8,
        "nota": "Real al 27-dic $1.71M; proyección $1.80M (-23% vs noviembre, $2.33M; +237% vs diciembre 2025, $0.53M); remanente $0.09M para 28–31-dic (ritmo 22–26-dic × 3.5 días × 0.33). Del 21 al 27-dic sumó $0.24M (22-dic $0.10M, 23-dic $0.10M). Incluye donante en fresco Ovodonors $87K (1-dic) y donante de esperma en fresco $35K."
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
        "actual": 460,
        "proy": 524,
        "vsLM": -21,
        "vsU3M": -16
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
        "actual": 191,
        "proy": 221,
        "vsLM": -17,
        "vsU3M": -16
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
        "real": 77,
        "agendado": 19,
        "proy": 91,
        "vsLM": -25,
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
        "actual": 14.4,
        "prom": 16,
        "deltaPts": -1.6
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
        "actual": 0.632,
        "proy": 0.644,
        "vsLM": 100,
        "vsU3M": 36,
        "nota": "Real al 27-dic $632K; proyección $644K, +100% vs noviembre ($322K) por el peso de los 5 paquetes FIV con 3 transferencias ($287K en el mes) y +132% vs diciembre 2025 ($278K); remanente $12K para 28–31-dic. Del 22 al 26-dic sumó $32K."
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
        "actual": 183,
        "proy": 202,
        "vsLM": 5,
        "vsU3M": -2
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
        "actual": 48,
        "proy": 53,
        "vsLM": -30,
        "vsU3M": -33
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
        "real": 20,
        "agendado": 1,
        "proy": 21,
        "vsLM": -38,
        "vsU3M": -43,
        "top_cat": "Consulta primera vez",
        "top_n": 11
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
        "actual": 35.5,
        "prom": 23.5,
        "deltaPts": 12
      }
    }
  },
  "servicios": {
    "total": [
      {
        "nombre": "Laboratorio",
        "valor": 3.18,
        "vsLM": 19,
        "vsU3M": 23
      },
      {
        "nombre": "Congelación de Gametos",
        "valor": 2.88,
        "vsLM": -26,
        "vsU3M": -21
      },
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 2.83,
        "vsLM": -39,
        "vsU3M": -30
      },
      {
        "nombre": "Farmacia",
        "valor": 2.25,
        "vsLM": -46,
        "vsU3M": -35
      },
      {
        "nombre": "Subrogación",
        "valor": 1.27,
        "vsLM": -35,
        "vsU3M": -13
      },
      {
        "nombre": "Procedimientos / Quirúrgicos",
        "valor": 0.41,
        "vsLM": 73,
        "vsU3M": 34
      },
      {
        "nombre": "Consultas",
        "valor": 0.36,
        "vsLM": -17,
        "vsU3M": -19
      },
      {
        "nombre": "Donación",
        "valor": 0.31,
        "vsLM": -72,
        "vsU3M": -64
      },
      {
        "nombre": "Imágenes",
        "valor": 0.08,
        "vsLM": 15,
        "vsU3M": -14
      },
      {
        "nombre": "Wellness",
        "valor": 0.03,
        "vsLM": -37,
        "vsU3M": -45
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
        "valor": 2.64,
        "vsLM": 22,
        "vsU3M": 19
      },
      {
        "nombre": "Congelación de Gametos",
        "valor": 2.45,
        "vsLM": -27,
        "vsU3M": -21
      },
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 2.24,
        "vsLM": -43,
        "vsU3M": -36
      },
      {
        "nombre": "Farmacia",
        "valor": 1.8,
        "vsLM": -52,
        "vsU3M": -40
      },
      {
        "nombre": "Subrogación",
        "valor": 1.27,
        "vsLM": -34,
        "vsU3M": -13
      },
      {
        "nombre": "Procedimientos / Quirúrgicos",
        "valor": 0.32,
        "vsLM": 72,
        "vsU3M": 25
      },
      {
        "nombre": "Donación",
        "valor": 0.19,
        "vsLM": -82,
        "vsU3M": -75
      },
      {
        "nombre": "Consultas",
        "valor": 0.17,
        "vsLM": -10,
        "vsU3M": -18
      },
      {
        "nombre": "Imágenes",
        "valor": 0.05,
        "vsLM": 10,
        "vsU3M": -31
      },
      {
        "nombre": "Wellness",
        "valor": 0.02,
        "vsLM": -34,
        "vsU3M": -42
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
        "valor": 0.5,
        "vsLM": 9,
        "vsU3M": 66
      },
      {
        "nombre": "Congelación de Gametos",
        "valor": 0.36,
        "vsLM": -28,
        "vsU3M": -30
      },
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 0.29,
        "vsLM": -59,
        "vsU3M": -30
      },
      {
        "nombre": "Farmacia",
        "valor": 0.27,
        "vsLM": -1,
        "vsU3M": -5
      },
      {
        "nombre": "Consultas",
        "valor": 0.17,
        "vsLM": -21,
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
        "vsLM": 58,
        "vsU3M": 61
      },
      {
        "nombre": "Wellness",
        "valor": 0.01,
        "vsLM": -43,
        "vsU3M": -47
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
        "vsLM": 1298,
        "vsU3M": 101
      },
      {
        "nombre": "Farmacia",
        "valor": 0.18,
        "vsLM": -5,
        "vsU3M": -4
      },
      {
        "nombre": "Congelación de Gametos",
        "valor": 0.08,
        "vsLM": 1151,
        "vsU3M": 78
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
        "vsLM": -32,
        "vsU3M": -22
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
        "vsLM": -27,
        "vsU3M": 16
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
      "Diciembre al corte del 27-dic: $13.28M reales sin IVA (CDMX $10.94M, GDL $1.71M, MTP $0.63M); proyección al cierre $13.60M (rango $13.44M–$13.91M; -30% vs noviembre, $19.29M; +85% vs diciembre 2025, $7.36M). Quedan solo 28–31-dic (3.5 días ponderados): el remanente ($0.31M) se proyecta con el ritmo real del 22 al 26-dic y la razón de 2025 entre el 28–31 y el 22–27-dic (0.33). Con el método anterior (factor estacional sobre el ritmo del mes) el cierre sería $14.57M, pero ya no es alcanzable: el 22–26-dic vendió $0.83M en total.",
      "Días fuertes del mes: miércoles 2-dic ($1.57M, con $0.74M de renovaciones/almacenamiento de gametos en CDMX), viernes 4-dic ($1.31M), lunes 14-dic ($1.19M) y miércoles 16-dic ($1.04M, con $0.60M de subrogación). Semanas: 30-nov al 6-dic $4.15M en dic; 7–13-dic $3.81M; 14–20-dic $4.03M; 21–27-dic $1.29M (lun 21 $0.46M, 22 $0.36M, 23 $0.28M, 24 $0.12M, 26 $0.06M; 25 y 27-dic sin cargos).",
      "Por servicio (proyección): Laboratorio $3.18M, Congelación de Gametos $2.88M, Tratamientos FIV/ICSI $2.83M, Farmacia $2.25M, Subrogación $1.27M. Subrogación real a la fecha $1.27M (5 programas + 7 valoraciones).",
      "Atenciones 2,377 reales (2,574 proyectadas) y Pacientes únicos 802 (861 proyectados).",
      "Consultas de primera vez 212 al 27-dic (proyección 241: Fertilidad 156 / Ginecología 85); HubSpot (Interesa2) al 27-dic: 1,799 leads y 381 citas agendadas en diciembre (21% de conversión al corte). Ver cada sección."
    ],
    "CDMX": [
      "CDMX al corte del 27-dic: $10.94M reales sin IVA (98% de la proyección de $11.15M, -33% vs noviembre y +70% vs diciembre 2025). Remanente de $0.21M para 28–31-dic (ritmo 22–26-dic × 3.5 días × 0.33 de 2025); el factor 0.615 anterior daba $12.03M y ya no es alcanzable. Subrogación $1.27M real; PGT-A $1.94M en el mes.",
      "1,734 atenciones y 563 pacientes únicos al 27-dic. Consultas de primera vez: 115 reales (proyección 129, -32% vs noviembre); No Show 18.4% (26 de 141 citas).",
      "HubSpot (Interesa2) al 27-dic (Ciudad de México + Benito Juárez): 774 leads y 183 citas agendadas en diciembre (24% de conversión al corte)."
    ],
    "GDL": [
      "Guadalajara al 27-dic: $1.71M reales sin IVA; proyección $1.80M (-23% vs noviembre, +237% vs diciembre 2025); remanente $0.09M para 28–31-dic. Del 21 al 27-dic sumó $0.24M.",
      "460 atenciones y 191 pacientes únicos al 27-dic. Consultas de primera vez: 77 reales (proyección 91, -25% vs noviembre); No Show 14.4% (13 de 90 citas). Ginecología pesa más aquí.",
      "HubSpot (Interesa2) al 27-dic (Guadalajara + Puerto Vallarta + Sahuayo): 589 leads y 143 citas agendadas en diciembre (24% de conversión al corte)."
    ],
    "MTP": [
      "Metepec al 27-dic: $0.63M reales sin IVA; proyección $0.64M (+100% vs noviembre $0.32M por los paquetes FIV con 3 transferencias).",
      "183 atenciones y 48 pacientes únicos al 27-dic. Consultas de primera vez: 20 reales (proyección 21, -38% vs noviembre); No Show 35.5% (11 de 31 citas).",
      "HubSpot (Interesa2) al 27-dic (Metepec): 153 leads y 21 citas agendadas en diciembre (14% de conversión al corte)."
    ]
  },
  "consultas_ranking": {
    "CDMX": [
      {
        "nombre": "Consulta primera vez",
        "valor": 64,
        "vsLM": -50,
        "nomLM": -64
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
        "nombre": "Check up Integral",
        "valor": 7,
        "vsLM": 250,
        "nomLM": 5
      },
      {
        "nombre": "Check up Ginecologico",
        "valor": 7,
        "vsLM": 40,
        "nomLM": 2
      },
      {
        "nombre": "Check-up SOP",
        "valor": 3,
        "vsLM": -40,
        "nomLM": -2
      },
      {
        "nombre": "Consulta Obstetricia",
        "valor": 2,
        "vsLM": null,
        "nuevo": true,
        "nomLM": 2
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
        "valor": 19,
        "vsLM": -30,
        "nomLM": -8
      },
      {
        "nombre": "Fertility Check up Mujeres",
        "valor": 14,
        "vsLM": 27,
        "nomLM": 3
      },
      {
        "nombre": "Check up Integral",
        "valor": 12,
        "vsLM": -8,
        "nomLM": -1
      },
      {
        "nombre": "Check-up SOP",
        "valor": 8,
        "vsLM": -56,
        "nomLM": -10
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
        "nombre": "Consulta ginecológica",
        "valor": 1,
        "vsLM": -86,
        "nomLM": -6
      },
      {
        "nombre": "Consulta materno fetal",
        "valor": 1,
        "vsLM": null,
        "nuevo": true,
        "nomLM": 1
      }
    ],
    "MTP": [
      {
        "nombre": "Consulta primera vez",
        "valor": 11,
        "vsLM": -56,
        "nomLM": -14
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
        "valor": 94,
        "vsLM": -48,
        "nomLM": -86
      },
      {
        "nombre": "Check up Ginecologico",
        "valor": 45,
        "vsLM": 18,
        "nomLM": 7
      },
      {
        "nombre": "Fertility Check up Mujeres",
        "valor": 40,
        "vsLM": 21,
        "nomLM": 7
      },
      {
        "nombre": "Check up Integral",
        "valor": 21,
        "vsLM": 40,
        "nomLM": 6
      },
      {
        "nombre": "Fertility Check up Parejas",
        "valor": 12,
        "vsLM": -14,
        "nomLM": -2
      },
      {
        "nombre": "Check-up SOP",
        "valor": 12,
        "vsLM": -48,
        "nomLM": -11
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
      "actual": 1799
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
      "actual": 381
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
      "actual": 21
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
          24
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
          774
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
          183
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
          24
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
          589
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
          143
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
          153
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
          21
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
        "leads": 1799,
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
