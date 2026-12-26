import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthService } from 'src/app/auth/services/auth.service';
import { SaveResultComponent } from './save-result.component';

describe('activities-shared > components > SaveResultComponent', () => {
  let fixture: ComponentFixture<SaveResultComponent>;
  let http: HttpTestingController;
  const PLAYED = { activityId: '1', seconds: 9, game: false, choices: [] };
  const request = () =>
    http.expectOne(
      ({ method, url }) => method === 'POST' && url.endsWith('/results')
    );
  const page = () => {
    fixture.detectChanges();
    return fixture.nativeElement.textContent;
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SaveResultComponent],
      imports: [HttpClientTestingModule, RouterTestingModule],
    });
    http = TestBed.inject(HttpTestingController);
  });
  const open = (token: string) => {
    spyOn(TestBed.inject(AuthService), 'getToken').and.returnValue(token);
    fixture = TestBed.createComponent(SaveResultComponent);
    fixture.componentInstance.played = PLAYED;
    fixture.detectChanges();
  };

  afterEach(() => http.verify());

  it('should save the result once', () => {
    open('token');
    const sent = request();
    expect(sent.request.body).toEqual(PLAYED);
    sent.flush({});
    expect(page()).toContain('Resultat desat.');
  });

  it('should let try again when it could not be saved', () => {
    open('token');
    request().error(new ProgressEvent('error'));
    expect(page()).toContain("no s'ha desat");
    fixture.nativeElement.querySelector('button').click();
    request().flush({});
    expect(page()).toContain('Resultat desat.');
    expect(page()).not.toContain("no s'ha desat");
  });

  it('should invite the visitors to log in, without saving', () => {
    open('');
    expect(page()).toContain('Aquest resultat no es desa');
    expect(fixture.nativeElement.querySelector('a').href).toContain(
      '/login?returnUrl='
    );
  });
});
