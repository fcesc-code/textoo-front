import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnInit,
} from '@angular/core';
import { SharedService } from 'src/app/shared/services/shared.service';
import { ClassGame } from '../../models/class.dto';
import { ClassesService } from '../../services/classes.service';

/** The group games of a class, for its students and its teacher. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-class-games',
  templateUrl: './class-games.component.html',
})
export class ClassGamesComponent implements OnInit {
  @Input({ required: true }) classId = '';
  @Input() teacher = false;
  /** Null until they arrive. */
  games: ClassGame[] | null = null;
  error = '';

  constructor(
    private classesService: ClassesService,
    private sharedService: SharedService
  ) {}

  ngOnInit(): void {
    this.classesService.games(this.classId).subscribe({
      next: (games) => (this.games = games),
      error: (error) => (this.error = this.sharedService.errorMessage(error)),
    });
  }

  /** Those without a limit end when nobody is left: the API says it. */
  isOver({ closed, start, maxTime }: ClassGame): boolean {
    const end = new Date(start).getTime() + maxTime * 1000;
    return closed || (maxTime > 0 && end <= Date.now());
  }

  hasStarted({ start }: ClassGame): boolean {
    return new Date(start).getTime() <= Date.now();
  }
}
