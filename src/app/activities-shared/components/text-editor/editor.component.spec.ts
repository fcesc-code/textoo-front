import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuillModule } from 'ngx-quill';
import { EditorComponent } from './editor.component';

describe('FooterComponent', () => {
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

  it('should load the initial text and emit the changes', async () => {
    const host = TestBed.createComponent(EditorComponent);
    host.componentInstance.text = '<p>Bon <strong>dia</strong></p>';
    const response = new Promise<string>((resolve) =>
      host.componentInstance.editorResponse.subscribe(resolve)
    );
    host.detectChanges();
    expect(await response).toContain('<p>Bon <strong>dia</strong></p>');
  });
});
