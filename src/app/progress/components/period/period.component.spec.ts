import { daysFrom } from './period.component';

describe('progress > components > period', () => {
  it('should read the period of an address', () => {
    expect(daysFrom('30')).toBe(30);
    expect(daysFrom(null)).toBe(90);
    expect(daysFrom('7000')).toBe(90);
  });
});
