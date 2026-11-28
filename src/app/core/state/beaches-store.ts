import { computed, inject, Injectable, signal } from '@angular/core';
import { take } from 'rxjs';
import { BeachesApi } from '../api/beaches-api';
import { BEACHES, DatasetId } from '../data/beaches';
import { Beach } from '../models/beach';

export type DatasetState = 'ready' | 'loading' | 'error';

/**
 * Estado del dataset activo. La página solo consume señales; la carga,
 * caché y errores viven aquí.
 */
@Injectable({ providedIn: 'root' })
export class BeachesStore {
  private readonly api = inject(BeachesApi);

  readonly dataset = signal<DatasetId>('seed');
  readonly state = signal<DatasetState>('ready');
  readonly generatedAt = signal<string | null>(null);

  private readonly osmBeaches = signal<Beach[] | null>(null);

  readonly activeBeaches = computed(() =>
    this.dataset() === 'osm' ? (this.osmBeaches() ?? []) : BEACHES,
  );

  readonly isOsmLoaded = computed(() => this.osmBeaches() !== null);

  /** Un muestreo de más de 30 días puede estar desactualizado. */
  readonly isStale = computed(() => {
    const value = this.generatedAt();
    if (!value) return false;
    const generated = new Date(value).getTime();
    return Number.isFinite(generated) && Date.now() - generated > 30 * 24 * 60 * 60 * 1000;
  });

  setDataset(next: DatasetId): void {
    if (next === this.dataset()) return;

    this.dataset.set(next);
    if (next === 'osm') {
      this.loadOsm();
    } else {
      this.state.set('ready');
    }
  }

  retry(): void {
    this.loadOsm();
  }

  private loadOsm(): void {
    if (this.osmBeaches()) {
      this.state.set('ready');
      return;
    }

    if (this.state() === 'loading') return;

    this.state.set('loading');
    this.api
      .getDataset('osm')
      .pipe(take(1))
      .subscribe({
        next: (response) => {
          this.osmBeaches.set(response.beaches);
          this.generatedAt.set(response.meta.generatedAt);
          this.state.set('ready');
        },
        error: () => {
          this.state.set('error');
        },
      });
  }
}
