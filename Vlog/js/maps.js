/* ============================================================
   MAPS.JS — Interactive Leaflet Maps
   Blog/Vlog: Deforestación en Áncash, Perú
   ============================================================ */

const InteractiveMaps = (() => {
  'use strict';

  let mapAncash = null;
  let mapWorld = null;

  function _initMaps() {
    if (typeof L === 'undefined') return;

    // 1. Mapa de Áncash
    mapAncash = L.map('leaflet-map-ancash').setView([-9.529, -77.528], 8); // Centrado en Huaraz/Áncash
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(mapAncash);

    // Añadir marcadores de zonas críticas en Áncash
    const ancashMarkers = [
      { coord: [-9.529, -77.528], title: "Huaraz", desc: "Alta vulnerabilidad por expansión urbana e incendios." },
      { coord: [-9.340, -77.169], title: "Huari", desc: "Amenaza por tala para leña y minería." },
      { coord: [-9.039, -77.744], title: "Yungay", desc: "Quemas agrícolas y pérdida de amortiguamiento." }
    ];

    ancashMarkers.forEach(m => {
      L.circleMarker(m.coord, {
        color: '#C62828',
        fillColor: '#C62828',
        fillOpacity: 0.6,
        radius: 12
      }).addTo(mapAncash).bindPopup(`<b>${m.title}</b><br>${m.desc}`);
    });


    // 2. Mapa Mundial
    mapWorld = L.map('leaflet-map-world').setView([0, 0], 2); // Centrado en el mundo
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(mapWorld);

    // Añadir zonas críticas globales
    const worldMarkers = [
      { coord: [-5.0, -65.0], title: "Amazonía y Andes", desc: "Punto crítico global. Pérdida masiva." },
      { coord: [-2.0, 22.0], title: "Cuenca del Congo", desc: "Severa deforestación por tala y agricultura." },
      { coord: [0.0, 110.0], title: "Sudeste Asiático", desc: "Pérdida de selvas para aceite de palma." },
      { coord: [45.0, -110.0], title: "América del Norte", desc: "Incendios forestales crecientes." },
      { coord: [60.0, 90.0], title: "Eurasia", desc: "Impacto de la industria maderera en la taiga." }
    ];

    worldMarkers.forEach(m => {
      L.circleMarker(m.coord, {
        color: '#F57F17',
        fillColor: '#F57F17',
        fillOpacity: 0.6,
        radius: 8
      }).addTo(mapWorld).bindPopup(`<b>${m.title}</b><br>${m.desc}`);
    });
  }

  function _initTabs() {
    const tabs = document.querySelectorAll('.map-tabs__btn');
    const panels = document.querySelectorAll('.map-panel');

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const targetId = tab.getAttribute('data-target');
        
        // Remove active class from all
        tabs.forEach(t => t.classList.remove('active'));
        panels.forEach(p => p.classList.remove('active'));
        
        // Add active class to target
        tab.classList.add('active');
        const panel = document.getElementById(targetId);
        if (panel) panel.classList.add('active');

        // Leaflet won't load tiles properly if the container is hidden when initialized.
        // We need to invalidate size when a map panel becomes visible.
        setTimeout(() => {
          if (targetId === 'map-ancash' && mapAncash) {
            mapAncash.invalidateSize();
          } else if (targetId === 'map-world' && mapWorld) {
            mapWorld.invalidateSize();
          }
        }, 300); // 300ms matches typical CSS transition times just in case
      });
    });
  }

  function init() {
    _initMaps();
    _initTabs();
  }

  return { init };
})();
