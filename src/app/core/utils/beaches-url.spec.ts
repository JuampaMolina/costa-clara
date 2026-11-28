import { describe, expect, it } from 'vitest';
import { BeachesUrlState, buildShareUrl, toQueryParams } from './beaches-url';

const base: BeachesUrlState = {
  query: '',
  island: 'todas',
  quality: 'todas',
  blueFlag: false,
  showFavoritesOnly: false,
  services: [],
  accessibility: 'todas',
  sort: 'nombre',
  selectedId: null,
  compareIds: [],
  dataset: 'seed',
  lang: 'es',
};

describe('toQueryParams', () => {
  it('omite los valores por defecto', () => {
    expect(toQueryParams(base)).toEqual({
      q: null,
      isla: null,
      calidad: null,
      bandera: null,
      favoritas: null,
      servicios: null,
      accesibilidad: null,
      orden: null,
      playa: null,
      comparar: null,
      dataset: null,
      lang: null,
    });
  });

  it('serializa filtros, comparador, dataset e idioma', () => {
    const params = toQueryParams({
      ...base,
      query: '  cala  ',
      island: 'menorca',
      quality: 'excelente',
      blueFlag: true,
      showFavoritesOnly: true,
      services: ['Socorrista', 'Aseos'],
      accessibility: 'adaptada',
      sort: 'calidad',
      selectedId: 'es-trenc',
      compareIds: ['es-trenc', 'cala-macarella'],
      dataset: 'osm',
      lang: 'en',
    });

    expect(params).toMatchObject({
      q: 'cala',
      isla: 'menorca',
      calidad: 'excelente',
      bandera: '1',
      favoritas: '1',
      servicios: 'aseos,socorrista',
      accesibilidad: 'adaptada',
      orden: 'calidad',
      playa: 'es-trenc',
      comparar: 'es-trenc,cala-macarella',
      dataset: 'osm',
      lang: 'en',
    });
  });
});

describe('buildShareUrl', () => {
  it('conserva el pathname y solo añade parámetros no nulos', () => {
    expect(
      buildShareUrl('https://example.test', '/osm', {
        ...base,
        dataset: 'osm',
        selectedId: 'es-trenc',
        lang: 'ca',
      }),
    ).toBe('https://example.test/osm?playa=es-trenc&dataset=osm&lang=ca');
  });

  it('no incluye favoritas ni orden por distancia en el enlace compartido', () => {
    expect(
      buildShareUrl('https://example.test', '/', {
        ...base,
        showFavoritesOnly: true,
        sort: 'distancia',
      }),
    ).toBe('https://example.test/');
  });
});
