import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DatasetResponse } from '../api/beaches-api';
import { BeachesStore } from './beaches-store';

const beach = (id: string, status: 'demo' | 'sampled'): DatasetResponse['beaches'][number] => ({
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
  dataStatus: status,
});

const payload = (
  dataset: 'seed' | 'osm',
  status: 'demo' | 'sampled',
  beaches: DatasetResponse['beaches'],
): DatasetResponse => ({
  meta: {
    apiVersion: 'v1',
    dataset,
    generatedAt: dataset === 'osm' ? '2026-11-27' : '2026-11-26',
    count: beaches.length,
    status,
    sources: [],
    byIsland: { mallorca: beaches.length, menorca: 0, ibiza: 0, formentera: 0 },
    quality: {
      excelente: 0,
      buena: 0,
      suficiente: 0,
      insuficiente: 0,
      'sin-datos': beaches.length,
    },
  },
  beaches,
});

const seedPayload = payload('seed', 'demo', [beach('a', 'demo'), beach('b', 'demo')]);
const osmPayload = payload('osm', 'sampled', [beach('x', 'sampled')]);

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

  it('starts empty and loads the seed from the API', () => {
    expect(store.dataset()).toBe('seed');
    expect(store.state()).toBe('ready');
    expect(store.activeBeaches()).toEqual([]);

    store.setDataset('seed');
    expect(store.state()).toBe('loading');

    http.expectOne('/api/v1/datasets/seed.json').flush(seedPayload);

    expect(store.state()).toBe('ready');
    expect(store.activeBeaches()).toHaveLength(2);
    expect(store.status()).toBe('demo');
  });

  it('loads the OSM dataset only when requested', () => {
    store.setDataset('osm');

    expect(store.state()).toBe('loading');
    expect(store.activeBeaches()).toEqual([]);

    http.expectOne('/api/v1/datasets/osm.json').flush(osmPayload);

    expect(store.state()).toBe('ready');
    expect(store.activeBeaches()).toHaveLength(1);
    expect(store.isOsmLoaded()).toBe(true);
    expect(store.status()).toBe('sampled');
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

  it('keeps loaded data when switching back and forth', () => {
    store.setDataset('osm');
    http.expectOne('/api/v1/datasets/osm.json').flush(osmPayload);

    store.setDataset('seed');
    http.expectOne('/api/v1/datasets/seed.json').flush(seedPayload);
    expect(store.activeBeaches()).toHaveLength(2);

    store.setDataset('osm');
    expect(store.activeBeaches()).toHaveLength(1);
    http.expectNone('/api/v1/datasets/osm.json');
  });
});
