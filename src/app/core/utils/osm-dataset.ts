import { Beach, DataSource, IslandId, ServiceId } from '../models/beach';

export const OSM_SOURCE: DataSource = {
  name: 'OpenStreetMap',
  url: 'https://www.openstreetmap.org/copyright',
  license: 'ODbL 1.0',
};

export const OSM_UPDATED_AT = '2026-11-27';

export interface OsmElement {
  type: string;
  id: number;
  lon?: number;
  lat?: number;
  center?: { lon: number; lat: number };
  tags?: Record<string, string>;
}

export interface SeedOsmMapping {
  id: string;
  osmName: string;
  municipality: string;
}

const SURFACE_ES: Record<string, string> = {
  sand: 'arena',
  pebbles: 'guijarros',
  gravel: 'grava',
  rock: 'roca',
  rocks: 'rocas',
  stone: 'piedra',
  stones: 'piedras',
  concrete: 'hormigón',
  shells: 'conchas',
  mud: 'barro',
  grass: 'hierba',
  ground: 'tierra',
};

/** Isla por coordenadas. Se mantiene el criterio del muestreo (centroides). */
export function islandOf(lon: number, lat: number): IslandId {
  if (lon >= 3.55) return 'menorca';
  if (lon < 1.75 && lat < 38.78) return 'formentera';
  if (lon < 1.75) return 'ibiza';
  return 'mallorca';
}

export function slugify(value: string): string {
  const slug = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'playa';
}

export function mapOsmServices(tags: Record<string, string>): ServiceId[] {
  const services = new Set<ServiceId>();
  if (tags['lifeguard'] === 'yes' || tags['supervised'] === 'yes') {
    services.add('Socorrista');
  }
  if (tags['wheelchair'] === 'yes' || tags['wheelchair'] === 'limited') {
    services.add('Acceso adaptado');
  }
  return [...services];
}

function joinSpanish(values: string[]): string {
  if (values.length <= 1) return values[0] ?? '';
  return `${values.slice(0, -1).join(', ')} y ${values.at(-1)}`;
}

/**
 * Descripción factual en español a partir de etiquetas OSM. Si no hay nada
 * útil, devuelve cadena vacía: no se inventa texto ni se mezcla inglés.
 */
export function describeOsmBeach(tags: Record<string, string>): string {
  const parts: string[] = [];
  const surfaces = (tags['surface'] ?? '')
    .split(';')
    .map((value) => SURFACE_ES[value.trim().toLowerCase()])
    .filter((value): value is string => Boolean(value));

  if (surfaces.length > 0) {
    parts.push(`Superficie de ${joinSpanish([...new Set(surfaces)])}.`);
  }

  if (tags['nudism'] === 'yes' || tags['nudism'] === 'designated') {
    parts.push('Zona nudista.');
  } else if (tags['nudism'] === 'permissive') {
    parts.push('Nudismo permitido.');
  }

  if (tags['supervised'] === 'yes' || tags['lifeguard'] === 'yes') {
    parts.push('Con vigilancia.');
  }

  return parts.join(' ');
}

function centerOf(element: OsmElement): { lon: number; lat: number } | null {
  if (element.type === 'node') {
    if (!Number.isFinite(element.lon) || !Number.isFinite(element.lat)) return null;
    return { lon: element.lon!, lat: element.lat! };
  }

  if (!element.center) return null;
  return element.center;
}

/**
 * Convierte elementos Overpass en playas del modelo `Beach`.
 *
 * Reglas:
 * - Solo `natural=beach` con nombre y coordenadas.
 * - La calidad queda `sin-datos`; la bandera azul y la última muestra son
 *   desconocidas (`null`), no `false`/`''`.
 * - El municipio se toma del seed o de `addr:city`; si no, queda vacío.
 * - Los ids son estables y únicos; los nombres duplicados se conservan si las
 *   coordenadas son distintas.
 */
export function buildOsmDataset(
  elements: readonly OsmElement[],
  seedMappings: readonly SeedOsmMapping[],
  updatedAt = OSM_UPDATED_AT,
): Beach[] {
  const seedByName = new Map(seedMappings.map((entry) => [entry.osmName, entry]));
  const usedSeedIds = new Set<string>();
  const usedIds = new Set<string>();
  const seenElements = new Set<string>();
  const beaches: Beach[] = [];

  for (const element of elements) {
    const tags = element.tags ?? {};
    const name = tags['name']?.trim();
    if (!name) continue;

    const elementKey = `${element.type}/${element.id}`;
    if (seenElements.has(elementKey)) continue;
    seenElements.add(elementKey);

    const center = centerOf(element);
    if (!center) continue;

    const seedMatch = seedByName.get(name);
    let baseId: string;
    let municipality: string;

    if (seedMatch && !usedSeedIds.has(seedMatch.id)) {
      baseId = seedMatch.id;
      municipality = seedMatch.municipality;
      usedSeedIds.add(seedMatch.id);
    } else {
      baseId = `${slugify(name)}-${element.type}-${element.id}`;
      municipality = tags['addr:city']?.trim() ?? '';
    }

    let id = baseId;
    let suffix = 2;
    while (usedIds.has(id)) {
      id = `${baseId}-${suffix++}`;
    }
    usedIds.add(id);

    beaches.push({
      id,
      name,
      municipality,
      island: islandOf(center.lon, center.lat),
      lon: Number(center.lon.toFixed(5)),
      lat: Number(center.lat.toFixed(5)),
      quality: 'sin-datos',
      blueFlag: null,
      services: mapOsmServices(tags),
      description: describeOsmBeach(tags),
      lastSample: null,
      samples: [],
      source: OSM_SOURCE,
      updatedAt,
      dataStatus: 'sampled',
    });
  }

  return beaches;
}
