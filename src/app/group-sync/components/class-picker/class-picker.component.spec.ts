import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { ClassesService } from 'src/app/classes/services/classes.service';
import { ClassPickerComponent } from './class-picker.component';

describe('group-sync > components > ClassPickerComponent', () => {
  const CLASS = { _id: 'c1', name: '3r B', code: 'K7M2QX', members: 1, activities: 0 };
  let service: jasmine.SpyObj<ClassesService>;
  let fixture: ComponentFixture<ClassPickerComponent>;
  let chosen: string[];
  const open = async (classId: string) => {
    fixture = TestBed.createComponent(ClassPickerComponent);
    chosen = [];
    fixture.componentInstance.classIdChange.subscribe((id) => {
      chosen.push(id);
      fixture.componentRef.setInput('classId', id);
    });
    fixture.componentRef.setInput('classId', classId);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const text = () =>
    fixture.nativeElement.textContent.replace(/\s+/g, ' ') as string;
  const select = () =>
    fixture.nativeElement.querySelector('#gameClass') as HTMLSelectElement;

  beforeEach(() => {
    service = jasmine.createSpyObj('ClassesService', ['list']);
    service.list.and.returnValue(of({ teaching: [CLASS], attending: [] }));
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [ClassPickerComponent],
      providers: [{ provide: ClassesService, useValue: service }],
    });
  });

  it('should choose a class, or none', async () => {
    await open('');
    expect(select().value).toBe('');
    expect(text()).toContain('3r B (1 alumne)');
    expect(text()).toContain('comparteix-ne el codi');
    select().value = 'c1';
    select().dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(chosen).toEqual(['c1']);
    expect(text()).toContain('Els alumnes veuran la partida');
  });

  it('should show the class of the game', async () => {
    await open('c1');
    expect(select().value).toBe('c1');
    expect(chosen).toEqual([]);
  });

  it('should forget a class that is not there any more', async () => {
    await open('deleted');
    expect(chosen).toEqual(['']);
    expect(select().value).toBe('');
  });

  it('should explain it to who has no classes', async () => {
    service.list.and.returnValue(of({ teaching: [], attending: [] }));
    await open('');
    expect(select()).toBeNull();
    expect(text()).toContain('Encara no portes cap classe');
  });

  it('should keep the class when the list does not arrive', async () => {
    service.list.and.returnValue(throwError(() => ({ status: 0 })));
    await open('c1');
    expect(chosen).toEqual([]);
    expect(fixture.nativeElement.querySelector('[role=alert]')).not.toBeNull();
  });
});
