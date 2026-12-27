import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormControl,
  Validators,
} from '@angular/forms';
import { SupportedLanguages } from 'src/app/shared/interfaces/global.interfaces';
import { LANGUAGES, LEVELS, VARIETIES } from 'src/app/shared/constants/globals';
import { CommonData } from 'src/app/activities-shared/models/Activity.dto';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-edit-common',
  templateUrl: './edit-common.component.html',
  styleUrls: ['./edit-common.component.sass'],
})
export class EditCommonComponent implements OnInit {
  private emptyCommon: CommonData = {
    title: '',
    task: '',
    language: SupportedLanguages.CA,
    level: '',
    variety: '',
    scores: {
      scorePerQuestion: 0,
      timeToComplete: 0,
    },
  };

  supportedLanguages = LANGUAGES;
  readonly levels = LEVELS;
  readonly level = new FormControl('', { nonNullable: true });
  readonly variety = new FormControl('', { nonNullable: true });

  commonForm: FormGroup;
  title: FormControl;
  task: FormControl;
  language: FormControl;
  scorePerQuestion: FormControl;
  timeToComplete: FormControl;

  constructor(private formBuilder: FormBuilder) {
    this.title = new FormControl('', [
      Validators.required,
      Validators.minLength(10),
      Validators.maxLength(100),
    ]);
    this.task = new FormControl('', [
      Validators.required,
      Validators.minLength(20),
      Validators.maxLength(300),
    ]);
    this.language = new FormControl(SupportedLanguages.CA, [
      Validators.required,
    ]);
    this.scorePerQuestion = new FormControl(0, [
      Validators.required,
      Validators.min(1),
      Validators.max(10),
      Validators.pattern(/^\d*$/),
    ]);
    this.timeToComplete = new FormControl(0, [
      Validators.max(1440),
      Validators.pattern(/^\d*$/),
    ]);

    this.commonForm = this.formBuilder.group({
      title: this.title,
      task: this.task,
      language: this.language,
      level: this.level,
      variety: this.variety,
      scorePerQuestion: this.scorePerQuestion,
      timeToComplete: this.timeToComplete,
    });
  }
  @Input() common: CommonData = this.emptyCommon;
  @Input() questions: number = 0;
  @Output() commonResponse: EventEmitter<CommonData> = new EventEmitter();

  get varieties() {
    return VARIETIES[this.language.value] ?? [];
  }

  ngOnInit(): void {
    this.setFormValues();
    // Those of the other languages are not of this one.
    this.language.valueChanges.subscribe(() => this.variety.setValue(''));
    this.commonForm.valueChanges.subscribe(() => this.emit());
  }

  setFormValues() {
    this.title.setValue(this.common.title);
    this.task.setValue(this.common.task);
    this.language.setValue(this.common.language);
    this.level.setValue(this.common.level);
    this.variety.setValue(this.common.variety);
    this.scorePerQuestion.setValue(this.common.scores.scorePerQuestion);
    this.timeToComplete.setValue(this.common.scores.timeToComplete);
  }

  emit() {
    const {
      title,
      task,
      language,
      level,
      variety,
      scorePerQuestion,
      timeToComplete,
    } = this.commonForm.value;
    this.commonResponse.emit({
      title,
      task,
      language,
      level,
      variety,
      scores: {
        scorePerQuestion: Number(scorePerQuestion),
        timeToComplete: Number(timeToComplete),
      },
    });
  }
}
