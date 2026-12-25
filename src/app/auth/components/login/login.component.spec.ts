import { HttpClientModule } from '@angular/common/http';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { AuthService } from 'src/app/auth/services/auth.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { LoginComponent } from './login.component';

describe('Auth module > Components > Login', () => {
  const TITLE = 'test';
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  const mockAuthStore = jasmine.createSpyObj('AuthStore', ['dispatch'], {
    ath$: of([]),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LoginComponent],
      imports: [HttpClientModule, RouterTestingModule, ReactiveFormsModule],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    TestBed.overrideProvider(Store, { useValue: mockAuthStore });
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it(`${TITLE} 1 > should be created`, () => {
    expect(component).toBeTruthy();
  });

  it(`${TITLE} 2 > should display a button to log in`, () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const buttons = compiled.querySelectorAll('button');
    expect(buttons[1].innerText.trim()).toContain('Connectar-me');
  });

  it(`${TITLE} 3 > should accept the longest password of the register form`, () => {
    component.password.setValue('a'.repeat(24));
    expect(component.password.valid).toBeTrue();
  });

  it(`${TITLE} 4 > should go back to the page that needed a session`, async () => {
    const router = TestBed.inject(Router);
    const navigate = spyOn(router, 'navigateByUrl').and.resolveTo(true);
    spyOn(TestBed.inject(SharedService), 'managementToast').and.resolveTo();
    mockAuthStore.select = () =>
      of({ auth: { userId: 'u', accessToken: 't' }, loaded: true, error: null });
    component.returnUrl = '/games/play/1';

    component.login();
    await new Promise((done) => setTimeout(done, 400));

    expect(navigate).toHaveBeenCalledOnceWith('/games/play/1');
    TestBed.inject(AuthService).removeUser();
  });
});
