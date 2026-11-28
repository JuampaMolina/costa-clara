import { Beach, IslandId } from '../models/beach';

export interface DataHealthReport {
  total: number;
  uniqueIds: number;
  duplicateIds: string[];
  duplicateNames: Array<{ name: string; count: number }>;
  emptyMunicipality: number;
  balearesMunicipality: number;
  blueFlagUnknown: number;
  blueFlagFalse: number;
  lastSampleMissing: number;
  emptyDescription: number;
  englishDescriptions: number;
  outOfRange: number;
  byIsland: Record<IslandId, number>;
  services: Record<string, number>;
}

const ENGLISH_SURFACE =
  /\b(sand|pebbles|gravel|rock|rocks|stone|stones|concrete|mud|grass|ground)\b/i;

export function checkDataHealth(beaches: readonly Beach[]): DataHealthReport {
  const ids = new Map<string, number>();
  const names = new Map<string, number>();
  const byIsland: Record<IslandId, number> = {
    mallorca: 0,
    menorca: 0,
    ibiza: 0,
    formentera: 0,
  };
  const services: Record<string, number> = {};

  let emptyMunicipality = 0;
  let balearesMunicipality = 0;
  let blueFlagUnknown = 0;
  let blueFlagFalse = 0;
  let lastSampleMissing = 0;
  let emptyDescription = 0;
  let englishDescriptions = 0;
  let outOfRange = 0;

  for (const beach of beaches) {
    ids.set(beach.id, (ids.get(beach.id) ?? 0) + 1);
    names.set(beach.name, (names.get(beach.name) ?? 0) + 1);
    byIsland[beach.island] += 1;

    if (!beach.municipality.trim()) emptyMunicipality += 1;
    if (beach.municipality.trim().toLowerCase() === 'baleares') balearesMunicipality += 1;
    if (beach.blueFlag === null) blueFlagUnknown += 1;
    if (beach.blueFlag === false) blueFlagFalse += 1;
    if (!beach.lastSample) lastSampleMissing += 1;
    if (!beach.description.trim()) emptyDescription += 1;
    if (ENGLISH_SURFACE.test(beach.description)) englishDescriptions += 1;
    if (beach.lon < 1 || beach.lon > 4.5 || beach.lat < 38.4 || beach.lat > 40.3) {
      outOfRange += 1;
    }

    for (const service of beach.services) {
      services[service] = (services[service] ?? 0) + 1;
    }
  }

  return {
    total: beaches.length,
    uniqueIds: ids.size,
    duplicateIds: [...ids.entries()].filter(([, count]) => count > 1).map(([id]) => id),
    duplicateNames: [...names.entries()]
      .filter(([, count]) => count > 1)
      .map(([name, count]) => ({ name, count })),
    emptyMunicipality,
    balearesMunicipality,
    blueFlagUnknown,
    blueFlagFalse,
    lastSampleMissing,
    emptyDescription,
    englishDescriptions,
    outOfRange,
    byIsland,
    services,
  };
}

/**
 * Errores que deben romper CI. El dataset OSM no puede tener placeholders,
 * ids repetidos, coordenadas fuera de Baleares ni descripciones en inglés.
 */
export function healthErrors(report: DataHealthReport, dataset: 'seed' | 'osm'): string[] {
  const errors: string[] = [];

  if (report.duplicateIds.length > 0) {
    errors.push(`ids duplicados: ${report.duplicateIds.join(', ')}`);
  }
  if (report.outOfRange > 0) {
    errors.push(`${report.outOfRange} coordenadas fuera de Baleares`);
  }

  if (dataset === 'osm') {
    if (report.balearesMunicipality > 0) {
      errors.push(`${report.balearesMunicipality} municipios con placeholder "Baleares"`);
    }
    if (report.englishDescriptions > 0) {
      errors.push(`${report.englishDescriptions} descripciones con términos ingleses`);
    }
    if (report.blueFlagFalse > 0) {
      errors.push(`${report.blueFlagFalse} playas OSM con blueFlag=false (debe ser null)`);
    }
  }

  return errors;
}
