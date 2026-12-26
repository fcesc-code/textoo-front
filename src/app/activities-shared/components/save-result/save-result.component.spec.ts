import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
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
      imports: [HttpClientTestingModule],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(SaveResultComponent);
    fixture.componentInstance.played = PLAYED;
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('should save the result once', () => {
    const sent = request();
    expect(sent.request.body).toEqual(PLAYED);
    sent.flush({});
    expect(page()).toContain('Resultat desat.');
  });

  it('should let try again when it could not be saved', () => {
    request().error(new ProgressEvent('error'));
    expect(page()).toContain("no s'ha desat");
    fixture.nativeElement.querySelector('button').click();
    request().flush({});
    expect(page()).toContain('Resultat desat.');
    expect(page()).not.toContain("no s'ha desat");
  });
});
