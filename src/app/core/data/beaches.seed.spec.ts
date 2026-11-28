import { describe, expect, it } from 'vitest';
import { getBeachSamples } from '../utils/beach-history';
import { BEACHES } from './beaches.seed';

describe('seed de demostración', () => {
  it('todas las playas tienen una serie con al menos dos muestras', () => {
    for (const beach of BEACHES) {
      expect(getBeachSamples(beach).length).toBeGreaterThan(1);
    }
  });

  it('todas las playas están marcadas explícitamente como demo', () => {
    for (const beach of BEACHES) {
      expect(beach.dataStatus).toBe('demo');
    }
  });

  it('la última muestra coincide con lastSample', () => {
    for (const beach of BEACHES) {
      expect(getBeachSamples(beach).at(-1)?.date).toBe(beach.lastSample);
    }
  });
});
