import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { firstValueFrom, of } from 'rxjs';
import { MOCK_ACTIVITY_BEST_OPTION } from 'mockdata/activity.mock';
import { AuthService } from 'src/app/auth/services/auth.service';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { ActivityBestOptionModule } from '../../activity-best-option.module';
import { askBeforeLeaving } from 'src/app/activities-shared/components/edit-activity/activity-editor';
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
    http.expectOne((request) => request.url.endsWith(`${ID}/solutions`)).flush(activity);
    if (component.openingError) return;
    await loadText();
  };
  const loadText = async () => {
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
    spyOn(TestBed.inject(AuthService), 'getUser').and.returnValue({
      userId: MOCK_ACTIVITY_BEST_OPTION.author,
      accessToken: 'a token',
    });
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
      level: '',
      variety: '',
      scores,
      font,
      keywords,
      visibility: 'public',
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

  it('should choose who can see it', async () => {
    await open({ ...ACTIVITY, visibility: 'classes' });
    const boxes = Array.from<HTMLInputElement>(
      fixture.nativeElement.querySelectorAll('#visibility input')
    );
    expect(boxes.map(({ checked }) => checked)).toEqual([false, true]);
    boxes[0].click();
    expect(component.changed).toBeTrue();
    expect(save().request.body.visibility).toBe('public');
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

  it('should add a question where the cursor is', async () => {
    await open(ACTIVITY);
    quill().setSelection(5, 0, 'user');
    fixture.nativeElement.querySelector('#addQuestion').click();
    fixture.detectChanges();
    expect(page()).toContain('Qüestió 3 afegida');
    component.save();
    expect(component.saveError).toContain('la qüestió 3 té una opció sense');

    const question = component.questions[2];
    const options = [
      { text: 'yes', correct: true, index: 1 },
      { text: 'no', correct: false, index: 2 },
    ];
    component.questionResponse({
      question: { ...question, options },
      deleted: false,
    });
    const { body } = save().request;
    expect(body.text).toBe(ACTIVITY.text);
    expect(body.questions.map(({ id }: any) => id)).toEqual(['1', '3', '2']);
    // One mark and three letters: the place is after "One ".
    expect(body.questions[1]).toEqual({ id: '3', position: 7, options });
  });

  it('should put a lost question in the text again', async () => {
    await open(ACTIVITY);
    quill().deleteText(3, 1, 'user');
    fixture.detectChanges();
    quill().setSelection(0, 0, 'user');
    fixture.nativeElement
      .querySelector('app-edit-question-best-option app-button')
      .click();
    fixture.detectChanges();
    expect(page()).not.toContain('Aquesta qüestió ja no és al text');
    const { questions } = save().request.body;
    expect(questions[0].position).toBe(3);
    expect(questions[0].options).toEqual(ACTIVITY.questions[0].options);
  });

  it('should not use again the number of a deleted question', async () => {
    await open(ACTIVITY);
    component.addQuestion();
    component.questionResponse({
      question: component.questions[2],
      deleted: true,
    });
    component.addQuestion();
    expect(component.questions.map(({ id }) => id)).toEqual(['1', '2', '4']);
  });

  describe('with a new activity', () => {
    let navigate: jasmine.Spy;

    const openNew = (token: string) => {
      spyOn(TestBed.inject(AuthService), 'getToken').and.returnValue(token);
      TestBed.inject(ActivatedRoute).snapshot = {
        paramMap: convertToParamMap({ id: 'new' }),
      } as any;
      fixture = TestBed.createComponent(EditBestOptionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    };

    beforeEach(() => {
      navigate = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(
        true
      );
    });

    it('should ask to log in before writing anything', () => {
      const login = spyOn(TestBed.inject(Router), 'navigate');
      openNew('');
      expect(login.calls.mostRecent().args[0]).toEqual(['/login']);
      expect(component.activity).toBeUndefined();
    });

    it('should create it once, and then change it', async () => {
      openNew('a token');
      await loadText();
      expect(page()).toContain('Nova activitat');
      expect(component.changed).toBeFalse();

      const refused = (reason: string) => {
        component.save();
        expect(component.saveError).toContain(reason);
      };
      refused('les dades principals');
      component.commonEditor!.title.setValue('A title for it');
      component.commonEditor!.task.setValue('Choose the right option');
      refused('cal escriure el text base');
      quill().insertText(0, 'One two', 'user');
      refused('cal almenys una qüestió');
      quill().setSelection(4, 0, 'user');
      component.addQuestion();
      const options = [{ text: 'a', correct: true, index: 1 }];
      component.questionResponse({
        question: { ...component.questions[0], options },
        deleted: false,
      });

      component.save();
      component.save();
      const request = http.expectOne(({ method }) => method === 'POST');
      expect(request.request.url).toMatch('/activities/best-option-activities$');
      expect(request.request.body).toEqual({
        title: 'A title for it',
        task: 'Choose the right option',
        language: 'ca',
        level: '',
        variety: '',
        scores: { scorePerQuestion: 1, timeToComplete: 0 },
        font: {
          display: false,
          author: '',
          year: null,
          work: '',
          reference: '',
        },
        keywords: [],
        visibility: 'public',
        text: '<p>One two</p>',
        questions: [{ id: '1', position: 7, options }],
      });
      // Something written while it is being created.
      quill().insertText(0, 'Zero ', 'user');
      request.flush({ activity: { _id: ID } });
      const address = `/activity/best_option/edit/${ID}`;
      expect(navigate).toHaveBeenCalledWith(address, { replaceUrl: true });
      expect(component.changed).toBeTrue();

      // Its own address is not leaving, any other is.
      const ask = spyOn(TestBed.inject(ConfirmService), 'ask').and.returnValue(
        of(false)
      );
      const leave = (url: string) =>
        askBeforeLeaving(component, {} as any, {} as any, { url } as any);
      expect(await firstValueFrom(leave(address) as any)).toBeTrue();
      expect(ask).not.toHaveBeenCalled();
      expect(await firstValueFrom(leave('/home') as any)).toBeFalse();

      expect(save().request.url).toMatch(`/best-option-activities/${ID}$`);
    });

    it('should keep what is written while the text editor loads', async () => {
      openNew('a token');
      component.commonEditor!.title.setValue('A title for it');
      await loadText();
      expect(component.changed).toBeTrue();
    });
  });

  it('should not open the activity of somebody else', async () => {
    await open({ ...ACTIVITY, author: 'somebody else' });
    fixture.detectChanges();
    expect(page()).toContain('no és teva');
    expect(page()).toContain('Jugar-la');
    expect(component.activity).toBeUndefined();
  });

  it('should not open an activity of another type', async () => {
    await open({ ...ACTIVITY, type: 'select_text' });
    expect(component.openingError).toContain('no es pot editar');
  });
});
