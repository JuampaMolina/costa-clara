import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, shareReplay, throwError } from 'rxjs';
import { DatasetId } from '../data/datasets';
import { Beach, DataSource, IslandId, WaterQuality } from '../models/beach';

export const API_VERSION = 'v1';
export const DATASET_API_PATH = `/api/${API_VERSION}/datasets`;

export type ApiDatasetStatus = 'demo' | 'real' | 'sampled';

export interface DatasetMeta {
  apiVersion: typeof API_VERSION;
  dataset: DatasetId;
  generatedAt: string;
  count: number;
  status: ApiDatasetStatus;
  sources: DataSource[];
  byIsland: Record<IslandId, number>;
  quality: Record<WaterQuality, number>;
}

export interface DatasetResponse {
  meta: DatasetMeta;
  beaches: Beach[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isBeach(value: unknown): value is Beach {
  if (!isRecord(value)) return false;

  return (
    typeof value['id'] === 'string' &&
    typeof value['name'] === 'string' &&
    typeof value['municipality'] === 'string' &&
    typeof value['island'] === 'string' &&
    Number.isFinite(value['lon']) &&
    Number.isFinite(value['lat']) &&
    typeof value['quality'] === 'string' &&
    (typeof value['blueFlag'] === 'boolean' || value['blueFlag'] === null) &&
    Array.isArray(value['services']) &&
    typeof value['description'] === 'string' &&
    (typeof value['lastSample'] === 'string' || value['lastSample'] === null)
  );
}

/**
 * Valida el contrato en runtime. La API es estática, pero un JSON corrupto o
 * una versión distinta no deben romper la app con un error críptico.
 */
export function parseDatasetResponse(raw: unknown, dataset: DatasetId): DatasetResponse {
  if (!isRecord(raw)) {
    throw new Error(`API ${dataset}: respuesta vacía o inválida`);
  }

  const meta = raw['meta'];
  const beaches = raw['beaches'];

  if (!isRecord(meta) || meta['apiVersion'] !== API_VERSION || meta['dataset'] !== dataset) {
    throw new Error(`API ${dataset}: metadatos incompatibles o versión distinta`);
  }

  if (!Array.isArray(beaches) || typeof meta['count'] !== 'number') {
    throw new Error(`API ${dataset}: falta el listado de playas`);
  }

  if (
    typeof meta['generatedAt'] !== 'string' ||
    !Array.isArray(meta['sources']) ||
    !['demo', 'real', 'sampled'].includes(String(meta['status']))
  ) {
    throw new Error(`API ${dataset}: metadatos incompletos`);
  }

  if (meta['count'] !== beaches.length) {
    throw new Error(
      `API ${dataset}: count=${meta['count']} no coincide con ${beaches.length} playas`,
    );
  }

  for (const beach of beaches) {
    if (!isBeach(beach)) {
      throw new Error(`API ${dataset}: playa con formato inválido`);
    }
  }

  return {
    meta: meta as unknown as DatasetMeta,
    beaches: beaches as Beach[],
  };
}

@Injectable({ providedIn: 'root' })
export class BeachesApi {
  private readonly http = inject(HttpClient);
  private readonly cache = new Map<DatasetId, Observable<DatasetResponse>>();

  /**
   * Descarga y valida un dataset. El resultado se comparte y se cachea en
   * memoria durante la sesión; si falla, se elimina para permitir reintentos.
   */
  getDataset(dataset: DatasetId): Observable<DatasetResponse> {
    const cached = this.cache.get(dataset);
    if (cached) return cached;

    const request = this.http.get<unknown>(`${DATASET_API_PATH}/${dataset}.json`).pipe(
      map((raw) => parseDatasetResponse(raw, dataset)),
      catchError((error: unknown) => {
        this.cache.delete(dataset);
        return throwError(() => error);
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );

    this.cache.set(dataset, request);
    return request;
  }
}
