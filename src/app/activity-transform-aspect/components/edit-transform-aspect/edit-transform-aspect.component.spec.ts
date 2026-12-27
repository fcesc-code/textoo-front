import { AuthService } from 'src/app/auth/services/auth.service';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MOCK_ACTIVITY_TRANSFORM_ASPECT } from 'mockdata/activity.mock';
import { ActivityTransformAspectModule } from '../../activity-transform-aspect.module';
import { EditTransformAspectComponent } from './edit-transform-aspect.component';

describe('EditTransformAspectComponent', () => {
  const ID = MOCK_ACTIVITY_TRANSFORM_ASPECT._id;
  let fixture: ComponentFixture<EditTransformAspectComponent>;
  let component: EditTransformAspectComponent;
  let http: HttpTestingController;
  let page: HTMLElement;
  const write = (id: string, value: string) => {
    const field = page.querySelector<HTMLTextAreaElement>(`#${id}`)!;
    field.value = value;
    field.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const problem = () => {
    component.save();
    return component.saveError;
  };

  beforeEach(() => {
    const paramMap = convertToParamMap({ id: ID });
    TestBed.configureTestingModule({
      imports: [
        ActivityTransformAspectModule,
        HttpClientTestingModule,
        NoopAnimationsModule,
        RouterTestingModule,
      ],
      providers: [
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap } } },
      ],
    });
    fixture = TestBed.createComponent(EditTransformAspectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    spyOn(TestBed.inject(AuthService), 'getUser').and.returnValue({
      userId: MOCK_ACTIVITY_TRANSFORM_ASPECT.author,
      accessToken: 'a token',
    });
    http = TestBed.inject(HttpTestingController);
    http
      .expectOne(({ url }) => url.endsWith(`${ID}/solutions`))
      .flush({
        ...MOCK_ACTIVITY_TRANSFORM_ASPECT,
        scores: { scorePerQuestion: 5, timeToComplete: 0 },
      });
    fixture.detectChanges();
    page = fixture.nativeElement;
  });

  it('should send the text with the place of each sentence', () => {
    expect(component.changed).toBeFalse();
    write('sentenceText-0', ' Un\ngat. ');
    write('sentenceSolutions-0', 'Una gata.\n\nUna gata.\n La gata. ');
    component.remove(component.rows[1].key);
    expect(component.changed).toBeTrue();
    component.save();
    const { request } = http.expectOne(({ method }) => method === 'PUT');
    expect(request.url).toMatch(`transform-aspect-activities/${ID}$`);
    expect(request.body).toEqual(
      jasmine.objectContaining({
        text: '1. Un gat.',
        questions: [
          {
            start: 3,
            end: 9,
            providedText: 'Un gat.',
            validSolutions: ['Una gata.', 'La gata.'],
          },
        ],
      })
    );
  });

  it('should not send what could not be played', () => {
    write('sentenceSolutions-1', ' \n ');
    expect(problem()).toContain('la frase 2 no té cap resposta');
    write('sentenceSolutions-1', 'bé\n...');
    expect(problem()).toContain('no té cap paraula');
    component.add();
    expect(problem()).toContain('no té cap paraula');
    write('sentenceSolutions-1', 'bé');
    expect(problem()).toContain('falta el text de la frase 3');
    component.rows = [];
    expect(problem()).toContain('almenys una frase');
    http.expectNone(({ method }) => method === 'PUT');
  });
});
