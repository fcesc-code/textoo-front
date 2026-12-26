import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ConnectComponent } from './connect.component';

describe('group-sync > components > ConnectComponent', () => {
  const CODE = 'abcdefghij0123456789';
  let router: jasmine.SpyObj<Router>;
  const create = (id: string | null) => {
    router = jasmine.createSpyObj('Router', ['navigateByUrl']);
    TestBed.configureTestingModule({
      imports: [ReactiveFormsModule],
      declarations: [ConnectComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: Router, useValue: router },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => id } } },
        },
      ],
    });
    const fixture = TestBed.createComponent(ConnectComponent);
    fixture.detectChanges();
    return fixture.componentInstance;
  };

  it('should join the game of the link', () => {
    const component = create(CODE);
    component.join();
    expect(router.navigateByUrl).toHaveBeenCalledWith(`/games/play/${CODE}`);
  });

  it('should join with a short code, also in small letters', () => {
    const component = create(null);
    component.accessCode.setValue(' abc234');
    component.join();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/games/play/ABC234');
  });

  it('should not join with a wrong code', () => {
    const component = create(null);
    component.join();
    component.accessCode.setValue('too short');
    component.join();
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });
});
