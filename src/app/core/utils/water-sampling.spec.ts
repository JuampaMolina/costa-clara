import { describe, expect, it } from 'vitest';
import {
  latestSample,
  joinSampling,
  namesMatch,
  normalizeName,
  samplingForBeach,
  SamplingSample,
  SamplingZone,
} from './water-sampling';

const BASE = { lon: 2.9, lat: 39.5 };

/** Desplaza una latitud ~metros hacia el norte (1° ≈ 111,32 km). */
function north(meters: number): number {
  return BASE.lat + meters / 111_320;
}

function sample(overrides: Partial<SamplingSample> = {}): SamplingSample {
  return {
    date: '2026-09-15',
    eColi: 20,
    enterococci: 10,
    unit: 'NMP/100 mL',
    status: 'apta',
    ...overrides,
  };
}

function zone(overrides: Partial<SamplingZone> = {}): SamplingZone {
  return {
    id: '1025',
    name: 'PLAYA ARENAL D EN CASTELL',
    season: '04/05/2026 - 02/10/2026',
    samplingPoints: [{ name: 'PM1', lon: BASE.lon, lat: BASE.lat, samples: [sample()] }],
    ...overrides,
  };
}

describe('water sampling', () => {
  it('normaliza acentos y signos', () => {
    expect(normalizeName("Platja d'es Trenc")).toBe('platja d es trenc');
  });

  it('empareja nombres por tokens significativos', () => {
    expect(namesMatch('Platja de Muro', 'PLAYA DE MURO')).toBe(true);
    expect(namesMatch("Cala d'Hort", 'PLAYA CALA D HORT')).toBe(true);
    expect(namesMatch('Cala Blanca', 'PLAYA DE PALMA')).toBe(false);
    expect(namesMatch('Playa', 'PLAYA DE MURO')).toBe(false);
  });

  it('elige la muestra más reciente', () => {
    const latest = latestSample([
      sample({ date: '2025-06-01' }),
      sample({ date: '2026-09-15' }),
      sample({ date: '2026-05-01' }),
    ]);

    expect(latest?.date).toBe('2026-09-15');
  });

  it('devuelve null sin muestras', () => {
    expect(latestSample([])).toBeNull();
  });

  it('asigna el punto más cercano dentro del radio', () => {
    const result = samplingForBeach(
      { name: 'Playa sin coincidencia', lon: BASE.lon, lat: north(300) },
      [zone()],
    );

    expect(result).toMatchObject({
      zoneId: '1025',
      pointName: 'PM1',
      status: 'apta',
      matchedBy: 'distance',
    });
    expect(result?.distanceM).toBeGreaterThan(250);
    expect(result?.distanceM).toBeLessThan(350);
    expect(result?.samples.map((sample) => sample.date)).toEqual(['2026-09-15']);
  });

  it('devuelve como máximo las 6 analíticas más recientes', () => {
    const samples = Array.from({ length: 9 }, (_, index) =>
      sample({ date: `2026-0${index + 1}-01` }),
    );
    const result = samplingForBeach({ name: 'Cualquiera', lon: BASE.lon, lat: BASE.lat }, [
      zone({
        samplingPoints: [{ name: 'PM1', lon: BASE.lon, lat: BASE.lat, samples }],
      }),
    ]);

    expect(result?.samples).toHaveLength(6);
    expect(result?.samples[0].date).toBe('2026-09-01');
    expect(result?.date).toBe('2026-09-01');
  });

  it('acepta hasta 1 km si el nombre coincide', () => {
    const result = samplingForBeach({ name: 'Platja de Muro', lon: BASE.lon, lat: north(800) }, [
      zone({ name: 'PLAYA DE MURO' }),
    ]);

    expect(result?.matchedBy).toBe('distance+name');
    expect(result?.distanceM).toBeGreaterThan(750);
  });

  it('descarta puntos lejanos aunque el nombre coincida', () => {
    const result = samplingForBeach({ name: 'Platja de Muro', lon: BASE.lon, lat: north(1500) }, [
      zone({ name: 'PLAYA DE MURO' }),
    ]);

    expect(result).toBeNull();
  });

  it('descarta puntos a más de 500 m sin coincidencia de nombre', () => {
    const result = samplingForBeach({ name: 'Otra playa', lon: BASE.lon, lat: north(800) }, [
      zone({ name: 'PLAYA DE MURO' }),
    ]);

    expect(result).toBeNull();
  });

  it('usa la muestra más reciente del punto más cercano', () => {
    const result = samplingForBeach({ name: 'Playa', lon: BASE.lon, lat: BASE.lat }, [
      zone({
        samplingPoints: [
          {
            name: 'PM1',
            lon: BASE.lon,
            lat: BASE.lat,
            samples: [
              sample({ date: '2026-08-01', status: 'no-apta' }),
              sample({ date: '2026-09-20', status: 'aviso' }),
            ],
          },
          {
            name: 'PM2',
            lon: BASE.lon + 0.01,
            lat: BASE.lat,
            samples: [sample({ date: '2026-09-25', status: 'apta' })],
          },
        ],
      }),
    ]);

    expect(result).toMatchObject({ pointName: 'PM1', date: '2026-09-20', status: 'aviso' });
  });

  it('conserva todas las playas en el join, con o sin datos', () => {
    const beaches = [
      { id: 'a', name: 'Playa A', lon: BASE.lon, lat: BASE.lat },
      { id: 'b', name: 'Playa B', lon: BASE.lon + 1, lat: BASE.lat + 1 },
    ];

    const result = joinSampling(beaches, [zone()]);

    expect(result).toHaveLength(2);
    expect(result[0].sampling).not.toBeNull();
    expect(result[1].sampling).toBeNull();
  });
});
