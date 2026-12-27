import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { MOCK_ACTIVITY_SELECT_TEXT } from 'mockdata/activity.mock';
import { AuthService } from 'src/app/auth/services/auth.service';
import { ActivitySelectTextModule } from '../../activity-select-text.module';
import { EditSelectTextComponent } from './edit-select-text.component';

describe('activity-select-text > EditSelectTextComponent', () => {
  const ID = MOCK_ACTIVITY_SELECT_TEXT._id;
  const TEXT = 'One two three\n\n  Four <five> & six\n';
  const at = (words: string, text = TEXT) => {
    const start = text.indexOf(words);
    return { start, end: start + words.length - 1 };
  };
  const ACTIVITY = {
    ...MOCK_ACTIVITY_SELECT_TEXT,
    text: TEXT,
    positions: [
      { ...at('two'), index: 1 },
      { ...at('three\n\n  Four'), index: 2 },
    ],
  };
  let component: EditSelectTextComponent;
  let fixture: ComponentFixture<EditSelectTextComponent>;
  let http: HttpTestingController;

  const quill = () => (component.textEditor as any).quill;
  const words = () => component.marked.fragments.map((f) => component.words(f));
  const start = async (id: string, activity?: any) => {
    TestBed.inject(ActivatedRoute).snapshot = {
      paramMap: convertToParamMap({ id }),
    } as any;
    fixture = TestBed.createComponent(EditSelectTextComponent);
    component = fixture.componentInstance;
    const loaded = new Promise<void>((done) => {
      const textLoaded = component.textLoaded.bind(component);
      spyOn(component, 'textLoaded').and.callFake((content) => {
        textLoaded(content);
        done();
      });
    });
    fixture.detectChanges();
    if (activity) {
      http.expectOne((request) => request.url.endsWith(`${id}/solutions`)).flush(activity);
      if (component.openingError) return;
      fixture.detectChanges();
    }
    await loaded;
    fixture.detectChanges();
  };
  const select = (piece: string) => {
    const text = component.marked.text;
    quill().setSelection(text.indexOf(piece), piece.length, 'user');
  };
  const mark = (piece: string) => {
    select(piece);
    fixture.nativeElement.querySelector('#markFragment').click();
    fixture.detectChanges();
  };
  /** As the keyboard does: a letter takes the mark of the one before. */
  const write = (place: number, piece: string) =>
    quill().insertText(
      place,
      piece,
      quill().getFormat(Math.max(0, place - 1), 1),
      'user'
    );
  const save = (method = 'PUT') => {
    component.save();
    return http.expectOne((request) => request.method === method);
  };
  const refused = (reason: string) => {
    component.save();
    http.expectNone(({ method }) => method !== 'GET');
    expect(component.saveError).toContain(reason);
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActivitySelectTextModule, HttpClientTestingModule],
      providers: [{ provide: ActivatedRoute, useValue: {} }],
    }).compileComponents();
    spyOn(TestBed.inject(AuthService), 'getUser').and.returnValue({
      userId: MOCK_ACTIVITY_SELECT_TEXT.author,
      accessToken: 'a token',
    });
    http = TestBed.inject(HttpTestingController);
  });

  it('should send the same activity when nothing has changed', async () => {
    await start(ID, ACTIVITY);
    expect(component.changed).toBeFalse();
    const { request } = save();
    expect(request.url).toMatch(`/activities/select-text-activities/${ID}$`);
    expect(request.body.text).toBe(TEXT);
    expect(request.body.positions).toEqual(ACTIVITY.positions);
  });

  it('should move the fragments with the text', async () => {
    await start(ID, ACTIVITY);
    write(0, 'Zero ');
    expect(words()).toEqual(['two', 'three\n\n  Four']);
    const { body } = save().request;
    expect(body.text).toBe('Zero ' + TEXT);
    expect(body.positions[0]).toEqual({ start: 9, end: 11, index: 1 });
  });

  it('should mark what is selected, without its spaces', async () => {
    await start(ID, ACTIVITY);
    mark(' <five> ');
    expect(words()).toEqual(['two', 'three\n\n  Four', '<five>']);
    expect(fixture.nativeElement.textContent).toContain('3. «<five>»');
    quill().history.undo();
    expect(words()).toEqual(['two', 'three\n\n  Four']);
  });

  it('should have each letter in one fragment only', async () => {
    await start(ID, ACTIVITY);
    mark('One tw');
    expect(words()).toEqual(['One tw', 'three\n\n  Four']);
    // Two that touch each other are still two.
    mark('o ');
    expect(component.markError).toContain('almenys dues lletres');
    mark('o three');
    expect(words()).toEqual(['One tw', 'o three']);
  });

  it('should remove a mark and keep the text', async () => {
    await start(ID, ACTIVITY);
    fixture.nativeElement.querySelector('[title="treure la marca"]').click();
    expect(words()).toEqual(['three\n\n  Four']);
    expect(component.marked.text).toBe(TEXT);
    expect(component.changed).toBeTrue();
  });

  it('should know if what is written is part of the fragment', async () => {
    await start(ID, { ...ACTIVITY, positions: [ACTIVITY.positions[0]] });
    write(5, 'xy z');
    expect(words()).toEqual(['txy zwo']);
    write(component.marked.fragments[0].end + 1, 's');
    expect(words()).toEqual(['txy zwos']);
    write(component.marked.fragments[0].end + 1, ' and more');
    expect(words()).toEqual(['txy zwos']);
    expect(component.marked.text).toContain('zwos and more three');
  });

  it('should not mark what is written before a fragment', async () => {
    await start(ID, { ...ACTIVITY, positions: [at('One')] });
    // At the start of a line, the letters take the mark of the next one.
    [...'Zero and '].forEach((letter, place) =>
      quill().insertText(place, letter, { fragment: '1' }, 'user')
    );
    quill().insertText(9, '\n', 'user');
    expect(words()).toEqual(['One']);
    expect(component.marked.text).toBe('Zero and \n' + TEXT);
  });

  it('should bring back with undo a fragment that was deleted', async () => {
    await start(ID, ACTIVITY);
    const { start: from, end } = at('three\n\n  Four');
    quill().deleteText(from, end - from + 1, 'user');
    expect(words()).toEqual(['two']);
    quill().history.undo();
    expect(words()).toEqual(['two', 'three\n\n  Four']);
    expect(component.changed).toBeFalse();
  });

  it('should paste only the text', async () => {
    await start(ID, ACTIVITY);
    const html = '<p><b data-fragment="1">two</b> <i>bold</i></p>';
    const { ops } = quill().clipboard.convert({ html, text: '' });
    expect(ops).toEqual([{ insert: 'two bold' }]);
  });

  it('should not send what could not be played', async () => {
    await start(ID, ACTIVITY);
    const { start: from } = at('two');
    quill().deleteText(from, 2, 'user');
    refused('el fragment «o» ha de tenir almenys dues lletres');
    component.marked.fragments
      .slice()
      .reverse()
      .forEach((fragment) => component.removeMark(fragment));
    refused('cal marcar almenys un fragment');
    quill().setText('', 'user');
    refused('cal escriure el text base');
  });

  it('should create an activity', async () => {
    spyOn(TestBed.inject(AuthService), 'getToken').and.returnValue('a token');
    const navigate = spyOn(
      TestBed.inject(Router),
      'navigateByUrl'
    ).and.resolveTo(true);
    await start('new');
    component.commonEditor!.title.setValue('A title for it');
    component.commonEditor!.task.setValue('Select the right words');
    write(0, 'One two');
    mark('two');
    const request = save('POST');
    expect(request.request.url).toMatch('/activities/select-text-activities$');
    expect(request.request.body.text).toBe('One two');
    expect(request.request.body.positions).toEqual([
      { start: 4, end: 6, index: 1 },
    ]);
    request.flush({ activity: { _id: ID } });
    expect(navigate).toHaveBeenCalledWith(`/activity/select_text/edit/${ID}`, {
      replaceUrl: true,
    });
  });

  it('should not open an activity of another type', async () => {
    await start(ID, { ...ACTIVITY, type: 'best_option' });
    expect(component.openingError).toContain('no es pot editar');
  });
});
