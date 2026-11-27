/**
 * scripts/fetch-nayade.ts — Descarga las zonas de baño y los muestreos oficiales de NÁYADE.
 *
 * NÁYADE (Ministerio de Sanidad) no publica una API REST, pero el visor ciudadano es HTML
 * renderizado en servidor. Este script recorre sus formularios Struts para Baleares:
 *
 *   1. `ciudadanoListaZonaAction.do`  -> listado de zonas de la temporada activa.
 *   2. `ciudadanoVerZonaAction.do`    -> pestaña 1 (localización, UTM, puntos de muestreo).
 *   3. `ciudadanoVerZonaAction.do`    -> pestaña 3 (muestreos e incidentes).
 *
 * Escribe `data/generated/nayade-baleares.json` con coordenadas WGS84 (UTM 31N convertido)
 * y todas las analíticas disponibles (E. coli, enterococos, observaciones e incidentes).
 *
 * Aviso: el visor no publica términos de reutilización. El JSON generado es para uso
 * informativo interno; no redistribuir sin autorización del Ministerio de Sanidad.
 *
 * Uso: npx tsx scripts/fetch-nayade.ts [--resume]  (o `npm run data:nayade [-- --resume]`)
 *
 *   --resume  reutiliza las zonas ya descargadas en `data/generated/nayade-cache/`.
 *             Útil cuando el visor devuelve 500 de forma intermitente.
 *
 * El script reintenta los 5xx con backoff exponencial, limita la concurrencia y tolera
 * que falle una de las dos pestañas de una zona (la marca como parcial).
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

// ---------- Configuración ----------

const ROOT = resolve(import.meta.dirname, '..');
const OUT_FILE = resolve(ROOT, 'data/generated/nayade-baleares.json');
const CACHE_DIR = resolve(ROOT, 'data/generated/nayade-cache');

const BASE = 'https://nayadeciudadano.sanidad.gob.es/Splayas/ciudadano';
const CCAA = { id: '4', name: 'Islas Baleares' };
const CONCURRENCY = 2;
const REQUEST_INTERVAL_MS = 150;
const MAX_ATTEMPTS = 6;
const BACKOFF_MS = [1_000, 2_000, 4_000, 8_000, 15_000];
const USER_AGENT = 'costa-clara/0.1 (+https://github.com/JuampaMolina/costa-clara)';

const SOURCE = {
  name: 'NÁYADE — Sistema de Información Nacional de Aguas de Baño (Ministerio de Sanidad)',
  url: 'https://nayadeciudadano.sanidad.gob.es/',
  license: 'Sin licencia de reutilización publicada (uso informativo)',
};

// ---------- Tipos ----------

type ZoneLink = { id: string; name: string };

type NayadeSample = {
  date: string;
  eColi: number | null;
  enterococci: number | null;
  unit: string | null;
  status: 'apta' | 'aviso' | 'no-apta' | 'sin-datos';
  observations: string;
};

type NayadeIncident = {
  opened: string;
  closed: string | null;
  observations: string;
};

type NayadeSamplingPoint = {
  name: string;
  utm: { zone: number; x: number; y: number } | null;
  lon: number | null;
  lat: number | null;
  observations: string;
  samples: NayadeSample[];
  incidents: NayadeIncident[];
};

type NayadeZone = {
  id: string;
  name: string;
  municipality: string;
  province: string;
  island: 'mallorca' | 'menorca' | 'ibiza' | 'formentera' | 'desconocida';
  locality: string;
  type: string;
  sea: string;
  season: string;
  utm: { zone: number; x: number; y: number } | null;
  lon: number | null;
  lat: number | null;
  samplingPoints: NayadeSamplingPoint[];
  latestSample: NayadeSample | null;
  openIncident: boolean;
};

// ---------- Red ----------

function sleep(ms: number): Promise<void> {
  return new Promise((done) => setTimeout(done, ms));
}

let sessionCookie: string | null = null;
let sessionPromise: Promise<void> | null = null;
let nextRequestAt = 0;

async function throttle(): Promise<void> {
  const now = Date.now();
  const wait = Math.max(0, nextRequestAt - now);
  nextRequestAt = Math.max(now, nextRequestAt) + REQUEST_INTERVAL_MS;
  if (wait > 0) await sleep(wait);
}

/** Intenta abrir sesión (el visor la pide a veces); si falla, se sigue sin cookie. */
async function ensureSession(): Promise<void> {
  if (sessionCookie) return;

  if (!sessionPromise) {
    sessionPromise = (async () => {
      try {
        await throttle();
        const response = await fetch(`${BASE}/indexCiudadanoAction.do`, {
          headers: { 'User-Agent': USER_AGENT },
        });
        const setCookie = response.headers.get('set-cookie') ?? '';
        const match = /JSESSIONID=[^;]+/.exec(setCookie);
        if (match) sessionCookie = match[0];
      } catch {
        // La sesión es opcional: si el visor está caído, el POST lo reportará.
      }
    })().finally(() => {
      sessionPromise = null;
    });
  }

  await sessionPromise;
}

