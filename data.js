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
window.DATA = {
  "corte": "13-dic-2026",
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
      "actual": 7.96,
      "proy": 14.08,
      "vsLM": -27,
      "vsU3M": -17,
      "nota": "DICIEMBRE AL CORTE DEL 13-DIC (10.1 de 23.2 días ponderados; Real = $7,958,311 sin IVA: CDMX $6.71M, Guadalajara $0.77M y Metepec $0.48M). Proyección $14.08M (rango $14.08M–$16.73M, el alto = sin ajuste estacional): -27% vs noviembre ($19.29M). Método: Real + días ponderados restantes × ritmo base, con ritmo base = mezcla de los 13 primeros días y el histórico sep–nov (peso 50% al ritmo del mes: a = Wel/(Wel+10)), SIN almacenamientos/renovaciones de gametos y SIN subrogación; cola de almacenamientos según el promedio sep–nov; subrogación = real + 50% del promedio sep–nov por el resto del mes. Pesos de días: lun–vie 1, sáb 0.55, dom 0; feriados (25-dic) 0; 24 y 31-dic 0.5 (supuesto). Factor estacional de diciembre sobre el remanente (CDMX 0.74, GDL 0.50, MTP 0.51; dic-25 cayó -26% CDMX, -54% GDL y -42% MTP vs nov-25; una sola observación, por eso se publica también el rango alto). Los días 1–6 se restatearon -$0.20M vs el corte del 6-dic (cargos corregidos o anulados después de esa fecha, p. ej. -$0.15M en CDMX el 4-dic)."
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
      "actual": 1385,
      "proy": 2561,
      "vsLM": -28,
      "vsU3M": -25,
      "nota": "Real al 13-dic: 1,385 líneas de cargo (CDMX 1,037, GDL 248, MTP 100). Proyección 2,561 (ritmo del mes mezclado con el histórico sep–nov, sin líneas de almacenamiento, con el mismo factor estacional): -28% vs noviembre (3,574)."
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
      "actual": 543,
      "proy": 772,
      "vsLM": -29,
      "vsU3M": -31,
      "nota": "Real al 13-dic: 543 pacientes únicos (CDMX 412, GDL 102, MTP 29; suma por sede). Proyección 772 = atenciones proyectadas × razón pacientes/atención de la sede: -29% vs noviembre (1,084)."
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
      "real": 94,
      "agendado": 102,
      "proy": 222,
      "vsLM": -36,
      "vsU3M": -29,
      "nota": "Diciembre al corte del 13-dic: 94 consultas de primera vez terminadas (CDMX 52, GDL 33, MTP 9; grupo Primera Vez completo en vRepro, incluye check-ups y consultas ginecológicas) y agenda pendiente de 102 citas (14 al 31-dic: CDMX 57, GDL 36, MTP 9). Proyección 222 (rango 213–231; piso 176 = real + agenda × show rate 80%): -36% vs noviembre (346). Se aplicó estacionalidad (0.714 vs sep–nov) y días hábiles ponderados (24 y 31-dic medio día); la agenda de la 2ª quincena aún no madura. Por clase: real 1–13 dic Fertilidad 65 / Ginecología 29; proyección Fertilidad 159 / Ginecología 63. No Show 17.5% (20 inasistencias sobre 114 citas de primera vez, del 1 al 13-dic; CDMX 13, GDL 2 y MTP 5). Benito Juárez (Dra. Mónica Olavarria): 3 en lo que va del mes.",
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
      "actual": 17.5,
      "prom": 14.9,
      "deltaPts": 2.6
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
        "actual": 6.71,
        "proy": 12.06,
        "vsLM": -28,
        "vsU3M": -17,
        "nota": "Real al 13-dic $6.71M; proyección $12.06M (-28% vs noviembre, $16.64M). Subrogación real $0.84M (3 paquetes All Inclusive + 1 paquete con donante en fresco); proyectada $1.15M. Incluye $0.35M de PGT-A (9 y 11-dic)."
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
        "actual": 1037,
        "proy": 1982,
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
        "actual": 412,
        "proy": 542,
        "vsLM": -27,
        "vsU3M": -31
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
        "real": 52,
        "agendado": 57,
        "proy": 121,
        "vsLM": -37,
        "vsU3M": -25,
        "top_cat": "Consulta primera vez",
        "top_n": 70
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
        "actual": 20,
        "prom": 12.6,
        "deltaPts": 7.4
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
        "actual": 0.77,
        "proy": 1.31,
        "vsLM": -44,
        "vsU3M": -33,
        "nota": "Real al 13-dic $0.77M; proyección $1.31M (-44% vs noviembre, $2.33M). Incluye donante en fresco Ovodonors $87K (1-dic) y donante de esperma en fresco $35K; la carga/cancelación de PGT-A del 1-dic netea en cero."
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
        "actual": 248,
        "proy": 416,
        "vsLM": -37,
        "vsU3M": -34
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
        "actual": 102,
        "proy": 166,
        "vsLM": -37,
        "vsU3M": -37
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
        "real": 33,
        "agendado": 36,
        "proy": 78,
        "vsLM": -36,
        "vsU3M": -34,
        "top_cat": "Check up Ginecologico",
        "top_n": 23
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
        "actual": 5.7,
        "prom": 16,
        "deltaPts": -10.3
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
        "actual": 0.475,
        "proy": 0.707,
        "vsLM": 120,
        "vsU3M": 49,
        "nota": "Real al 13-dic $475K (100 líneas de cargo; 4 paquetes FIV con 3 transferencias $229K + farmacia $145K); proyección $707K, ya +120% vs noviembre ($322K) por el peso de esos paquetes. Reglas de estacionalidad igual que el resto de sedes."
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
        "actual": 100,
        "proy": 163,
        "vsLM": -16,
        "vsU3M": -21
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
        "actual": 29,
        "proy": 64,
        "vsLM": -16,
        "vsU3M": -19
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
        "real": 9,
        "agendado": 9,
        "proy": 23,
        "vsLM": -32,
        "vsU3M": -38,
        "top_cat": "Consulta primera vez",
        "top_n": 17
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
        "actual": 35.7,
        "prom": 23.5,
        "deltaPts": 12.2
      }
    }
  },
  "servicios": {
    "total": [
      {
        "nombre": "Congelación de Gametos",
        "valor": 3.41,
        "vsLM": -12,
        "vsU3M": -7
      },
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 2.9,
        "vsLM": -38,
        "vsU3M": -28
      },
      {
        "nombre": "Farmacia",
        "valor": 2.82,
        "vsLM": -33,
        "vsU3M": -18
      },
      {
        "nombre": "Laboratorio",
        "valor": 2.58,
        "vsLM": -4,
        "vsU3M": 0
      },
      {
        "nombre": "Subrogación",
        "valor": 1.15,
        "vsLM": -41,
        "vsU3M": -22
      },
      {
        "nombre": "Donación",
        "valor": 0.52,
        "vsLM": -54,
        "vsU3M": -40
      },
      {
        "nombre": "Procedimientos / Quirúrgicos",
        "valor": 0.31,
        "vsLM": 30,
        "vsU3M": 0
      },
      {
        "nombre": "Consultas",
        "valor": 0.29,
        "vsLM": -33,
        "vsU3M": -35
      },
      {
        "nombre": "Imágenes",
        "valor": 0.07,
        "vsLM": 9,
        "vsU3M": -18
      },
      {
        "nombre": "Wellness",
        "valor": 0.02,
        "vsLM": -46,
        "vsU3M": -53
      },
      {
        "nombre": "Otros",
        "valor": 0.01,
        "vsLM": -72,
        "vsU3M": -64
      }
    ],
    "CDMX": [
      {
        "nombre": "Congelación de Gametos",
        "valor": 3.04,
        "vsLM": -10,
        "vsU3M": -2
      },
      {
        "nombre": "Farmacia",
        "valor": 2.41,
        "vsLM": -35,
        "vsU3M": -19
      },
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 2.33,
        "vsLM": -41,
        "vsU3M": -33
      },
      {
        "nombre": "Laboratorio",
        "valor": 2.31,
        "vsLM": 7,
        "vsU3M": 4
      },
      {
        "nombre": "Subrogación",
        "valor": 1.15,
        "vsLM": -41,
        "vsU3M": -21
      },
      {
        "nombre": "Donación",
        "valor": 0.36,
        "vsLM": -65,
        "vsU3M": -51
      },
      {
        "nombre": "Procedimientos / Quirúrgicos",
        "valor": 0.23,
        "vsLM": 21,
        "vsU3M": -12
      },
      {
        "nombre": "Consultas",
        "valor": 0.15,
        "vsLM": -21,
        "vsU3M": -29
      },
      {
        "nombre": "Imágenes",
        "valor": 0.05,
        "vsLM": 24,
        "vsU3M": -23
      },
      {
        "nombre": "Wellness",
        "valor": 0.02,
        "vsLM": -48,
        "vsU3M": -54
      },
      {
        "nombre": "Otros",
        "valor": 0.01,
        "vsLM": -74,
        "vsU3M": -63
      }
    ],
    "GDL": [
      {
        "nombre": "Congelación de Gametos",
        "valor": 0.29,
        "vsLM": -41,
        "vsU3M": -43
      },
      {
        "nombre": "Tratamientos FIV/ICSI",
        "valor": 0.28,
        "vsLM": -61,
        "vsU3M": -34
      },
      {
        "nombre": "Laboratorio",
        "valor": 0.22,
        "vsLM": -52,
        "vsU3M": -28
      },
      {
        "nombre": "Farmacia",
        "valor": 0.18,
        "vsLM": -33,
        "vsU3M": -36
      },
      {
        "nombre": "Donación",
        "valor": 0.15,
        "vsLM": 73,
        "vsU3M": 23
      },
      {
        "nombre": "Consultas",
        "valor": 0.11,
        "vsLM": -45,
        "vsU3M": -44
      },
      {
        "nombre": "Procedimientos / Quirúrgicos",
        "valor": 0.06,
        "vsLM": 18,
        "vsU3M": 22
      },
      {
        "nombre": "Imágenes",
        "valor": 0.02,
        "vsLM": 16,
        "vsU3M": 18
      },
      {
        "nombre": "Wellness",
        "valor": 0.01,
        "vsLM": -42,
        "vsU3M": -46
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
        "vsLM": 1284,
        "vsU3M": 99
      },
      {
        "nombre": "Farmacia",
        "valor": 0.23,
        "vsLM": 20,
        "vsU3M": 22
      },
      {
        "nombre": "Congelación de Gametos",
        "valor": 0.08,
        "vsLM": 1236,
        "vsU3M": 90
      },
      {
        "nombre": "Laboratorio",
        "valor": 0.05,
        "vsLM": -22,
        "vsU3M": -16
      },
      {
        "nombre": "Consultas",
        "valor": 0.02,
        "vsLM": -22,
        "vsU3M": -11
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
        "vsLM": -71,
        "vsU3M": -54
      },
      {
        "nombre": "Wellness",
        "valor": 0,
        "vsLM": -45,
        "vsU3M": -54
      }
    ]
  },
  "highlights": {
    "total": [
      "Diciembre al corte del 13-dic: $7.96M reales sin IVA (CDMX $6.71M, GDL $0.77M, MTP $0.48M); proyección al cierre $14.08M (-27% vs noviembre, $19.29M). La proyección incorpora estacionalidad de diciembre (en 2025 diciembre cayó 26% en CDMX, 54% en GDL y 42% en MTP vs noviembre); sin ajuste estacional el escenario alto es $16.73M.",
      "Días fuertes: martes 2-dic ($1.57M, con $0.74M de renovaciones/almacenamiento de gametos en CDMX), viernes 4-dic ($1.32M) y martes 8-dic ($1.02M, con un paquete All Inclusive de subrogación por $0.18M). La semana del 7 al 13-dic cerró en $3.81M (30-nov al 6-dic: $6.22M).",
      "Por servicio (proyección): Congelación de Gametos $3.41M, Tratamientos FIV/ICSI $2.90M, Farmacia $2.82M, Laboratorio $2.58M, Subrogación $1.15M. Subrogación real a la fecha $0.84M (4 programas + 1 valoración).",
      "Atenciones 1,385 reales (2,561 proyectadas) y Pacientes únicos 543 (772 proyectados).",
      "Consultas de primera vez 94 al 13-dic (proyección 222: Fertilidad 159 / Ginecología 63); HubSpot (Interesa2): 867 leads y 155 citas agendadas (18% al corte; el mes es parcial). Ver cada sección (corte 13-dic)."
    ],
    "CDMX": [
      "CDMX al corte del 13-dic: $6.71M reales sin IVA (56% de la proyección de $12.06M); la proyección incorpora estacionalidad (dic-25 cayó 26% vs nov-25 en CDMX).",
      "1,037 atenciones y 412 pacientes únicos al 13-dic. Consultas de primera vez: 52 reales (proyección 121, -37% vs noviembre); No Show 20.0% (13 de 65 citas).",
      "HubSpot (Interesa2) al 13-dic (Ciudad de México + Benito Juárez): 357 leads y 76 citas agendadas (21% de conversión al corte; en noviembre cerró en 32%). El mes es parcial: los deals recientes aún no completan su ventana para agendar."
    ],
    "GDL": [
      "Guadalajara al 13-dic: $0.77M reales sin IVA; proyección $1.31M (dic-25 cayó 54% vs nov-25 en GDL).",
      "248 atenciones y 102 pacientes únicos al 13-dic. Consultas de primera vez: 33 reales (proyección 78, -36% vs noviembre); No Show 5.7% (2 de 35 citas). Ginecología pesa más aquí (20 de 33 reales).",
      "HubSpot (Interesa2) al 13-dic (Guadalajara + Puerto Vallarta + Sahuayo): 279 leads y 43 citas agendadas (15% de conversión al corte; en noviembre 21%). El mes es parcial."
    ],
    "MTP": [
      "Metepec al 13-dic: $0.48M reales sin IVA; proyección $0.71M (+120% vs noviembre $0.32M por los paquetes FIV con 3 transferencias).",
      "100 atenciones y 29 pacientes únicos al 13-dic. Consultas de primera vez: 9 reales (proyección 23, -32% vs noviembre); No Show 35.7% (5 de 14 citas).",
      "HubSpot (Interesa2) al 13-dic (Metepec): 91 leads y 12 citas agendadas (13% de conversión al corte; en noviembre 20%). El mes es parcial."
    ]
  },
  "consultas_ranking": {
    "CDMX": [
      {
        "nombre": "Consulta primera vez",
        "valor": 70,
        "vsLM": -45,
        "nomLM": -58
      },
      {
        "nombre": "Fertility Check up Mujeres",
        "valor": 18,
        "vsLM": -18,
        "nomLM": -4
      },
      {
        "nombre": "Consulta de Primera Vez IP's",
        "valor": 10,
        "vsLM": -23,
        "nomLM": -3
      },
      {
        "nombre": "Fertility Check up Parejas",
        "valor": 9,
        "vsLM": 29,
        "nomLM": 2
      },
      {
        "nombre": "Check up Ginecologico",
        "valor": 4,
        "vsLM": -20,
        "nomLM": -1
      },
      {
        "nombre": "Check up Integral",
        "valor": 3,
        "vsLM": 50,
        "nomLM": 1
      },
      {
        "nombre": "Check-up SOP",
        "valor": 3,
        "vsLM": -40,
        "nomLM": -2
      },
      {
        "nombre": "Fertility Check up Hombres",
        "valor": 2,
        "vsLM": -67,
        "nomLM": -4
      },
      {
        "nombre": "Asesoria catalogos",
        "valor": 1,
        "vsLM": -67,
        "nomLM": -2
      },
      {
        "nombre": "Consulta Obstetricia",
        "valor": 1,
        "vsLM": null,
        "nuevo": true,
        "nomLM": 1
      }
    ],
    "GDL": [
      {
        "nombre": "Check up Ginecologico",
        "valor": 23,
        "vsLM": -26,
        "nomLM": -8
      },
      {
        "nombre": "Consulta primera vez",
        "valor": 15,
        "vsLM": -44,
        "nomLM": -12
      },
      {
        "nombre": "Fertility Check up Mujeres",
        "valor": 12,
        "vsLM": 9,
        "nomLM": 1
      },
      {
        "nombre": "Check up Integral",
        "valor": 10,
        "vsLM": -23,
        "nomLM": -3
      },
      {
        "nombre": "Check-up SOP",
        "valor": 9,
        "vsLM": -50,
        "nomLM": -9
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
        "nombre": "Fertility Check up Parejas",
        "valor": 2,
        "vsLM": -71,
        "nomLM": -5
      },
      {
        "nombre": "Consulta materno fetal",
        "valor": 1,
        "vsLM": null,
        "nuevo": true,
        "nomLM": 1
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
        "valor": 17,
        "vsLM": -32,
        "nomLM": -8
      },
      {
        "nombre": "Check up Ginecologico",
        "valor": 4,
        "vsLM": 100,
        "nomLM": 2
      },
      {
        "nombre": "Fertility Check up Mujeres",
        "valor": 1,
        "vsLM": -80,
        "nomLM": -4
      },
      {
        "nombre": "Fertility Check up Parejas",
        "valor": 1,
        "vsLM": -50,
        "nomLM": -1
      }
    ],
    "total": [
      {
        "nombre": "Consulta primera vez",
        "valor": 102,
        "vsLM": -43,
        "nomLM": -78
      },
      {
        "nombre": "Fertility Check up Mujeres",
        "valor": 31,
        "vsLM": -18,
        "nomLM": -7
      },
      {
        "nombre": "Check up Ginecologico",
        "valor": 31,
        "vsLM": -18,
        "nomLM": -7
      },
      {
        "nombre": "Check up Integral",
        "valor": 13,
        "vsLM": -13,
        "nomLM": -2
      },
      {
        "nombre": "Fertility Check up Parejas",
        "valor": 12,
        "vsLM": -25,
        "nomLM": -4
      },
      {
        "nombre": "Check-up SOP",
        "valor": 12,
        "vsLM": -48,
        "nomLM": -11
      },
      {
        "nombre": "Consulta de Primera Vez IP's",
        "valor": 10,
        "vsLM": -23,
        "nomLM": -3
      },
      {
        "nombre": "Fertility Check up Hombres",
        "valor": 3,
        "vsLM": -62,
        "nomLM": -5
      },
      {
        "nombre": "Consulta Obstetricia",
        "valor": 3,
        "vsLM": -25,
        "nomLM": -1
      },
      {
        "nombre": "Consulta ginecológica",
        "valor": 3,
        "vsLM": -57,
        "nomLM": -4
      },
      {
        "nombre": "Asesoria catalogos",
        "valor": 1,
        "vsLM": -67,
        "nomLM": -2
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
      "actual": 867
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
      "actual": 155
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
          357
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
          76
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
          15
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
          279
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
          43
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
          13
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
          91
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
          12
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
        "leads": 867,
        "m0": 16,
        "m1": 0,
        "m2": 0,
        "sin": 84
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
