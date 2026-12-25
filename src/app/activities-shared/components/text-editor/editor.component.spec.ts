import { NgZone } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuillModule } from 'ngx-quill';
import { firstValueFrom } from 'rxjs';
import { EditorComponent } from './editor.component';
import { MARK_CLASS, MarkedText } from './question-marks';

describe('activities-shared > components > EditorComponent', () => {
  let component: EditorComponent;
  let fixture: ComponentFixture<EditorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuillModule.forRoot()],
      declarations: [EditorComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the marks in two editors that open at the same time', async () => {
    // As in a page that has just been loaded.
    const { default: Quill } = (await import('quill')) as any;
    delete Quill.imports['formats/question'];
    delete Quill.DEFAULTS.registry.classes[MARK_CLASS];
    delete Quill.DEFAULTS.registry.types.question;

    const marks = [{ id: '1', position: 4 }];
    const editors = [1, 2].map(() => TestBed.createComponent(EditorComponent));
    const loaded = editors.map(({ componentInstance }) => {
      componentInstance.text = '<p>One</p>';
      componentInstance.marks = marks;
      return firstValueFrom(componentInstance.loaded);
    });
    editors.forEach((editor) => editor.detectChanges());
    for (const response of await Promise.all(loaded)) {
      expect(response).toEqual({ text: '<p>One</p>', marks });
    }
  });

  describe('with a text', () => {
    const text = '<p>Bon <strong>dia</strong></p><p> a tothom</p>';
    const marks = [
      { id: '1', position: 7 },
      { id: '2', position: 34 },
    ];
    let editor: EditorComponent;
    let quill: any;
    let last: MarkedText;

    beforeEach(async () => {
      const host = TestBed.createComponent(EditorComponent);
      editor = host.componentInstance;
      editor.text = text;
      editor.marks = marks;
      const created = editor.created.bind(editor);
      spyOn(editor, 'created').and.callFake((event: any) => {
        quill = event;
        created(event);
      });
      const loaded = firstValueFrom(editor.loaded);
      host.detectChanges();
      last = await loaded;
      editor.editorResponse.subscribe((response) => (last = response));
    });

    it('should load it without changing it', () => {
      expect(last).toEqual({ text, marks });
    });

    it('should move the marks with the text', () => {
      quill.insertText(0, 'Molt ', 'user');
      expect(last.text).toBe(text.replace('Bon', 'Molt Bon'));
      expect(last.marks.map(({ position }) => position)).toEqual([12, 39]);
    });

    it('should tell the changes inside the zone, to refresh the page', () => {
      const zones: boolean[] = [];
      editor.editorResponse.subscribe(() =>
        zones.push(NgZone.isInAngularZone())
      );
      quill.insertText(0, 'Molt ', 'user');
      expect(zones).toEqual([true]);
    });

    it('should lose the mark that is deleted, and undo it', () => {
      quill.deleteText(4, 1, 'user');
      expect(last.marks.map(({ id }) => id)).toEqual(['2']);
      expect(last.text).toBe(text);
      quill.history.undo();
      expect(last).toEqual({ text, marks });
      // The text at the start can not be undone.
      quill.history.undo();
      expect(last).toEqual({ text, marks });
    });

    it('should not repeat a mark or bring back the one of no question', () => {
      quill.insertEmbed(0, 'question', '2', 'user');
      expect(last.marks.map(({ id }) => id)).toEqual(['2', '1']);
      quill.insertEmbed(0, 'question', '9', 'user');
      expect(last.marks.map(({ id }) => id)).toEqual(['2', '1']);
      editor.removeMark('1');
      expect(last.marks.map(({ id }) => id)).toEqual(['2']);
      expect(last.text).toBe(text);
    });
  });
});
