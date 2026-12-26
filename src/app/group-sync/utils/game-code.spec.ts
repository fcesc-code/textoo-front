import { isGameCode, newGameCode, toGameCode } from './game-code';

describe('group-sync > utils > game-code', () => {
  it('should make short codes, all different and valid', () => {
    const codes = Array.from({ length: 200 }, newGameCode);
    expect(codes.every((code) => /^[A-HJKMNP-Z2-9]{6}$/.test(code))).toBeTrue();
    expect(codes.every(isGameCode)).toBeTrue();
    expect(new Set(codes).size).toBeGreaterThan(195);
  });

  it('should accept a short code in small letters and with spaces', () => {
    expect(toGameCode(' abc234 ')).toBe('ABC234');
    expect(isGameCode(' abc234 ')).toBeTrue();
  });

  it('should keep the long ids of the first games as they are', () => {
    expect(toGameCode('abcdefghij0123456789')).toBe('abcdefghij0123456789');
    expect(isGameCode('abcdefghij0123456789')).toBeTrue();
  });

  it('should not accept anything else', () => {
    for (const text of ['', 'ABC23', 'ABC2345', 'ABC10O', 'AB/234']) {
      expect(isGameCode(text)).withContext(text).toBeFalse();
    }
  });
});
