import { FormControl } from '@angular/forms';
import { newPassword } from './new-password.validator';

describe('user > validators > newPassword', () => {
  const weak = (value: string | null) => !!newPassword(new FormControl(value));

  it('should accept only those that have it all', () => {
    expect(weak('Aa12!' + 'a'.repeat(5))).toBeFalse();
    expect(weak('Çà1 2·' + 'a'.repeat(5))).toBeFalse();
    for (const [what, value] of [
      ['nothing', null],
      ['short', 'Aa12!aaaa'],
      ['no upper case', 'aa12!aaaaa'],
      ['no lower case', 'AA12!AAAAA'],
      ['one digit', 'Aa1!aaaaaa'],
      ['a space is not a symbol', 'Aa12 aaaaa'],
    ]) {
      expect(weak(value)).withContext(what!).toBeTrue();
    }
  });
});
