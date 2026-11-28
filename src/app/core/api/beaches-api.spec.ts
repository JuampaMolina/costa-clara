import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { BeachesApi, DatasetResponse, parseDatasetResponse } from './beaches-api';

const payload: DatasetResponse = {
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
      municipality: 'Baleares',
      island: 'mallorca',
      lon: 2.9,
      lat: 39.3,
      quality: 'sin-datos',
      blueFlag: false,
      services: [],
      description: 'Muestra OSM',
      lastSample: '',
      dataStatus: 'sampled',
    },
  ],
};

describe('BeachesApi', () => {
  let api: BeachesApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(BeachesApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    TestBed.resetTestingModule();
  });

  it('fetches a dataset by HTTP and validates the contract', () => {
    let result: DatasetResponse | undefined;
    api.getDataset('osm').subscribe((response) => (result = response));

    const request = http.expectOne('/api/v1/datasets/osm.json');
    expect(request.request.method).toBe('GET');
    request.flush(payload);

    expect(result?.meta.count).toBe(1);
    expect(result?.beaches[0].id).toBe('cala-x');
  });

  it('shares and caches the request per dataset', () => {
    api.getDataset('osm').subscribe();
    api.getDataset('osm').subscribe();

    http.expectOne('/api/v1/datasets/osm.json').flush(payload);
    http.expectNone('/api/v1/datasets/osm.json');
  });

  it('rejects a response with a mismatched count', () => {
    let error: unknown;
    api.getDataset('osm').subscribe({ error: (value) => (error = value) });

    http
      .expectOne('/api/v1/datasets/osm.json')
      .flush({ ...payload, meta: { ...payload.meta, count: 2 } });

    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toContain('count=2');
  });

  it('rejects a beach with an invalid shape', () => {
    expect(() =>
      parseDatasetResponse(
        { ...payload, beaches: [{ ...payload.beaches[0], lon: 'no-es-un-numero' }] },
        'osm',
      ),
    ).toThrow(/formato inválido/);
  });
});
