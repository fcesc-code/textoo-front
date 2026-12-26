import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { isGameCode } from '../utils/game-code';

export function GameIdValidator(): ValidatorFn {
  return ({ value }: AbstractControl): ValidationErrors | null =>
    !value || isGameCode(String(value)) ? null : { 'wrong-id': true };
}