function retryDelay(attempt: number): number {
  const base = BACKOFF_MS[Math.min(attempt - 1, BACKOFF_MS.length - 1)]!;
  return base + Math.round(Math.random() * 500);
}

async function postForm(action: string, fields: Record<string, string>): Promise<string> {
  const body = new URLSearchParams(fields).toString();
  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      await ensureSession();
      await throttle();

      const response = await fetch(`${BASE}/${action}.do`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': USER_AGENT,
          ...(sessionCookie ? { Cookie: sessionCookie } : {}),
        },
        body,
      });

      if (!response.ok) throw new Error(`HTTP ${response.status} en ${action}`);

      const contentType = response.headers.get('content-type') ?? '';
      const charset = /charset=([^;]+)/i.exec(contentType)?.[1]?.trim().toLowerCase();
      const decoder = new TextDecoder(charset === 'iso-8859-1' ? 'iso-8859-1' : 'utf-8');
      const html = decoder.decode(await response.arrayBuffer());

      if (/Cannot find bean PageBean/i.test(html)) {
        sessionCookie = null; // fuerza reabrir sesión en el siguiente intento
        throw new Error(`Sesión no inicializada en ${action}`);
      }
      if (/Error en la aplicaci[oó]n/i.test(html) && /JspException/i.test(html)) {
        throw new Error(`Error JSP en ${action}`);
      }
      return html;
    } catch (error) {
      lastError = error;
      if (attempt === MAX_ATTEMPTS) break;
      await sleep(retryDelay(attempt));
    }
  }

  throw lastError;
}

async function mapLimit<T, R>(
  items: readonly T[],
  limit: number,
  task: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;

  async function worker(): Promise<void> {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await task(items[index]!, index);
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return results;
}

// ---------- HTML ----------

const NAMED_ENTITIES: Record<string, string> = {
  nbsp: ' ',
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  aacute: 'á',
  eacute: 'é',
  iacute: 'í',
  oacute: 'ó',
  uacute: 'ú',
  ntilde: 'ñ',
  uuml: 'ü',
  Aacute: 'Á',
  Eacute: 'É',
  Iacute: 'Í',
  Oacute: 'Ó',
  Uacute: 'Ú',
  Ntilde: 'Ñ',
  Uuml: 'Ü',
  ordm: 'º',
  ordf: 'ª',
  hellip: '…',
  ndash: '–',
  mdash: '—',
};

function decodeHtml(value: string): string {
  return value.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, entity: string) => {
    if (entity.startsWith('#x') || entity.startsWith('#X')) {
      return String.fromCodePoint(Number.parseInt(entity.slice(2), 16));
    }
    if (entity.startsWith('#')) {
      return String.fromCodePoint(Number.parseInt(entity.slice(1), 10));
    }
    return NAMED_ENTITIES[entity] ?? match;
  });
}

function textOf(html: string): string {
  return decodeHtml(html.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function stripScripts(html: string): string {
  return html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ');
}

function fieldValue(html: string, label: string): string {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(
    `<td[^>]*class="nombreCampoND"[^>]*>\\s*${escaped}\\s*:?\\s*</td>\\s*<td[^>]*class="valorCampoI"[^>]*>([\\s\\S]*?)</td>`,
    'i',
  );
  const match = pattern.exec(html);
  return match ? textOf(match[1]!) : '';
}

function toIsoDate(value: string): string | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim());
  return match ? `${match[3]}-${match[2]}-${match[1]}` : null;
}

