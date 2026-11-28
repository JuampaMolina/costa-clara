import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DatasetResponse } from '../api/beaches-api';
import { BeachesStore } from './beaches-store';

const osmPayload: DatasetResponse = {
  meta: {
    apiVersion: 'v1',
    dataset: 'osm',
    generatedAt: '2026-11-27',
    count: 1,
    status: 'sampled',
    sources: [{ name: 'OpenStreetMap', url: 'https://osm.org', license: 'ODbL 1.0' }],
    byIsland: { mallorca: 1, menorca: 0, ibiza: 0, formentera: 0 },
    quality: { excelente: 0, buena: 0, suficiente: 0, insuficiente: 0, 'sin-datos': 1 },
  },
  beaches: [
    {
      id: 'cala-x',
      name: 'Cala X',
      municipality: '',
      island: 'mallorca',
      lon: 2.9,
      lat: 39.3,
      quality: 'sin-datos',
      blueFlag: null,
      services: [],
      description: '',
      lastSample: null,
      dataStatus: 'sampled',
    },
  ],
};

describe('BeachesStore', () => {
  let store: BeachesStore;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(BeachesStore);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    TestBed.resetTestingModule();
  });

  it('starts with the seed dataset and ready state', () => {
    expect(store.dataset()).toBe('seed');
    expect(store.state()).toBe('ready');
    expect(store.activeBeaches().length).toBeGreaterThan(0);
  });

  it('loads the OSM dataset only when requested', () => {
    store.setDataset('osm');

    expect(store.state()).toBe('loading');
    expect(store.activeBeaches()).toEqual([]);

    http.expectOne('/api/v1/datasets/osm.json').flush(osmPayload);

    expect(store.state()).toBe('ready');
    expect(store.activeBeaches()).toHaveLength(1);
    expect(store.isOsmLoaded()).toBe(true);
  });

  it('reports errors and allows retry', () => {
    store.setDataset('osm');
    http
      .expectOne('/api/v1/datasets/osm.json')
      .flush({ error: 'boom' }, { status: 500, statusText: 'Server Error' });

    expect(store.state()).toBe('error');

    store.retry();
    http.expectOne('/api/v1/datasets/osm.json').flush(osmPayload);

    expect(store.state()).toBe('ready');
    expect(store.activeBeaches()).toHaveLength(1);
  });

  it('marks an old sample as stale', () => {
    store.setDataset('osm');
    http.expectOne('/api/v1/datasets/osm.json').flush({
      ...osmPayload,
      meta: { ...osmPayload.meta, generatedAt: '2020-01-01' },
    });

    expect(store.generatedAt()).toBe('2020-01-01');
    expect(store.isStale()).toBe(true);
  });

  it('keeps the loaded OSM data when switching back and forth', () => {
    store.setDataset('osm');
    http.expectOne('/api/v1/datasets/osm.json').flush(osmPayload);

    store.setDataset('seed');
    expect(store.activeBeaches().length).toBeGreaterThan(1);

    store.setDataset('osm');
    expect(store.activeBeaches()).toHaveLength(1);
    http.expectNone('/api/v1/datasets/osm.json');
  });
});
