import { Type } from '@angular/core';
import { UserEffects } from './user/effects/user.effects';
import { AuthEffects } from './auth/effects/auth.effects';

export const appEffectsArray: Type<unknown>[] = [UserEffects, AuthEffects];
