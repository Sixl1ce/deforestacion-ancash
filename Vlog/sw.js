/**
 * Service Worker - Deforestación en Áncash
 * Estrategia: Cache-first para assets estáticos, Network-first para datos JSON
 * Versión: 1.0
 */

const CACHE_NAME = 'deforest-ancash-v1';

// Recursos estáticos a pre-cachear durante la instalación
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './css/variables.css',
  './css/layout.css',
  './css/components.css',
  './js/app.js',
  './js/data.js',
  './js/search.js',
  './js/slider.js',
  './js/maps.js',
  './js/charts.js',
  './manifest.json'
];

// Patrones para identificar archivos de datos (JSON dinámicos)
const DATA_PATTERN = /\/data\/.*\.json$/;

// Patrones para identificar assets estáticos
const STATIC_PATTERNS = [
  /\.css$/,
  /\.js$/,
  /\.html$/,
  /\.png$/,
  /\.jpg$/,
  /\.jpeg$/,
  /\.svg$/,
  /\.webp$/,
  /\.woff2?$/,
  /\.ttf$/,
  /manifest\.json$/
];

/**
 * Evento INSTALL: Pre-cachea los recursos estáticos esenciales
 */
self.addEventListener('install', (event) => {
  console.log('[SW] Instalando Service Worker:', CACHE_NAME);

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[SW] Pre-cacheando recursos estáticos');
        return cache.addAll(PRECACHE_ASSETS);
      })
      .then(() => {
        // Activar inmediatamente sin esperar a que se cierren las pestañas
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('[SW] Error durante la instalación:', error);
      })
  );
});

/**
 * Evento ACTIVATE: Limpia cachés antiguas
 */
self.addEventListener('activate', (event) => {
  console.log('[SW] Activando Service Worker:', CACHE_NAME);

  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((name) => name !== CACHE_NAME)
            .map((name) => {
              console.log('[SW] Eliminando caché antigua:', name);
              return caches.delete(name);
            })
        );
      })
      .then(() => {
        // Tomar control de todas las páginas abiertas inmediatamente
        return self.clients.claim();
      })
      .catch((error) => {
        console.error('[SW] Error durante la activación:', error);
      })
  );
});

/**
 * Evento FETCH: Gestiona las solicitudes de red
 * - Cache-first para assets estáticos
 * - Network-first para archivos de datos JSON
 */
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Solo interceptar solicitudes GET
  if (request.method !== 'GET') {
    return;
  }

  // Solo manejar solicitudes del mismo origen o CDNs conocidos
  if (url.origin !== location.origin) {
    return;
  }

  // Determinar la estrategia según el tipo de recurso
  if (DATA_PATTERN.test(url.pathname)) {
    // Network-first para datos JSON (siempre intentar obtener datos frescos)
    event.respondWith(networkFirst(request));
  } else if (isStaticAsset(url.pathname)) {
    // Cache-first para assets estáticos (CSS, JS, imágenes, fuentes)
    event.respondWith(cacheFirst(request));
  } else {
    // Cache-first con fallback a red para navegación y otros recursos
    event.respondWith(cacheFirst(request));
  }
});

/**
 * Estrategia Cache-First
 * Busca primero en caché; si no está, va a la red y almacena el resultado.
 */
async function cacheFirst(request) {
  try {
    const cachedResponse = await caches.match(request);

    if (cachedResponse) {
      return cachedResponse;
    }

    const networkResponse = await fetch(request);

    // Solo cachear respuestas válidas
    if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }

    return networkResponse;
  } catch (error) {
    console.error('[SW] Error en cache-first para:', request.url, error);

    // Intentar devolver la página principal como fallback para navegación
    const fallback = await caches.match('./index.html');
    if (fallback) {
      return fallback;
    }

    return new Response('Contenido no disponible sin conexión.', {
      status: 503,
      statusText: 'Service Unavailable',
      headers: new Headers({ 'Content-Type': 'text/plain; charset=utf-8' })
    });
  }
}

/**
 * Estrategia Network-First
 * Intenta obtener de la red primero; si falla, usa la caché.
 * Ideal para datos que cambian frecuentemente (data/*.json).
 */
async function networkFirst(request) {
  try {
    const networkResponse = await fetch(request);

    // Si la respuesta de red es válida, actualizar la caché
    if (networkResponse && networkResponse.status === 200) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }

    return networkResponse;
  } catch (error) {
    console.warn('[SW] Red no disponible, usando caché para:', request.url);

    const cachedResponse = await caches.match(request);

    if (cachedResponse) {
      return cachedResponse;
    }

    // Devolver un JSON vacío como último recurso para datos
    return new Response(JSON.stringify({
      error: true,
      message: 'Datos no disponibles sin conexión. Intente nuevamente cuando tenga conexión a internet.',
      offline: true
    }), {
      status: 503,
      statusText: 'Service Unavailable',
      headers: new Headers({ 'Content-Type': 'application/json; charset=utf-8' })
    });
  }
}

/**
 * Verifica si una URL corresponde a un asset estático
 */
function isStaticAsset(pathname) {
  return STATIC_PATTERNS.some((pattern) => pattern.test(pathname));
}