function parseNumber(value: string): number | null {
  const match = /(\d+(?:[.,]\d+)?)/.exec(value);
  if (!match) return null;
  const parsed = Number.parseFloat(match[1]!.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : null;
}

function parseStatus(observations: string): NayadeSample['status'] {
  const text = observations.toLowerCase();
  if (/no apta|no aptas|prohibid|cierre/.test(text)) return 'no-apta';
  if (/recomendaci[oó]n de no ba[nñ]o|aviso/.test(text)) return 'aviso';
  if (/apta/.test(text)) return 'apta';
  return 'sin-datos';
}

function islandOf(name: string, lon: number | null, lat: number | null): NayadeZone['island'] {
  const normalized = name.toLowerCase();
  if (normalized.includes('menorca')) return 'menorca';
  if (normalized.includes('formentera')) return 'formentera';
  if (normalized.includes('ibiza') || normalized.includes('eivissa')) return 'ibiza';
  if (normalized.includes('mallorca')) return 'mallorca';

  if (lon === null || lat === null) return 'desconocida';
  if (lon >= 3.55) return 'menorca';
  if (lon < 1.75 && lat < 38.78) return 'formentera';
  if (lon < 1.75) return 'ibiza';
  return 'mallorca';
}

// ---------- UTM -> WGS84 ----------

function utmToLatLon(
  zone: number,
  easting: number,
  northing: number,
): { lon: number; lat: number } {
  const a = 6378137;
  const f = 1 / 298.257223563;
  const k0 = 0.9996;
  const e2 = f * (2 - f);
  const ep2 = e2 / (1 - e2);
  const lonOrigin = ((zone - 1) * 6 - 180 + 3) * (Math.PI / 180);

  const x = easting - 500000;
  const y = northing;
  const m = y / k0;
  const mu = m / (a * (1 - e2 / 4 - (3 * e2 ** 2) / 64 - (5 * e2 ** 3) / 256));
  const e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));

  const phi1 =
    mu +
    ((3 * e1) / 2 - (27 * e1 ** 3) / 32) * Math.sin(2 * mu) +
    ((21 * e1 ** 2) / 16 - (55 * e1 ** 4) / 32) * Math.sin(4 * mu) +
    ((151 * e1 ** 3) / 96) * Math.sin(6 * mu) +
    ((1097 * e1 ** 4) / 512) * Math.sin(8 * mu);

  const sinPhi = Math.sin(phi1);
  const cosPhi = Math.cos(phi1);
  const c1 = ep2 * cosPhi ** 2;
  const t1 = Math.tan(phi1) ** 2;
  const n1 = a / Math.sqrt(1 - e2 * sinPhi ** 2);
  const r1 = (a * (1 - e2)) / (1 - e2 * sinPhi ** 2) ** 1.5;
  const d = x / (n1 * k0);

  const lat =
    phi1 -
    ((n1 * Math.tan(phi1)) / r1) *
      (d ** 2 / 2 -
        ((5 + 3 * t1 + 10 * c1 - 4 * c1 ** 2 - 9 * ep2) * d ** 4) / 24 +
        ((61 + 90 * t1 + 298 * c1 + 45 * t1 ** 2 - 252 * ep2 - 3 * c1 ** 2) * d ** 6) / 720);

  const lon =
    lonOrigin +
    (d -
      ((1 + 2 * t1 + c1) * d ** 3) / 6 +
      ((5 - 2 * c1 + 28 * t1 - 3 * c1 ** 2 + 8 * ep2 + 24 * t1 ** 2) * d ** 5) / 120) /
      cosPhi;

  return { lon: (lon * 180) / Math.PI, lat: (lat * 180) / Math.PI };
}

// ---------- Parseo ----------

