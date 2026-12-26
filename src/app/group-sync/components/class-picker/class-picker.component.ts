import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
} from '@angular/core';
import { ClassesList } from 'src/app/classes/models/class.dto';
import { ClassesService } from 'src/app/classes/services/classes.service';
import { SharedService } from 'src/app/shared/services/shared.service';

/** To invite the students of a class. The others come in with the code. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-class-picker',
  templateUrl: './class-picker.component.html',
})
export class ClassPickerComponent implements OnChanges, OnInit {
  /** Empty when the game is not for a class. */
  @Input() classId = '';
  @Output() classIdChange = new EventEmitter<string>();
  /** If the game counts for the mark of the class. */
  @Input() gradable = false;
  @Output() gradableChange = new EventEmitter<boolean>();
  /** Null until they arrive. */
  classes: ClassesList['teaching'] | null = null;
  loadError = '';

  constructor(
    private classesService: ClassesService,
    private sharedService: SharedService
  ) {}

  ngOnChanges(): void {
    this.forgetDeleted();
  }

  ngOnInit(): void {
    this.classesService.list().subscribe({
      next: ({ teaching }) => {
        this.classes = teaching;
        this.forgetDeleted();
      },
      error: (error) =>
        (this.loadError = this.sharedService.errorMessage(error)),
    });
  }

  get chosen() {
    return this.classes?.find(({ _id }) => _id === this.classId);
  }

  choose(event: Event): void {
    this.classIdChange.emit((event.target as HTMLSelectElement).value);
  }

  /** The class of the game can have been deleted later. */
  private async forgetDeleted(): Promise<void> {
    if (!this.classes || !this.classId || this.chosen) return;
    // The page can not change while it is being drawn.
    await Promise.resolve();
    this.classIdChange.emit('');
  }
}
