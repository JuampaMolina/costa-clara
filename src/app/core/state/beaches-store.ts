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

  private readonly osmBeaches = signal<Beach[] | null>(null);

  readonly activeBeaches = computed(() =>
    this.dataset() === 'osm' ? (this.osmBeaches() ?? []) : BEACHES,
  );

  readonly isOsmLoaded = computed(() => this.osmBeaches() !== null);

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
          this.state.set('ready');
        },
        error: () => {
          this.state.set('error');
        },
      });
  }
}