function parseZoneLinks(html: string): ZoneLink[] {
  const links: ZoneLink[] = [];
  const seen = new Set<string>();
  const pattern = /verZona\('(\d+)'\)[^>]*>([^<]+)<\/a>/g;

  for (const match of html.matchAll(pattern)) {
    const id = match[1]!;
    if (seen.has(id)) continue;
    seen.add(id);
    links.push({ id, name: textOf(match[2]!) });
  }

  return links;
}

function parseSamplingPoints(html: string): NayadeSamplingPoint[] {
  const start = html.indexOf('Puntos de Muestreo');
  if (start === -1) return [];

  const section = html.slice(start);
  const chunks = section.split(/<td[^>]*class="nombreCampoND"[^>]*>\s*Denominaci[^<]*<\/td>/i);
  const points: NayadeSamplingPoint[] = [];

  for (const chunk of chunks.slice(1)) {
    const nameMatch = /<td[^>]*class="valorCampoI"[^>]*>([\s\S]*?)<\/td>/i.exec(chunk);
    const x = /X:\s*<\/td>\s*<td[^>]*class="valorCampoI"[^>]*>\s*([\d.]+)/i.exec(chunk);
    const y = /Y:\s*<\/td>\s*<td[^>]*class="valorCampoI"[^>]*>\s*([\d.]+)/i.exec(chunk);
    const huso = /Huso:\s*<\/td>\s*<td[^>]*class="valorCampoI"[^>]*>\s*(\d+)/i.exec(chunk);
    const observations =
      /Observaciones:\s*<\/td>\s*<td[^>]*class="valorCampoI"[^>]*>([\s\S]*?)<\/td>/i.exec(chunk);

    const coords =
      x && y && huso
        ? {
            zone: Number.parseInt(huso[1]!, 10),
            x: Number.parseFloat(x[1]!),
            y: Number.parseFloat(y[1]!),
          }
        : null;
    const position = coords ? utmToLatLon(coords.zone, coords.x, coords.y) : null;

    points.push({
      name: nameMatch ? textOf(nameMatch[1]!) : '',
      utm: coords,
      lon: position ? Number(position.lon.toFixed(5)) : null,
      lat: position ? Number(position.lat.toFixed(5)) : null,
      observations: observations ? textOf(observations[1]!) : '',
      samples: [],
      incidents: [],
    });
  }

  return points;
}

function parseRows(html: string): string[][] {
  const rows: string[][] = [];
  for (const row of html.matchAll(/<tr[\s\S]*?<\/tr>/gi)) {
    const cells = [...row[0].matchAll(/<td[^>]*class="valorCampoI"[^>]*>([\s\S]*?)<\/td>/gi)].map(
      (cell) => textOf(cell[1]!),
    );
    if (cells.length > 0) rows.push(cells);
  }
  return rows;
}

function parseSamples(html: string): NayadeSample[] {
  const samples: NayadeSample[] = [];

  for (const cells of parseRows(html)) {
    const date = toIsoDate(cells[0] ?? '');
    if (!date) continue;

    const eColiText = cells[1] ?? '';
    const enterococciText = cells[2] ?? '';
    const unit = /(NMP|UFC)\s*\/\s*100\s*mL/i.exec(`${eColiText} ${enterococciText}`)?.[0] ?? null;
    const observations = cells[3] ?? '';

    samples.push({
      date,
      eColi: parseNumber(eColiText),
      enterococci: parseNumber(enterococciText),
      unit,
      status: parseStatus(observations),
      observations,
    });
  }

  return samples;
}

function parseIncidents(html: string): NayadeIncident[] {
  const incidents: NayadeIncident[] = [];

  for (const cells of parseRows(html)) {
    const opened = toIsoDate(cells[0] ?? '');
    if (!opened) continue;
    const closed = toIsoDate(cells[1] ?? '');

    incidents.push({
      opened,
      closed,
      observations: cells[2] ?? '',
    });
  }

  return incidents;
}

