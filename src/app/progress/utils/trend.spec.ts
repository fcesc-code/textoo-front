import { trendText } from './trend';

describe('progress > utils > trendText', () => {
  it('should compare the last month with the one before', () => {
    expect(trendText({ recent: 80, previous: 60 })).toContain('20 punts més');
    expect(trendText({ recent: 60, previous: 61 })).toContain('1 punt menys');
    expect(trendText({ recent: 60, previous: 60.2 })).toContain('Igual');
  });

  it('should say nothing when one of them is missing', () => {
    expect(trendText({ recent: 80, previous: null })).toBe('');
    expect(trendText({ recent: null, previous: 80 })).toBe('');
  });
});
