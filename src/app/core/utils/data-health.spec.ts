import { describe, expect, it } from 'vitest';
import { Beach } from '../models/beach';
import { checkDataHealth, healthErrors } from './data-health';

const beach = (overrides: Partial<Beach> = {}): Beach => ({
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
  ...overrides,
});

describe('checkDataHealth', () => {
  it('cuenta placeholders, desconocidos, duplicados y rangos', () => {
    const report = checkDataHealth([
      beach(),
      beach({ id: 'cala-x', name: 'Cala X', municipality: 'Baleares', blueFlag: false }),
      beach({ id: 'cala-y', name: 'Cala Y', lon: 99 }),
    ]);

    expect(report.total).toBe(3);
    expect(report.uniqueIds).toBe(2);
    expect(report.duplicateIds).toEqual(['cala-x']);
    expect(report.duplicateNames).toEqual([{ name: 'Cala X', count: 2 }]);
    expect(report.balearesMunicipality).toBe(1);
    expect(report.blueFlagFalse).toBe(1);
    expect(report.blueFlagUnknown).toBe(2);
    expect(report.outOfRange).toBe(1);
  });

  it('detecta descripciones en inglés y municipios vacíos', () => {
    const report = checkDataHealth([
      beach({ description: 'Superficie de pebbles y sand' }),
      beach({ id: 'cala-y', description: 'Superficie de arena.' }),
    ]);

    expect(report.englishDescriptions).toBe(1);
    expect(report.emptyMunicipality).toBe(2);
  });
});

describe('healthErrors', () => {
  it('solo exige las reglas OSM cuando el dataset es osm', () => {
    const report = checkDataHealth([
      beach({ municipality: 'Baleares', blueFlag: false, description: 'sand' }),
    ]);

    expect(healthErrors(report, 'seed')).toEqual([]);
    expect(healthErrors(report, 'osm')).toEqual([
      '1 municipios con placeholder "Baleares"',
      '1 descripciones con términos ingleses',
      '1 playas OSM con blueFlag=false (debe ser null)',
    ]);
  });

  it('falla siempre con ids duplicados o coordenadas fuera de rango', () => {
    const report = checkDataHealth([beach(), beach({ lon: 0 })]);

    expect(healthErrors(report, 'seed')).toEqual([
      'ids duplicados: cala-x',
      '1 coordenadas fuera de Baleares',
    ]);
  });
});
