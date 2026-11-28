import { describe, expect, it } from 'vitest';
import {
  buildOsmDataset,
  describeOsmBeach,
  islandOf,
  mapOsmServices,
  OsmElement,
  SeedOsmMapping,
} from './osm-dataset';

const mallorcaNode: OsmElement = {
  type: 'node',
  id: 1,
  lon: 2.9,
  lat: 39.3,
  tags: {
    name: 'Cala Prova',
    natural: 'beach',
    surface: 'pebbles;sand',
    nudism: 'yes',
    supervised: 'yes',
  },
};

const menorcaWay: OsmElement = {
  type: 'way',
  id: 2,
  center: { lon: 3.9, lat: 39.9 },
  tags: {
    name: 'Platja Prova',
    natural: 'beach',
    wheelchair: 'limited',
  },
};

const mappings: SeedOsmMapping[] = [
  { id: 'platja-prova', osmName: 'Platja Prova', municipality: 'Es Mercadal' },
];

describe('islandOf', () => {
  it('clasifica las cuatro islas por coordenadas', () => {
    expect(islandOf(2.9, 39.3)).toBe('mallorca');
    expect(islandOf(3.9, 39.9)).toBe('menorca');
    expect(islandOf(1.45, 38.95)).toBe('ibiza');
    expect(islandOf(1.45, 38.7)).toBe('formentera');
  });
});

describe('describeOsmBeach', () => {
  it('traduce superficies y añade avisos en español', () => {
    expect(describeOsmBeach(mallorcaNode.tags!)).toBe(
      'Superficie de guijarros y arena. Zona nudista. Con vigilancia.',
    );
  });

  it('no mezcla términos ingleses desconocidos', () => {
    expect(describeOsmBeach({ surface: 'unknown-surface' })).toBe('');
  });
});

describe('mapOsmServices', () => {
  it('mapea socorrista y accesibilidad', () => {
    expect(mapOsmServices({ lifeguard: 'yes' })).toEqual(['Socorrista']);
    expect(mapOsmServices({ wheelchair: 'limited' })).toEqual(['Acceso adaptado']);
    expect(mapOsmServices({})).toEqual([]);
  });
});

describe('buildOsmDataset', () => {
  it('genera playas con desconocidos en null y municipio vacío si no consta', () => {
    const beaches = buildOsmDataset([mallorcaNode, menorcaWay], mappings);

    expect(beaches).toHaveLength(2);

    expect(beaches[0]).toMatchObject({
      id: 'cala-prova-node-1',
      municipality: '',
      island: 'mallorca',
      quality: 'sin-datos',
      blueFlag: null,
      lastSample: null,
      dataStatus: 'sampled',
      services: ['Socorrista'],
    });
    expect(beaches[0].description).not.toMatch(/pebbles|sand/);

    expect(beaches[1]).toMatchObject({
      id: 'platja-prova',
      municipality: 'Es Mercadal',
      island: 'menorca',
      services: ['Acceso adaptado'],
    });
  });

  it('deduplica elementos y produce ids únicos', () => {
    const duplicate: OsmElement = { ...mallorcaNode };
    const sameName: OsmElement = {
      ...mallorcaNode,
      id: 3,
      lon: 2.91,
      lat: 39.31,
    };

    const beaches = buildOsmDataset([mallorcaNode, duplicate, sameName], []);

    expect(beaches).toHaveLength(2);
    expect(new Set(beaches.map((beach) => beach.id)).size).toBe(2);
  });

  it('ignora elementos sin nombre o sin coordenadas', () => {
    const noName: OsmElement = { type: 'node', id: 4, lon: 2.9, lat: 39.3, tags: {} };
    const noCenter: OsmElement = {
      type: 'way',
      id: 5,
      tags: { name: 'Sin centro' },
    };

    expect(buildOsmDataset([noName, noCenter], [])).toEqual([]);
  });
});
