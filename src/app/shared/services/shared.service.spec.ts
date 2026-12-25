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

  it(`${TEST} 2 > method managementToast should be called with a valid request`, () => {
    const mockData = {
      element: 'Funny message!',
      validRequest: true,
    };
    const spy = spyOn(service, 'managementToast').and.callThrough();
    service.managementToast(mockData.element, mockData.validRequest);
    expect(spy).toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith(mockData.element, mockData.validRequest);
  });

  it(`${TEST} 3 > method managementToast should be called with certain arguments and an error`, () => {
    const mockData = {
      element: 'Error message!',
      validRequest: false,
      error: mockError,
    };
    const spy = spyOn(service, 'managementToast').and.callThrough();
    service.managementToast(
      mockData.element,
      mockData.validRequest,
      mockData.error
    );
    expect(spy).toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith(
      mockData.element,
      mockData.validRequest,
      mockData.error
    );
  });

  it(`${TEST} 4 > should tell the person what has happened`, () => {
    const says = (status: number, message = '') =>
      service.errorMessage({ status, message });

    expect(says(401)).toContain('El correu o la clau');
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

  it(`${TEST} 6 > method wait should be called with a number`, () => {
    const mockMs: number = 10;
    const spy = spyOn(service, 'wait').and.callThrough();
    service.wait(mockMs);
    expect(spy).toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith(mockMs);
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

  it(`${TEST} 8 > should not hide a new message when the time of the old one ends`, async () => {
    const place = document.createElement('p');
    place.id = 'testFeedback';
    document.body.append(place);
    const ends: (() => void)[] = [];
    spyOn(service, 'wait').and.callFake(
      () => new Promise<void>((done) => ends.push(done))
    );

    const first = service.managementToast('testFeedback', false, mockError);
    const second = service.managementToast('testFeedback', true);
    ends[0]();
    await first;
    expect(place.className).toContain('show');
    expect(place.textContent).toBe('Fet.');
    ends[1]();
    await second;
    expect(place.className).not.toContain('show');
    place.remove();
  });
});
