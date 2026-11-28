import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { TranslationService } from '../i18n/translation.service';
import { Beach } from '../models/beach';
import { BeachesSelectionStore } from './beaches-selection';
import { BeachesStore } from './beaches-store';

const beach = (id: string): Beach => ({
  id,
  name: `Playa ${id}`,
  municipality: '',
  island: 'mallorca',
  lon: 2.9,
  lat: 39.3,
  quality: 'sin-datos',
  blueFlag: null,
  services: [],
  description: '',
  lastSample: null,
});

describe('BeachesSelectionStore', () => {
  let store: BeachesSelectionStore;

  beforeEach(() => {
    const beaches = signal([beach('a'), beach('b'), beach('c'), beach('d')]);
    TestBed.configureTestingModule({
      providers: [
        BeachesSelectionStore,
        { provide: BeachesStore, useValue: { activeBeaches: beaches } },
        { provide: TranslationService, useValue: { t: (key: string) => key } },
      ],
    });
    store = TestBed.inject(BeachesSelectionStore);
  });

  it('selecciona una playa por id', () => {
    store.setSelectedId('b');

    expect(store.selectedBeach()?.id).toBe('b');
    store.setSelectedId(null);
    expect(store.selectedBeach()).toBeNull();
  });

  it('limita el comparador a 3 y avisa en la cuarta', () => {
    store.toggleCompare(beach('a'));
    store.toggleCompare(beach('b'));
    store.toggleCompare(beach('c'));
    store.toggleCompare(beach('d'));

    expect(store.compareIds()).toEqual(['a', 'b', 'c']);
    expect(store.compareWarning()).toBe('compare.maxWarning');
    expect(store.isCompareFull()).toBe(true);
  });

  it('cierra el comparador si al quitar quedan menos de dos', () => {
    store.setCompareIds(['a', 'b']);
    store.setCompareOpen(true);

    const result = store.removeFromCompare('b');

    expect(result.closed).toBe(true);
    expect(result.remaining).toBe(1);
    expect(store.compareOpen()).toBe(false);
    expect(store.compareIds()).toEqual(['a']);
  });

  it('resetea selección, comparador y avisos', () => {
    store.setSelectedId('a');
    store.setCompareIds(['a', 'b']);
    store.setCompareOpen(true);
    store.resetSelection();

    expect(store.selectedId()).toBeNull();
    expect(store.compareIds()).toEqual([]);
    expect(store.compareOpen()).toBe(false);
    expect(store.compareAnnouncement()).toBe('');
  });
});
