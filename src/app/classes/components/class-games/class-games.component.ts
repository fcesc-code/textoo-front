import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnInit,
} from '@angular/core';
import {
  Facet,
  Order,
} from 'src/app/shared/components/lists/list-tools.component';
import { NoticeService } from 'src/app/shared/services/notice.service';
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
  /** The code of the one that is being saved. */
  busy = '';
  readonly texts = (game: ClassGame) => [game.title, game.activityTitle];
  readonly facets: Facet<ClassGame>[] = [
    {
      name: 'state',
      label: 'Estat',
      values: (game) => [this.isOver(game) ? 'Acabada' : 'Per jugar'],
    },
    {
      name: 'gradable',
      label: 'Puntuació',
      values: ({ gradable }) => [gradable ? 'Puntuable' : 'No puntuable'],
    },
  ];
  readonly orders: Order<ClassGame>[] = [
    {
      id: 'recent',
      name: 'Més recents',
      compare: (a, b) => b.start.localeCompare(a.start),
    },
    {
      id: 'title',
      name: 'Títol (A-Z)',
      compare: (a, b) => a.title.localeCompare(b.title, 'ca'),
    },
  ];

  constructor(
    private classesService: ClassesService,
    private notice: NoticeService,
    private sharedService: SharedService
  ) {}

  ngOnInit(): void {
    this.classesService.games(this.classId).subscribe({
      next: (games) => (this.games = games),
      error: (error) => (this.error = this.sharedService.errorMessage(error)),
    });
  }

  setGradable(game: ClassGame): void {
    const gradable = !game.gradable;
    this.busy = game.code;
    this.classesService.setGameGradable(game.code, gradable).subscribe({
      next: () => {
        this.busy = '';
        game.gradable = gradable;
        this.notice.say(
          `«${game.title}» ${gradable ? 'ja' : 'ja no'} compta per a la nota.`
        );
      },
      error: (error) => {
        this.busy = '';
        // The box goes back to what is saved.
        this.games = this.games!.map((other) =>
          other === game ? { ...game } : other
        );
        this.notice.fail(this.sharedService.errorMessage(error));
      },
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
