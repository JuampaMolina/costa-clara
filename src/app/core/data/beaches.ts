import { Beach } from '../models/beach';
import { DataStatus } from './datasets';
import { GENERATED_BEACHES } from './beaches.generated';
import { BEACHES as SEED_BEACHES } from './beaches.seed';

/**
 * Dataset curado en tiempo de build. El front ya NO importa este módulo: el
 * seed se sirve por `/api/v1/datasets/seed.json`. Lo usan el generador de API,
 * el sitemap y los tests.
 */
export const DATA_STATUS: DataStatus = GENERATED_BEACHES ? 'real' : 'demo';

export const BEACHES: Beach[] = GENERATED_BEACHES ?? SEED_BEACHES;