function parseSamplingData(html: string): Array<{
  name: string;
  samples: NayadeSample[];
  incidents: NayadeIncident[];
}> {
  const chunks = html.split(/Punto Muestreo:\s*<\/td>/i);
  const result: Array<{ name: string; samples: NayadeSample[]; incidents: NayadeIncident[] }> = [];

  for (const chunk of chunks.slice(1)) {
    const nameMatch = /<td[^>]*class="nombreCampoNI"[^>]*>([\s\S]*?)<\/td>/i.exec(chunk);
    const samplesStart = chunk.search(/>Muestreos:\s*<\/td>/i);
    const incidentsStart = chunk.search(/>Incidentes:\s*<\/td>/i);

    const samplesHtml =
      samplesStart === -1
        ? ''
        : chunk.slice(samplesStart, incidentsStart === -1 ? undefined : incidentsStart);
    const incidentsHtml = incidentsStart === -1 ? '' : chunk.slice(incidentsStart);

    result.push({
      name: nameMatch ? textOf(nameMatch[1]!) : '',
      samples: parseSamples(samplesHtml),
      incidents: parseIncidents(incidentsHtml),
    });
  }

  return result;
}

// ---------- Zona ----------

function newestSample(samples: readonly NayadeSample[]): NayadeSample | null {
  let newest: NayadeSample | null = null;
  for (const sample of samples) {
    if (!newest || sample.date > newest.date) newest = sample;
  }
  return newest;
}

function reasonOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

async function fetchZone(link: ZoneLink): Promise<{ zone: NayadeZone; complete: boolean }> {
  const baseFields = { codZona: link.id, actionProcedencia: 'ciudadanoListaZonaAction' };
  const [locationResult, samplingResult] = await Promise.allSettled([
    postForm('ciudadanoVerZonaAction', { ...baseFields, pestanya: '1' }),
    postForm('ciudadanoVerZonaAction', { ...baseFields, pestanya: '3' }),
  ]);

  if (locationResult.status === 'rejected' && samplingResult.status === 'rejected') {
    throw new Error(
      `zona ${link.id} (${link.name}): ${reasonOf(locationResult.reason)}; ${reasonOf(samplingResult.reason)}`,
    );
  }

  const complete = locationResult.status === 'fulfilled' && samplingResult.status === 'fulfilled';
  if (!complete) {
    const failed = locationResult.status === 'rejected' ? locationResult : samplingResult;
    console.warn(
      `⚠ zona ${link.id} ${link.name}: datos parciales (${reasonOf((failed as PromiseRejectedResult).reason)})`,
    );
  }

  const locationHtml = locationResult.status === 'fulfilled' ? locationResult.value : '';
  const samplingHtml = samplingResult.status === 'fulfilled' ? samplingResult.value : '';

  const location = stripScripts(locationHtml);
  const sampling = stripScripts(samplingHtml);

  const points = parseSamplingPoints(location);
  const samplingData = parseSamplingData(sampling);

  for (const point of points) {
    const match = samplingData.find((entry) => entry.name === point.name);
    if (match) {
      point.samples = match.samples;
      point.incidents = match.incidents;
    }
  }

  // Si la pestaña 1 no listó puntos pero la 3 sí los tiene, se conservan igualmente.
  for (const entry of samplingData) {
    if (points.some((point) => point.name === entry.name)) continue;
    points.push({
      name: entry.name,
      utm: null,
      lon: null,
      lat: null,
      observations: '',
      samples: entry.samples,
      incidents: entry.incidents,
    });
  }

  const allSamples = points.flatMap((point) => point.samples);
  const latest = newestSample(allSamples);

  const zoneUtm = points.find((point) => point.utm)?.utm ?? null;
  const zonePosition = zoneUtm ? utmToLatLon(zoneUtm.zone, zoneUtm.x, zoneUtm.y) : null;

  const islandName = fieldValue(location, 'Isla');
  const municipality = fieldValue(location, 'Municipio');

  return {
    zone: {
      id: link.id,
      name: fieldValue(location, 'Zona Agua Baño') || link.name,
      municipality,
      province: fieldValue(location, 'Provincia'),
      island: islandOf(
        `${islandName} ${municipality}`,
        zonePosition?.lon ?? null,
        zonePosition?.lat ?? null,
      ),
      locality: fieldValue(location, 'Localidad'),
      type: fieldValue(location, 'Tipo ZB'),
      sea: fieldValue(location, 'Mar / Oceano'),
      season: fieldValue(location, 'Temporada'),
      utm: zoneUtm,
      lon: zonePosition ? Number(zonePosition.lon.toFixed(5)) : null,
      lat: zonePosition ? Number(zonePosition.lat.toFixed(5)) : null,
      samplingPoints: points,
      latestSample: latest,
      openIncident: points.some((point) =>
        point.incidents.some((incident) => incident.closed === null),
      ),
    },
    complete,
  };
}

