import { plain } from './plain';

describe('shared > utils > plain', () => {
  it('should forget the accents and the capital letters', () => {
    expect(plain('Els Pronoms Fèbles, ça!')).toBe('els pronoms febles, ca!');
  });
});
