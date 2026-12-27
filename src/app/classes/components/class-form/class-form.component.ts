import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
} from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ClassInput } from '../../models/class.dto';
import { COUNTRIES, courseOf, courses } from '../../utils/courses';

const text = (value = '') => new FormControl(value, { nonNullable: true });

/** The data of a class, to create it or to change it. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-class-form',
  template: `
    <form class="grid gap-4 sm:grid-cols-2" (submit)="submit($event)">
      <p>
        <label for="className" class="mb-1 block font-semibold"
          >Nom de la classe</label
        >
        <input
          id="className"
          [class]="look"
          [formControl]="form.controls.name"
          autocomplete="off"
          maxlength="80"
          placeholder="per exemple, 1r de batxillerat B"
        />
      </p>
      <p>
        <label for="classSubject" class="mb-1 block font-semibold"
          >Assignatura</label
        >
        <input
          id="classSubject"
          [class]="look"
          [formControl]="form.controls.subject"
          autocomplete="off"
          maxlength="80"
          placeholder="per exemple, Llengua catalana"
        />
      </p>
      <p>
        <label for="classCourse" class="mb-1 block font-semibold">Curs</label>
        <select
          id="classCourse"
          [class]="look"
          [formControl]="form.controls.course"
        >
          <option value="">Sense indicar</option>
          @for (course of courses; track course) {
            <option [value]="course">{{ course }}</option>
          }
        </select>
      </p>
      <p>
        <label for="classCountry" class="mb-1 block font-semibold">País</label>
        <select
          id="classCountry"
          [class]="look"
          [formControl]="form.controls.country"
        >
          <option value="">Sense indicar</option>
          @for (country of countries; track country.code) {
            <option [value]="country.code">{{ country.name }}</option>
          }
        </select>
      </p>
      <div class="sm:col-span-2">
        @if (problem || error) {
          <p class="mb-3 text-red-800" role="alert">{{ problem || error }}</p>
        }
        <button type="submit" [disabled]="busy" class="button-main">
          {{ button }}
        </button>
      </div>
    </form>
  `,
})
export class ClassFormComponent implements OnChanges {
  /** Without it, a new one. */
  @Input() value?: Partial<ClassInput>;
  @Input() button = 'Desar';
  @Input() busy = false;
  @Input() error = '';
  @Output() saved = new EventEmitter<ClassInput>();
  readonly look =
    'w-full rounded-md border border-slate-500 bg-white px-3 py-2';
  readonly countries = COUNTRIES;
  courses = courses();
  problem = '';
  readonly form = new FormGroup({
    name: text(),
    subject: text(),
    course: text(courseOf(new Date())),
    country: text('ES'),
  });
  private shown?: Partial<ClassInput>;

  ngOnChanges(): void {
    // What is being written stays while it is saved.
    if (!this.value || this.value === this.shown) return;
    const writing = this.changed;
    this.shown = this.value;
    const { name = '', subject = '', course = '', country = '' } = this.value;
    this.courses = courses(course);
    // The class can arrive again, and it has not been asked to forget them.
    if (writing && this.changed) return;
    this.form.setValue({ name, subject, course, country });
  }

  /** If a class has something that is not saved. */
  get changed(): boolean {
    if (!this.shown) return false;
    const { name = '', subject = '', course = '', country = '' } = this.shown;
    const now = this.input();
    return (
      now.name !== name ||
      now.subject !== subject ||
      now.course !== course ||
      now.country !== country
    );
  }

  private input(): ClassInput {
    const { name, subject, ...rest } = this.form.getRawValue();
    return { name: name.trim(), subject: subject.trim(), ...rest };
  }

  submit(event: Event): void {
    event.preventDefault();
    const input = this.input();
    this.problem =
      input.name.length < 2
        ? 'Posa-hi un nom de dues lletres com a mínim.'
        : '';
    if (!this.problem) this.saved.emit(input);
  }
}
