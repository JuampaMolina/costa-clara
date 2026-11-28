import { computed, inject, Injectable, signal } from '@angular/core';
import { TranslationService } from '../i18n/translation.service';
import { Beach } from '../models/beach';
import { MAX_COMPARE_BEACHES } from '../utils/beach-filter';
import { BeachesStore } from './beaches-store';

const COMPARE_WARNING_MS = 3500;

export interface RemoveCompareResult {
  closed: boolean;
  remaining: number;
  beach: Beach | undefined;
}

/**
 * Selección de playa y comparador. La página mantiene solo el scroll/foco;
 * el estado y los anuncios viven aquí.
 */
@Injectable({ providedIn: 'root' })
export class BeachesSelectionStore {
  private readonly beaches = inject(BeachesStore);
  private readonly i18n = inject(TranslationService);

  readonly selectedId = signal<string | null>(null);
  readonly compareIds = signal<string[]>([]);
  readonly compareOpen = signal(false);
  readonly compareWarning = signal<string | null>(null);
  readonly compareAnnouncement = signal('');

  private compareWarningTimer?: ReturnType<typeof setTimeout>;

  readonly selectedBeach = computed(() => {
    const id = this.selectedId();
    return id ? (this.beaches.activeBeaches().find((beach) => beach.id === id) ?? null) : null;
  });

  readonly comparedBeaches = computed(() =>
    this.compareIds()
      .map((id) => this.beaches.activeBeaches().find((beach) => beach.id === id))
      .filter((beach): beach is Beach => beach !== undefined),
  );

  readonly isCompareFull = computed(() => this.compareIds().length >= MAX_COMPARE_BEACHES);

  setSelectedId(id: string | null): void {
    this.selectedId.set(id);
  }

  setCompareIds(ids: readonly string[]): void {
    this.compareIds.set([...ids].slice(0, MAX_COMPARE_BEACHES));
  }

  setCompareOpen(open: boolean): void {
    this.compareOpen.set(open);
  }

  resetSelection(): void {
    this.selectedId.set(null);
    this.compareIds.set([]);
    this.compareOpen.set(false);
    this.clearWarning();
    this.compareAnnouncement.set('');
  }

  isCompared(id: string): boolean {
    return this.compareIds().includes(id);
  }

  toggleCompare(beach: Beach): void {
    if (this.isCompared(beach.id)) {
      this.removeFromCompare(beach.id);
      return;
    }

    if (this.compareIds().length >= MAX_COMPARE_BEACHES) {
      const message = this.i18n.t('compare.maxWarning');
      this.compareWarning.set(message);
      this.compareAnnouncement.set(message);
      clearTimeout(this.compareWarningTimer);
      this.compareWarningTimer = setTimeout(
        () => this.compareWarning.set(null),
        COMPARE_WARNING_MS,
      );
      return;
    }

    this.clearWarning();
    this.compareIds.update((ids) => [...ids, beach.id]);
    this.compareAnnouncement.set(
      this.i18n.t('compare.addedAnnouncement', {
        name: beach.name,
        count: this.compareIds().length,
        max: MAX_COMPARE_BEACHES,
      }),
    );
  }

  removeFromCompare(id: string): RemoveCompareResult {
    const beach = this.beaches.activeBeaches().find((item) => item.id === id);
    const next = this.compareIds().filter((item) => item !== id);
    const wasOpen = this.compareOpen();

    this.clearWarning();
    this.compareIds.set(next);

    if (wasOpen && next.length < 2) {
      this.compareOpen.set(false);
      this.compareAnnouncement.set(
        next.length === 1
          ? this.i18n.t('compare.oneLeftAnnouncement')
          : this.i18n.t('compare.clearedAnnouncement'),
      );
      return { closed: true, remaining: next.length, beach };
    }

    if (beach) {
      this.compareAnnouncement.set(
        this.i18n.t('compare.removedAnnouncement', { name: beach.name }),
      );
    }

    return { closed: false, remaining: next.length, beach };
  }

  clearCompare(): void {
    this.compareIds.set([]);
    this.compareOpen.set(false);
    this.clearWarning();
    this.compareAnnouncement.set(this.i18n.t('compare.clearedAnnouncement'));
  }

  openCompare(): void {
    if (this.comparedBeaches().length >= 2) {
      this.compareOpen.set(true);
    }
  }

  closeCompare(): void {
    this.compareOpen.set(false);
  }

  clearWarning(): void {
    this.compareWarning.set(null);
    clearTimeout(this.compareWarningTimer);
  }
}
