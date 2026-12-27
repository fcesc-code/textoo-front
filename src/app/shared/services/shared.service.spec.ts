import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Failure, SharedService } from './shared.service';

describe('shared > services > sharedService', () => {
  const TEST = 'test';
  let service: SharedService;
  const mockError: Failure = { status: 401, message: 'Unauthorized' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SharedService],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    });
    service = TestBed.inject(SharedService);
  });

  it(`${TEST} 1 > should be created`, () => {
    expect(service).toBeTruthy();
  });

  it(`${TEST} 4 > should tell the person what has happened`, () => {
    const says = (status: number, message = '') =>
      service.errorMessage({ status, message });

    expect(says(401)).toContain('El correu o la contrasenya');
    expect(says(0)).toContain('connexió');
    expect(says(429)).toContain('massa intents');
    expect(says(400, 'User email already exists')).toContain('aquest correu');
    expect(says(400, 'This alias already exists')).toContain('Aquest àlies');
    expect(says(500, 'Internal server error')).toContain('ha fallat');
    expect(service.errorMessage(undefined)).toContain('ha fallat');
  });

  it(`${TEST} 5 > method errorLog should be called with an error`, () => {
    const spy = spyOn(service, 'errorLog').and.callThrough();
    service.errorLog(mockError);
    expect(spy).toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith(mockError);
  });

  it(`${TEST} 7 > should keep the reason that the server gives`, async () => {
    const answer = new HttpErrorResponse({
      status: 400,
      error: { statusCode: 400, message: 'User email already exists' },
    });
    await expectAsync(
      firstValueFrom(service.handleError(answer))
    ).toBeRejectedWith({ status: 400, message: 'User email already exists' });
  });

});
