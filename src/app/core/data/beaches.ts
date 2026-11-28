import { Beach } from '../models/beach';
import { GENERATED_BEACHES } from './beaches.generated';
import { BEACHES as SEED_BEACHES } from './beaches.seed';

export type DataStatus = 'demo' | 'real' | 'sampled';

export const DATA_STATUS: DataStatus = GENERATED_BEACHES ? 'real' : 'demo';

/**
 * Dataset curado que se pinta al arrancar. El muestreo OSM (456 playas) ya no
 * se importa aquí: se carga bajo demanda desde la API (`/api/v1/datasets/osm.json`)
 * para no inflar el bundle inicial.
 */
export const BEACHES: Beach[] = GENERATED_BEACHES ?? SEED_BEACHES;

export type DatasetId = 'seed' | 'osm';
