# 🌿 Guía de Despliegue - Deforestación en Áncash

> Blog ambiental sobre deforestación en la región Áncash, Perú.  
> Esta guía cubre el despliegue, integración con CMS, conexión a bases de datos dinámicas y extensión del proyecto.

---

## 📋 Tabla de Contenidos

1. [Requisitos Previos](#requisitos-previos)
2. [Despliegue en Plataformas](#despliegue-en-plataformas)
   - [GitHub Pages](#1-github-pages)
   - [Netlify](#2-netlify)
   - [Vercel](#3-vercel)
   - [Cloudflare Pages](#4-cloudflare-pages)
3. [Arquitectura del Proyecto](#arquitectura-del-proyecto)
4. [Integración con CMS](#integración-con-cms)
   - [Strapi](#strapi)
   - [Sanity](#sanity)
   - [Contentful](#contentful)
5. [Conexión a Bases de Datos Dinámicas](#conexión-a-bases-de-datos-dinámicas)
   - [Firebase](#firebase)
   - [Supabase](#supabase)
6. [Cómo Agregar Contenido](#cómo-agregar-contenido)
   - [Nuevos Artículos](#nuevos-artículos-de-noticias)
   - [Nuevas Galerías](#nuevas-galerías-de-imágenes)
   - [Nuevas Regiones](#nuevas-regiones-geográficas)
7. [APIs Externas Listas para Integrar](#apis-externas-listas-para-integrar)
8. [Optimización para Producción](#optimización-para-producción)

---

## Requisitos Previos

- **Git** instalado y configurado
- **Node.js** (v18+) — solo necesario si se integra un CMS o herramientas de build
- Cuenta en la plataforma de despliegue elegida
- Editor de código (VS Code recomendado)

> **Nota:** Este es un proyecto estático (HTML/CSS/JS puro). No requiere build, bundlers ni frameworks. Se puede desplegar directamente como archivos estáticos.

---

## Despliegue en Plataformas

### 1. GitHub Pages

**Pasos:**

```bash
# 1. Crear repositorio en GitHub
git init
git add .
git commit -m "feat: versión inicial del blog ambiental"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/deforestacion-ancash.git
git push -u origin main

# 2. Activar GitHub Pages
# Ir a Settings > Pages > Source: Deploy from a branch
# Seleccionar: main / root (/)
```

**Configuración adicional:**
- La URL será: `https://TU_USUARIO.github.io/deforestacion-ancash/`
- Si se usa un dominio personalizado, crear un archivo `CNAME` con el dominio
- El `start_url` en `manifest.json` debe ajustarse a `/deforestacion-ancash/` si no se usa dominio personalizado

**Automatización con GitHub Actions:**

```yaml
# .github/workflows/deploy.yml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
    steps:
      - uses: actions/checkout@v4
      - uses: actions/configure-pages@v4
      - uses: actions/upload-pages-artifact@v3
        with:
          path: '.'
      - uses: actions/deploy-pages@v4
```

---

### 2. Netlify

**Opción A: Desde la interfaz web**
1. Ir a [app.netlify.com](https://app.netlify.com)
2. Hacer clic en "Add new site" → "Import an existing project"
3. Conectar el repositorio de GitHub/GitLab
4. Configurar:
   - **Build command:** (dejar vacío, es un sitio estático)
   - **Publish directory:** `.`
5. Hacer clic en "Deploy site"

**Opción B: Desde la terminal**
```bash
# Instalar Netlify CLI
npm install -g netlify-cli

# Autenticarse
netlify login

# Inicializar proyecto
netlify init

# Desplegar
netlify deploy --prod --dir=.
```

**Configuración con `netlify.toml`:**

```toml
# netlify.toml
[build]
  publish = "."

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"

[[headers]]
  for = "/sw.js"
  [headers.values]
    Cache-Control = "no-cache"

[[headers]]
  for = "/data/*"
  [headers.values]
    Cache-Control = "public, max-age=3600"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

### 3. Vercel

```bash
# Instalar Vercel CLI
npm install -g vercel

# Desplegar (seguir las instrucciones interactivas)
vercel

# Para producción
vercel --prod
```

**Configuración con `vercel.json`:**

```json
{
  "cleanUrls": true,
  "headers": [
    {
      "source": "/sw.js",
      "headers": [
        { "key": "Cache-Control", "value": "no-cache" }
      ]
    },
    {
      "source": "/data/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=3600" }
      ]
    }
  ],
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

---

### 4. Cloudflare Pages

1. Ir a [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages**
2. Hacer clic en **Create application** → **Pages** → **Connect to Git**
3. Seleccionar el repositorio
4. Configurar:
   - **Build command:** (dejar vacío)
   - **Build output directory:** `.`
5. Hacer clic en **Save and Deploy**

**Con Wrangler CLI:**
```bash
npm install -g wrangler
wrangler pages deploy .
```

---

## Arquitectura del Proyecto

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENTE (Navegador)                      │
│                                                                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐   │
│  │ index.html│  │ CSS (3)  │  │ JS (6)   │  │ Service Worker│   │
│  │          │  │variables │  │ app.js   │  │   sw.js       │   │
│  │          │  │layout    │  │ data.js  │  │               │   │
│  │          │  │components│  │ search.js│  │ Cache API     │   │
│  │          │  │          │  │ slider.js│  │               │   │
│  │          │  │          │  │ maps.js  │  │               │   │
│  │          │  │          │  │ charts.js│  │               │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────────┘   │
│                       │                                         │
│                       ▼                                         │
│              ┌─────────────────┐                                │
│              │   data.js       │                                │
│              │   (fetch API)   │                                │
│              └────────┬────────┘                                │
│                       │                                         │
└───────────────────────┼─────────────────────────────────────────┘
                        │
          ┌─────────────┼─────────────────┐
          ▼             ▼                 ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────────┐
│ Archivos JSON│ │   CMS API    │ │  Base de Datos   │
│  (Estáticos) │ │  (Opcional)  │ │   (Opcional)     │
│              │ │              │ │                  │
│ data/        │ │ Strapi       │ │ Firebase         │
│  news.json   │ │ Sanity       │ │ Supabase         │
│  facts.json  │ │ Contentful   │ │                  │
│  stats.json  │ │              │ │                  │
└──────────────┘ └──────────────┘ └──────────────────┘
          │             │                 │
          ▼             ▼                 ▼
┌─────────────────────────────────────────────────────┐
│              APIs Externas (Opcional)                │
│                                                     │
│  🔥 FIRMS/NASA ─── Incendios en tiempo real         │
│  🌬️ OpenAQ ─────── Calidad del aire                 │
│  🌤️ OpenWeather ── Datos climáticos                  │
│  🛰️ Global Forest Watch ── Alertas deforestación    │
└─────────────────────────────────────────────────────┘
```

### Flujo de Datos

1. **Modo estático (actual):** `data.js` carga los archivos JSON locales con `fetch()`
2. **Modo CMS:** Reemplazar las URLs de fetch por endpoints de la API del CMS
3. **Modo dinámico:** Conectar a Firebase/Supabase para contenido en tiempo real
4. **APIs externas:** Enriquecer con datos de incendios, clima y calidad del aire

---

## Integración con CMS

Para migrar de archivos JSON estáticos a un CMS, solo es necesario modificar el archivo `js/data.js` para cambiar las URLs de fetch.

### Strapi

**1. Configuración del CMS:**

```bash
# Crear proyecto Strapi
npx create-strapi-app@latest deforestacion-cms --quickstart

# Crear las colecciones (Content-Types):
# - Noticia: id, titulo, resumen, fecha, fuente, fuenteUrl, imagenAlt
# - Curiosidad: id, dato, fuente, categoria
# - Estadistica: (según estructura de stats.json)
```

**2. Modificar `data.js`:**

```javascript
// Antes (JSON local)
const response = await fetch('./data/news.json');

// Después (Strapi API)
const STRAPI_URL = 'https://tu-strapi.herokuapp.com';
const response = await fetch(`${STRAPI_URL}/api/noticias?populate=*`, {
  headers: {
    'Authorization': `Bearer ${STRAPI_API_TOKEN}`
  }
});
const { data } = await response.json();

// Transformar la estructura de Strapi al formato local
const noticias = data.map(item => ({
  id: item.id,
  title: item.attributes.titulo,
  summary: item.attributes.resumen,
  date: item.attributes.fecha,
  source: item.attributes.fuente,
  sourceUrl: item.attributes.fuenteUrl,
  imageAlt: item.attributes.imagenAlt
}));
```

### Sanity

**1. Configuración:**

```bash
# Instalar Sanity CLI
npm install -g @sanity/cli

# Crear proyecto
sanity init --project-plan free

# Definir esquema en schemas/noticia.js:
export default {
  name: 'noticia',
  title: 'Noticia',
  type: 'document',
  fields: [
    { name: 'titulo', type: 'string', title: 'Título' },
    { name: 'resumen', type: 'text', title: 'Resumen' },
    { name: 'fecha', type: 'date', title: 'Fecha' },
    { name: 'fuente', type: 'string', title: 'Fuente' },
    { name: 'fuenteUrl', type: 'url', title: 'URL de la Fuente' },
    { name: 'imagenAlt', type: 'string', title: 'Texto Alternativo' }
  ]
}
```

**2. Modificar `data.js`:**

```javascript
const PROJECT_ID = 'tu_project_id';
const DATASET = 'production';
const QUERY = encodeURIComponent('*[_type == "noticia"] | order(fecha desc)');

const response = await fetch(
  `https://${PROJECT_ID}.api.sanity.io/v2023-01-01/data/query/${DATASET}?query=${QUERY}`
);
const { result } = await response.json();
```

### Contentful

**1. Configuración:**

Crear un espacio en [app.contentful.com](https://app.contentful.com) y definir los Content Types equivalentes a las estructuras JSON.

**2. Modificar `data.js`:**

```javascript
const SPACE_ID = 'tu_space_id';
const ACCESS_TOKEN = 'tu_access_token';

const response = await fetch(
  `https://cdn.contentful.com/spaces/${SPACE_ID}/entries?content_type=noticia&order=-fields.fecha`,
  {
    headers: {
      'Authorization': `Bearer ${ACCESS_TOKEN}`
    }
  }
);
const { items } = await response.json();
```

---

## Conexión a Bases de Datos Dinámicas

### Firebase

**1. Configuración:**

```javascript
// Agregar Firebase SDK al index.html
// <script src="https://www.gstatic.com/firebasejs/10.7.0/firebase-app-compat.js"></script>
// <script src="https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore-compat.js"></script>

const firebaseConfig = {
  apiKey: "TU_API_KEY",
  authDomain: "deforestacion-ancash.firebaseapp.com",
  projectId: "deforestacion-ancash",
  storageBucket: "deforestacion-ancash.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
```

**2. Leer datos:**

```javascript
// Reemplazar fetch de JSON local
async function cargarNoticias() {
  const snapshot = await db.collection('noticias')
    .orderBy('fecha', 'desc')
    .limit(10)
    .get();

  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
}

// Escuchar cambios en tiempo real
function escucharNoticias(callback) {
  return db.collection('noticias')
    .orderBy('fecha', 'desc')
    .onSnapshot((snapshot) => {
      const noticias = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(noticias);
    });
}
```

**3. Estructura Firestore recomendada:**

```
noticias/
  {id}/
    titulo: string
    resumen: string
    fecha: timestamp
    fuente: string
    fuenteUrl: string
    imagenAlt: string

curiosidades/
  {id}/
    dato: string
    fuente: string
    categoria: string

estadisticas/
  perdidaForestal/
    datos: array
  causas/
    datos: array
```

### Supabase

**1. Configuración:**

```javascript
// Agregar Supabase SDK
// <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>

const SUPABASE_URL = 'https://tu-proyecto.supabase.co';
const SUPABASE_KEY = 'tu_anon_key';
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
```

**2. Crear tablas SQL:**

```sql
-- Tabla de noticias
CREATE TABLE noticias (
  id SERIAL PRIMARY KEY,
  titulo TEXT NOT NULL,
  resumen TEXT NOT NULL,
  fecha DATE NOT NULL,
  fuente VARCHAR(100) NOT NULL,
  fuente_url TEXT,
  imagen_alt TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de curiosidades
CREATE TABLE curiosidades (
  id SERIAL PRIMARY KEY,
  dato TEXT NOT NULL,
  fuente VARCHAR(200) NOT NULL,
  categoria VARCHAR(20) NOT NULL CHECK (
    categoria IN ('flora', 'fauna', 'clima', 'agua', 'bosques', 'datos')
  ),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Habilitar RLS (Row Level Security)
ALTER TABLE noticias ENABLE ROW LEVEL SECURITY;
ALTER TABLE curiosidades ENABLE ROW LEVEL SECURITY;

-- Política de lectura pública
CREATE POLICY "Lectura pública de noticias"
  ON noticias FOR SELECT
  USING (true);

CREATE POLICY "Lectura pública de curiosidades"
  ON curiosidades FOR SELECT
  USING (true);
```

**3. Leer datos:**

```javascript
async function cargarNoticias() {
  const { data, error } = await supabase
    .from('noticias')
    .select('*')
    .order('fecha', { ascending: false });

  if (error) {
    console.error('Error cargando noticias:', error);
    // Fallback a JSON local
    const response = await fetch('./data/news.json');
    return response.json();
  }

  return data;
}
```

---

## Cómo Agregar Contenido

### Nuevos Artículos de Noticias

1. Abrir `data/news.json`
2. Agregar un nuevo objeto al array con la siguiente estructura:

```json
{
  "id": 7,
  "title": "Título del nuevo artículo",
  "summary": "Resumen del artículo con información verificable...",
  "date": "2025-03-15",
  "source": "Nombre de la fuente (SERFOR, MINAM, etc.)",
  "sourceUrl": "https://url-de-la-fuente.gob.pe",
  "imageAlt": "Descripción de la imagen para accesibilidad"
}
```

**Reglas importantes:**
- El `id` debe ser único y secuencial
- La fecha debe estar en formato `YYYY-MM-DD`
- El `sourceUrl` debe ser una URL real y verificable
- El `imageAlt` debe describir la imagen para lectores de pantalla
- Toda la información debe ser verificable con fuentes reales

### Nuevas Galerías de Imágenes

1. Agregar las imágenes optimizadas a `assets/gallery/`
2. Formatos recomendados: WebP (principal) + JPG (fallback)
3. Tamaños recomendados:
   - Miniatura: 400x300px
   - Vista completa: 1200x800px
4. Nombrar archivos descriptivamente: `incendio-huaraz-2024.webp`
5. Actualizar el archivo de datos correspondiente con los metadatos de la imagen

### Nuevas Regiones Geográficas

Para agregar una nueva provincia o distrito de Áncash:

1. Obtener las coordenadas geográficas (latitud, longitud)
2. Obtener datos de cobertura forestal de [Global Forest Watch](https://www.globalforestwatch.org)
3. Agregar al archivo de datos de regiones:

```json
{
  "id": "huaraz",
  "nombre": "Provincia de Huaraz",
  "coordenadas": { "lat": -9.5275, "lng": -77.5278 },
  "altitud": 3052,
  "cobertura_forestal_ha": 15000,
  "perdida_2023_ha": 120,
  "fuente": "Global Forest Watch"
}
```

---

## APIs Externas Listas para Integrar

### 🔥 FIRMS/NASA — Incendios Activos

Detectar incendios forestales en tiempo real en la región Áncash.

```javascript
const FIRMS_API_KEY = 'TU_API_KEY'; // Solicitar en https://firms.modaps.eosdis.nasa.gov/api/area/
const COUNTRY = 'PER';

async function obtenerIncendios() {
  const url = `https://firms.modaps.eosdis.nasa.gov/api/country/csv/${FIRMS_API_KEY}/VIIRS_SNPP_NRT/${COUNTRY}/1`;
  const response = await fetch(url);
  const csvText = await response.text();

  // Filtrar por coordenadas de Áncash (aprox.)
  // Latitud: -10.5 a -8.5, Longitud: -78.5 a -76.5
  const incendios = parseCSV(csvText).filter(punto =>
    punto.latitude >= -10.5 && punto.latitude <= -8.5 &&
    punto.longitude >= -78.5 && punto.longitude <= -76.5
  );

  return incendios;
}
```

**Cómo obtener la API Key:**
1. Ir a [https://firms.modaps.eosdis.nasa.gov/api/area/](https://firms.modaps.eosdis.nasa.gov/api/area/)
2. Registrarse con un correo electrónico
3. Solicitar una MAP_KEY gratuita

### 🌬️ OpenAQ — Calidad del Aire

Monitorear la calidad del aire en ciudades de Áncash.

```javascript
async function obtenerCalidadAire() {
  const url = 'https://api.openaq.org/v2/latest?' + new URLSearchParams({
    city: 'Huaraz',
    country: 'PE',
    limit: 10,
    parameter: 'pm25'
  });

  const response = await fetch(url, {
    headers: { 'Accept': 'application/json' }
  });
  const { results } = await response.json();

  return results;
}
```

### 🌤️ OpenWeather — Datos Climáticos

Condiciones climáticas que afectan los incendios forestales.

```javascript
const OW_API_KEY = 'TU_API_KEY'; // Obtener en https://openweathermap.org/api

async function obtenerClima(lat = -9.5275, lon = -77.5278) {
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OW_API_KEY}&units=metric&lang=es`;
  const response = await fetch(url);
  return response.json();
}
```

### 🛰️ Global Forest Watch — Alertas de Deforestación

```javascript
// API de Global Forest Watch para alertas GLAD
async function obtenerAlertasDeforestacion() {
  const url = 'https://data-api.globalforestwatch.org/dataset/gfw_integrated_alerts/latest/query?' + new URLSearchParams({
    sql: "SELECT * FROM data WHERE iso = 'PER' AND adm1 = 2 ORDER BY gfw_integrated_alerts__date DESC LIMIT 100",
    format: 'json'
  });

  const response = await fetch(url);
  return response.json();
}
```

---

## Optimización para Producción

### Rendimiento

- **Imágenes:** Usar formato WebP con fallback JPG. Implementar `loading="lazy"` en todas las imágenes
- **CSS:** Los archivos CSS ya están separados por responsabilidad (variables, layout, components)
- **JavaScript:** Los módulos están divididos por funcionalidad. Considerar usar `defer` en los scripts
- **Service Worker:** Ya implementado con estrategias de caché apropiadas

### SEO

- Verificar que `index.html` tenga todas las meta tags de Open Graph y Twitter Cards
- El `sitemap.xml` ya está configurado
- El `robots.txt` permite indexación completa

### Seguridad

- Configurar headers de seguridad en la plataforma de despliegue (ver configuraciones de Netlify/Vercel arriba)
- No exponer API keys en el código del cliente. Usar variables de entorno o serverless functions
- Habilitar HTTPS (automático en todas las plataformas mencionadas)

### Monitoreo

- Configurar Google Analytics 4 o Plausible Analytics para métricas de uso
- Usar Lighthouse CI para monitorear rendimiento continuo
- Configurar alertas de uptime con UptimeRobot o similar

---

## 📝 Notas Finales

- **Datos verificables:** Todos los datos del blog deben provenir de fuentes oficiales (SERFOR, MINAM, Global Forest Watch, FAO, IPCC)
- **Actualización:** Se recomienda actualizar los archivos JSON de datos al menos mensualmente
- **Accesibilidad:** Mantener un puntaje mínimo de 90 en Lighthouse para accesibilidad
- **Contribuciones:** Para contribuir al proyecto, abrir un Pull Request en GitHub con la fuente de los datos incluida

---

*Última actualización: Enero 2025*
