import { DatasetId } from '../data/datasets';
import { DEFAULT_LANG, Lang } from '../i18n/translations';
import { IslandId, ServiceId, WaterQuality } from '../models/beach';
import { AccessibilityFilter, BeachSort, compareIdsToParam, servicesToParam } from './beach-filter';

export type IslandFilter = IslandId | 'todas';
export type QualityFilter = WaterQuality | 'todas';

export interface BeachesUrlState {
  query: string;
  island: IslandFilter;
  quality: QualityFilter;
  blueFlag: boolean;
  showFavoritesOnly: boolean;
  services: readonly ServiceId[];
  accessibility: AccessibilityFilter;
  sort: BeachSort;
  selectedId: string | null;
  compareIds: readonly string[];
  dataset: DatasetId;
  lang: Lang;
}

/**
 * Estado que se serializa en la URL. Las favoritas no se incluyen porque son
 * locales; el resto sobrevive a recargas y se puede compartir.
 */
export function toQueryParams(
  state: BeachesUrlState,
  options: { includeLocal?: boolean; includeDistance?: boolean } = {},
): Record<string, string | null> {
  const query = state.query.trim();
  const services = servicesToParam([...state.services]);
  const compare = compareIdsToParam([...state.compareIds]);
  const distanceIsLocal = options.includeDistance === false && state.sort === 'distancia';

  return {
    q: query || null,
    isla: state.island === 'todas' ? null : state.island,
    calidad: state.quality === 'todas' ? null : state.quality,
    bandera: state.blueFlag ? '1' : null,
    favoritas: options.includeLocal === false || !state.showFavoritesOnly ? null : '1',
    servicios: services,
    accesibilidad: state.accessibility === 'todas' ? null : state.accessibility,
    orden: state.sort === 'nombre' || distanceIsLocal ? null : state.sort,
    playa: state.selectedId,
    comparar: compare,
    dataset: state.dataset === 'osm' ? 'osm' : null,
    lang: state.lang === DEFAULT_LANG ? null : state.lang,
  };
}

export function buildShareUrl(origin: string, pathname: string, state: BeachesUrlState): string {
  const url = new URL(origin + pathname);
  for (const [key, value] of Object.entries(
    toQueryParams(state, { includeLocal: false, includeDistance: false }),
  )) {
    if (value !== null) url.searchParams.set(key, value);
  }
  return url.toString();
}
