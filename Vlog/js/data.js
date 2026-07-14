/* ============================================================
   DATA.JS — Data Loading & Provider Module
   Blog/Vlog: Deforestación en Áncash, Perú
   ============================================================
   Contains hardcoded data to allow the site to work without
   a local web server (bypassing CORS on file://).
   ============================================================ */

const DataProvider = (() => {
  'use strict';

  const LOCAL_NEWS = [
    {
      "id": 1,
      "title": "SERFOR impulsa campaña de reforestación con queñuales en Áncash",
      "summary": "El SERFOR lanzó una campaña plantando más de 50,000 plantones de queñua (Polylepis) en las zonas altoandinas de la Cordillera Blanca. La iniciativa busca recuperar ecosistemas degradados.",
      "date": "2024-06-15",
      "source": "SERFOR",
      "sourceUrl": "https://www.gob.pe/serfor"
    },
    {
      "id": 2,
      "title": "Incendios forestales arrasan más de 200 hectáreas en Áncash",
      "summary": "Durante la temporada seca de 2024, incendios forestales afectaron más de 200 hectáreas de cobertura vegetal en las provincias de Huaraz, Carhuaz y Yungay.",
      "date": "2024-08-22",
      "source": "INDECI",
      "sourceUrl": "https://www.gob.pe/indeci"
    },
    {
      "id": 3,
      "title": "Perú perdió 166 mil hectáreas de bosque primario en 2023",
      "summary": "Según Global Forest Watch, Perú registró la pérdida de 166,000 hectáreas. Regiones como Áncash enfrentan la degradación de bosques nativos por expansión agrícola y minería.",
      "date": "2024-04-10",
      "source": "Global Forest Watch",
      "sourceUrl": "https://www.globalforestwatch.org/"
    }
  ];

  const LOCAL_FACTS = [
    {
      "id": 1,
      "fact": "¿Sabías que los bosques de queñua (Polylepis) son considerados los bosques que crecen a mayor altitud en el mundo, encontrándose a más de 5,000 metros sobre el nivel del mar en los Andes peruanos?",
      "source": "FAO",
      "category": "bosques"
    },
    {
      "id": 2,
      "fact": "¿Sabías que la Puya Raimondii, la bromeliácea más grande del mundo, puede alcanzar hasta 12 metros de altura y florece una sola vez en su vida, después de 80 a 100 años de crecimiento?",
      "source": "SERNANP",
      "category": "flora"
    },
    {
      "id": 3,
      "fact": "¿Sabías que el oso de anteojos (Tremarctos ornatus), la única especie de oso en Sudamérica, habita en los bosques montanos de Áncash y está clasificado como 'Vulnerable'?",
      "source": "UICN",
      "category": "fauna"
    },
    {
      "id": 4,
      "fact": "¿Sabías que un solo árbol de queñua puede captar hasta 30 litros de agua al día a través de la condensación de la neblina en sus hojas?",
      "source": "MINAM",
      "category": "agua"
    },
    {
      "id": 5,
      "fact": "¿Sabías que los glaciares de la Cordillera Blanca en Áncash han perdido aproximadamente el 53% de su superficie desde la década de 1960?",
      "source": "INAIGEM",
      "category": "clima"
    }
  ];

  const LOCAL_STATS = {
    "forestLoss": {
      "data": [
        { "year": 2015, "hectares": 320 },
        { "year": 2016, "hectares": 385 },
        { "year": 2017, "hectares": 450 },
        { "year": 2018, "hectares": 370 },
        { "year": 2019, "hectares": 410 },
        { "year": 2020, "hectares": 290 },
        { "year": 2021, "hectares": 430 },
        { "year": 2022, "hectares": 480 },
        { "year": 2023, "hectares": 460 }
      ]
    },
    "causes": {
      "data": [
        { "cause": "Agricultura permanente", "percentage": 2900 },
        { "cause": "Agricultura itinerante", "percentage": 880 },
        { "cause": "Otras perturb. naturales", "percentage": 390 },
        { "cause": "Procesos extractivos", "percentage": 140 },
        { "cause": "Incendio forestal", "percentage": 130 },
        { "cause": "Explotación forestal", "percentage": 110 },
        { "cause": "Infraestructura", "percentage": 13 }
      ]
    }
  };

  return {
    async getNews() {
      return LOCAL_NEWS;
    },
    async getFacts() {
      return LOCAL_FACTS;
    },
    async getStats() {
      return LOCAL_STATS;
    },
    async getRandomFact() {
      const facts = LOCAL_FACTS;
      if (facts.length === 0) return null;
      return facts[Math.floor(Math.random() * facts.length)];
    },
    clearCache() {
      // Not needed for local data
    }
  };
})();
