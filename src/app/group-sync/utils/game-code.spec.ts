import { isGameCode, toGameCode } from './game-code';

describe('group-sync > utils > game-code', () => {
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
