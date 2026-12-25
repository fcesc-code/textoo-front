import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Font } from '../../models/Activity.dto';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-edit-font',
  templateUrl: './edit-font.component.html',
  styleUrls: ['./edit-font.component.sass'],
})
export class EditFontComponent implements OnInit {
  emptyFont: Font = {
    author: '',
    work: '',
    reference: '',
    year: 2000,
    display: false,
  };

  disabled: boolean;

  fontForm: FormGroup;
  author: FormControl;
  work: FormControl;
  reference: FormControl;
  year: FormControl;
  display: FormControl;

  constructor(private formBuilder: FormBuilder) {
    this.author = new FormControl('', [
      Validators.minLength(3),
      Validators.maxLength(80),
    ]);
    this.work = new FormControl('', [
      Validators.minLength(3),
      Validators.maxLength(150),
    ]);
    this.reference = new FormControl('', [
      Validators.minLength(5),
      Validators.maxLength(150),
    ]);
    this.year = new FormControl(2000, [Validators.pattern(/^\d*$/)]);
    this.display = new FormControl(false);

    this.fontForm = this.formBuilder.group({
      author: this.author,
      work: this.work,
      reference: this.reference,
      year: this.year,
      display: this.display,
    });

    this.disabled = false;
  }
  @Input() font: Font = this.emptyFont;
  @Output() fontResponse: EventEmitter<Font> = new EventEmitter();

  ngOnInit(): void {
    this.setFormValues();
    this.fontForm.valueChanges.subscribe(() => this.emit());
  }

  setFormValues() {
    this.author.setValue(this.font.author);
    this.work.setValue(this.font.work);
    this.reference.setValue(this.font.reference);
    this.year.setValue(this.font.year);
    this.display.setValue(this.font.display);
    this.disabled = !this.font.display;
  }

  toggleDisplay() {
    this.disabled = !this.display.value;
  }

  emit() {
    const { year, ...font } = this.fontForm.value;
    this.fontResponse.emit({ ...font, year: year ? Number(year) : null });
  }
}