// ---------- Caché ----------

function cacheFile(id: string): string {
  return resolve(CACHE_DIR, `${id}.json`);
}

function readCache(id: string): NayadeZone | null {
  try {
    const file = cacheFile(id);
    if (!existsSync(file)) return null;
    return JSON.parse(readFileSync(file, 'utf8')) as NayadeZone;
  } catch {
    return null;
  }
}

function writeCache(zone: NayadeZone): void {
  try {
    writeFileSync(cacheFile(zone.id), `${JSON.stringify(zone)}\n`, 'utf8');
  } catch {
    // La caché es best-effort: si falla, la ejecución sigue.
  }
}

// ---------- Main ----------

async function main(): Promise<void> {
  const resume = process.argv.includes('--resume');

  console.log(`NÁYADE · ${CCAA.name}: descargando listado de zonas...`);
  let listHtml: string;
  try {
    listHtml = await postForm('ciudadanoListaZonaAction', {
      codCCAA: CCAA.id,
      codProvincia: '',
      codMunicipio: '',
      codZona: '',
      denZona: '',
      provinciaMapa: '',
      actionProcedencia: '',
    });
  } catch (error) {
    throw new Error(
      `NÁYADE no responde (${reasonOf(error)}). El visor está caído o limitando peticiones; reintenta más tarde.`,
      { cause: error },
    );
  }

  const links = parseZoneLinks(listHtml);
  if (links.length === 0) throw new Error('El listado de zonas llegó vacío');
  console.log(`  ${links.length} zonas encontradas. Descargando fichas...`);

  mkdirSync(CACHE_DIR, { recursive: true });

  let done = 0;
  let warnings = 0;
  let fromCache = 0;
  const tick = (): void => {
    done++;
    if (done % 20 === 0 || done === links.length) console.log(`  ${done}/${links.length} zonas`);
  };

  const zones = await mapLimit(links, CONCURRENCY, async (link) => {
    if (resume) {
      const cached = readCache(link.id);
      if (cached) {
        fromCache++;
        tick();
        return cached;
      }
    }

    const { zone, complete } = await fetchZone(link);
    if (complete) writeCache(zone);
    else warnings++;
    tick();
    return zone;
  });

  const allSamples = zones.flatMap((zone) => zone.samplingPoints.flatMap((point) => point.samples));
  const latest = newestSample(allSamples);
  const byIsland: Record<string, number> = {};
  for (const zone of zones) byIsland[zone.island] = (byIsland[zone.island] ?? 0) + 1;

  const payload = {
    meta: {
      source: SOURCE,
      fetchedAt: new Date().toISOString(),
      ccaa: CCAA,
      zones: zones.length,
      samples: allSamples.length,
      latestSampleDate: latest?.date ?? null,
      openIncidents: zones.filter((zone) => zone.openIncident).length,
      byIsland,
      warnings,
      fromCache,
      note: 'Coordenadas convertidas de UTM a WGS84. No redistribuir sin autorización del Ministerio de Sanidad.',
    },
    zones,
  };

  mkdirSync(resolve(ROOT, 'data/generated'), { recursive: true });
  writeFileSync(OUT_FILE, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');

  console.log('');
  console.log(`✓ ${zones.length} zonas y ${allSamples.length} muestras -> ${OUT_FILE}`);
  console.log(`  Por isla: ${JSON.stringify(byIsland)}`);
  console.log(`  Última muestra: ${latest?.date ?? 'sin datos'}`);
  console.log(`  Incidentes abiertos: ${payload.meta.openIncidents}`);
  if (fromCache > 0) console.log(`  Reanudadas desde caché: ${fromCache}`);
  if (warnings > 0) console.warn(`  ⚠ Zonas con datos parciales: ${warnings}`);

  if (warnings > 0) process.exitCode = 1;
}

void main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
