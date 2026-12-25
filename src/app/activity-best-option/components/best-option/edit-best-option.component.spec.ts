import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { firstValueFrom, of } from 'rxjs';
import { MOCK_ACTIVITY_BEST_OPTION } from 'mockdata/activity.mock';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { ActivityBestOptionModule } from '../../activity-best-option.module';
import { EditBestOptionComponent } from './edit-best-option.component';

describe('activity-best-option > EditBestOptionComponent', () => {
  const ID = MOCK_ACTIVITY_BEST_OPTION._id;
  const ACTIVITY = {
    ...MOCK_ACTIVITY_BEST_OPTION,
    text: '<p>One two</p><p>three</p>',
    questions: [
      {
        id: '1',
        position: 6,
        options: [
          { text: 'a', correct: true, index: 1 },
          { text: 'b', correct: false, index: 2 },
        ],
      },
      {
        id: '2',
        position: 17,
        options: [{ text: 'c', correct: true, index: 1 }],
      },
    ],
  };
  let component: EditBestOptionComponent;
  let fixture: ComponentFixture<EditBestOptionComponent>;
  let http: HttpTestingController;

  const open = async (activity: any) => {
    http.expectOne((request) => request.url.endsWith(ID)).flush(activity);
    if (component.openingError) return;
    const loaded = new Promise<void>((done) => {
      const textLoaded = component.textLoaded.bind(component);
      spyOn(component, 'textLoaded').and.callFake((marked) => {
        textLoaded(marked);
        done();
      });
    });
    fixture.detectChanges();
    await loaded;
    fixture.detectChanges();
  };
  const quill = () => (component.textEditor as any).quill;
  const page = () => fixture.nativeElement.textContent;
  const save = () => {
    component.save();
    return http.expectOne((request) => request.method === 'PUT');
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActivityBestOptionModule, HttpClientTestingModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: ID }) } },
        },
      ],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(EditBestOptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should send the same activity when nothing has changed', async () => {
    await open(ACTIVITY);
    expect(component.changed).toBeFalse();
    const { request } = save();
    const { title, task, language, scores, font, keywords } = ACTIVITY;
    const { text, questions } = ACTIVITY;
    expect(request.url).toMatch(`/activities/best-option-activities/${ID}$`);
    expect(request.body).toEqual({
      title,
      task,
      language,
      scores,
      font,
      keywords,
      text,
      questions,
    });
  });

  it('should move the questions with the text, and tell what is saved', async () => {
    await open(ACTIVITY);
    quill().insertText(0, 'Zero ', 'user');
    fixture.detectChanges();
    expect(page()).toContain('Hi ha canvis sense desar');

    const request = save();
    expect(request.request.body.text).toBe('<p>Zero One two</p><p>three</p>');
    const positions = request.request.body.questions.map(
      ({ position }: any) => position
    );
    expect(positions).toEqual([11, 22]);
    request.flush({});
    fixture.detectChanges();
    expect(page()).toContain('Canvis desats');
    expect(component.changed).toBeFalse();
  });

  it('should send what is written in the forms', async () => {
    await open(ACTIVITY);
    component.commonEditor!.language.setValue('en');
    component.fontEditor!.fontForm.patchValue({ author: 'Anna', year: '1999' });
    const input = fixture.nativeElement.querySelector('#optionForm-text');
    input.value = 'changed';
    input.dispatchEvent(new Event('input'));
    const { body } = save().request;
    expect(body.language).toBe('en');
    expect(body.font.year).toBe(1999);
    expect(body.questions[0].options[0].text).toBe('changed');
  });

  it('should remove a question and its mark', async () => {
    await open(ACTIVITY);
    fixture.nativeElement.querySelector('[title="eliminar qüestió"]').click();
    const { body } = save().request;
    expect(body.text).toBe(ACTIVITY.text);
    expect(body.questions.map(({ id }: any) => id)).toEqual(['2']);
  });

  it('should not send what could not be played', async () => {
    await open(ACTIVITY);
    const refused = (reason: string) => {
      component.save();
      http.expectNone((request) => request.method === 'PUT');
      expect(component.saveError).toContain(reason);
    };
    quill().deleteText(3, 1, 'user');
    refused('la qüestió 1 ja no és al text');
    fixture.detectChanges();
    expect(page()).toContain('Aquesta qüestió ja no és al text');
    quill().history.undo();

    const question = component.questions[0];
    const change = (options: any[]) =>
      component.questionResponse({
        question: { ...question, options },
        deleted: false,
      });
    change([{ text: '', correct: true, index: 1 }]);
    refused('té una opció sense text');
    change([{ text: 'a', correct: false, index: 1 }]);
    refused('no té cap opció certa');
    change(question.options);

    component.commonEditor!.title.setValue('');
    refused('les dades principals');
  });

  it('should keep the changes when they can not be saved', async () => {
    await open(ACTIVITY);
    quill().insertText(0, 'Zero ', 'user');
    save().flush(null, { status: 403, statusText: 'Forbidden' });
    expect(component.saveError).toContain('No tens permís');
    expect(component.changed).toBeTrue();
    expect(component.saving).toBeFalse();
  });

  it('should ask before leaving only when there are changes', async () => {
    await open(ACTIVITY);
    const ask = spyOn(TestBed.inject(ConfirmService), 'ask').and.returnValue(
      of(false)
    );
    expect(await firstValueFrom(component.canLeave())).toBeTrue();
    expect(ask).not.toHaveBeenCalled();
    quill().insertText(0, 'Zero ', 'user');
    expect(await firstValueFrom(component.canLeave())).toBeFalse();
    quill().history.undo();
    expect(await firstValueFrom(component.canLeave())).toBeTrue();
  });

  it('should not open an activity of another type', async () => {
    await open({ ...ACTIVITY, type: 'select_text' });
    expect(component.openingError).toContain('no es pot editar');
  });
});
