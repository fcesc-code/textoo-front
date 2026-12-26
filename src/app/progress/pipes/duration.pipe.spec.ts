import { DurationPipe } from './duration.pipe';

describe('progress > pipes > DurationPipe', () => {
  it('should say the time with the units that suit it', () => {
    const pipe = new DurationPipe();
    const CASES: [number, string][] = [
      [0, '0 s'],
      [59, '59 s'],
      [90, '2 min'],
      [3599, '1 h'],
      [3900, '1 h 5 min'],
    ];
    for (const [seconds, text] of CASES) {
      expect(pipe.transform(seconds)).toBe(text);
    }
  });
});
