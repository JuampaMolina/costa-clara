import { computed, inject, Injectable, signal } from '@angular/core';
import { take } from 'rxjs';
import { BeachesApi, DatasetMeta } from '../api/beaches-api';
import { DataStatus, DatasetId } from '../data/datasets';
import { Beach } from '../models/beach';

export type DatasetState = 'ready' | 'loading' | 'error';

/**
 * Estado del dataset activo. Todos los datasets (seed y OSM) se piden por HTTP;
 * el front no importa datos estáticos.
 */
@Injectable({ providedIn: 'root' })
export class BeachesStore {
  private readonly api = inject(BeachesApi);

  readonly dataset = signal<DatasetId>('seed');
  readonly state = signal<DatasetState>('ready');
  readonly status = signal<DataStatus>('demo');
  readonly generatedAt = signal<string | null>(null);

  private readonly beaches = signal<Partial<Record<DatasetId, Beach[]>>>({});
  private readonly metas = signal<Partial<Record<DatasetId, DatasetMeta>>>({});

  readonly activeBeaches = computed(() => this.beaches()[this.dataset()] ?? []);
  readonly isOsmLoaded = computed(() => this.beaches()['osm'] !== undefined);

  /** Un muestreo de más de 30 días puede estar desactualizado. */
  readonly isStale = computed(() => {
    const value = this.generatedAt();
    if (!value) return false;
    const generated = new Date(value).getTime();
    return Number.isFinite(generated) && Date.now() - generated > 30 * 24 * 60 * 60 * 1000;
  });

  setDataset(next: DatasetId): void {
    this.dataset.set(next);
    this.load(next);
  }

  retry(): void {
    this.load(this.dataset());
  }

  private load(dataset: DatasetId): void {
    const cached = this.metas()[dataset];
    if (cached) {
      this.applyMeta(cached);
      this.state.set('ready');
      return;
    }

    if (this.state() === 'loading' && this.dataset() === dataset) return;

    this.state.set('loading');
    this.api
      .getDataset(dataset)
      .pipe(take(1))
      .subscribe({
        next: (response) => {
          this.beaches.update((current) => ({ ...current, [dataset]: response.beaches }));
          this.metas.update((current) => ({ ...current, [dataset]: response.meta }));
          if (this.dataset() === dataset) {
            this.applyMeta(response.meta);
            this.state.set('ready');
          }
        },
        error: () => {
          if (this.dataset() === dataset) {
            this.state.set('error');
          }
        },
      });
  }

  private applyMeta(meta: DatasetMeta): void {
    this.status.set(meta.status);
    this.generatedAt.set(meta.generatedAt);
  }
}
