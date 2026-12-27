import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Failure, SharedService } from 'src/app/shared/services/shared.service';
import { Game, GameInput } from '../../interfaces/game.dto';
import { toInputDate } from '../../utils/game.utils';
import { GroupGameService } from '../../services/group-game.service';
import { DatePickValidator } from '../../validators/greater-than-today.validator';
import { KeepsChanges } from 'src/app/shared/utils/keeps-changes';
import { NoticeService } from 'src/app/shared/services/notice.service';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-game-dashboard',
  templateUrl: './game-dashboard.component.html',
  styleUrls: ['./game-dashboard.component.sass'],
})
export class GameDashboardComponent extends KeepsChanges implements OnInit {
  activityIdStart: string;
  defaultConstants: Partial<Game>;

  newGame: boolean;

  gameForm: FormGroup;
  activityId: FormControl;
  activityTitle: FormControl;
  maxTime: FormControl;
  start: FormControl;
  title: FormControl;
  id: string;
  /** Whose students are invited. */
  classId = '';
  gradable = false;
  feedback = '';
  private lastSaved = '';

  constructor(
    private formBuilder: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private sharedService: SharedService,
    private notice: NoticeService,
    private db: GroupGameService
  ) {
    super();
    this.newGame = true;
    this.id = '';
    this.activityIdStart = '';
    this.defaultConstants = {
      status: {
        timed: true,
        scheduled: true,
        started: false,
        closed: false,
      },
    } as Partial<Game>;

    this.title = new FormControl('', [
      Validators.required,
      Validators.minLength(8),
      Validators.maxLength(50),
    ]);
    this.activityId = new FormControl({ value: '', disabled: true });
    this.activityTitle = new FormControl({ value: '', disabled: true });
    this.maxTime = new FormControl(0, [
      Validators.required,
      Validators.pattern('^[0-9]*$'),
    ]);
    const now = new Date();
    const tenMinutesFromNow = now.getTime() + 600_000;
    const defaultDateTime = new Date(tenMinutesFromNow);
    this.start = new FormControl(toInputDate(defaultDateTime), [
      Validators.required,
      DatePickValidator(),
    ]);

    this.gameForm = this.formBuilder.group({
      id: '',
      title: '',
      info: {
        activityId: this.activityId,
        activityTitle: this.activityTitle,
      },
      status: {
        maxTime: this.maxTime,
        start: this.start,
        timed: this.defaultConstants?.status?.timed,
        scheduled: this.defaultConstants?.status?.scheduled,
        started: this.defaultConstants?.status?.started,
        closed: this.defaultConstants?.status?.closed,
      },
    });
  }

  ngOnInit(): void {
    this.id = this.getId();
    this.classId =
      this.activatedRoute.snapshot.queryParamMap.get('class') || '';
    this.lastSaved = this.content();
    this.loadGame();
  }

  async loadGame(): Promise<void> {
    if (!this.id) return;
    try {
      const game = await this.db.getGame(this.id);
      if (!game) {
        this.feedback = 'Aquesta partida no existeix.';
        return;
      }
      this.title.setValue(game.title);
      this.activityId.setValue(game.info.activityId);
      this.activityTitle.setValue(game.info.activityTitle);
      this.maxTime.setValue(game.status.maxTime);
      this.start.setValue(toInputDate(game.status.start));
      this.classId = game.classId || '';
      this.gradable = !!game.gradable;
      this.activityIdStart = game.info.activityId;
      this.lastSaved = this.content();
    } catch (error) {
      this.failure("No s'ha pogut carregar la partida.", error);
    }
  }

  getId(): string {
    const id = this.activatedRoute.snapshot.paramMap.get('id') || '';
    if (id) {
      this.newGame = false;
    }
    return id;
  }

  getActivityId(): string {
    return !this.newGame ? this.activityId.value : '';
  }

  pickedActivity(eventData: { id: string; title: string }): void {
    this.activityId.setValue(eventData.id);
    this.activityTitle.setValue(eventData.title);
  }

  get changed(): boolean {
    return this.content() !== this.lastSaved;
  }

  private content(): string {
    const { title, activityId, start, maxTime, classId, gradable } = this;
    return JSON.stringify([
      title.value,
      activityId.value,
      start.value,
      maxTime.value,
      classId,
      gradable,
    ]);
  }

  buildGame(): GameInput {
    return {
      title: this.title.value,
      activityId: this.activityId.value,
      start: new Date(this.start.value).toISOString(),
      maxTime: Number(this.maxTime.value) || 0,
      ...(this.classId
        ? { classId: this.classId, gradable: this.gradable }
        : {}),
    };
  }

  async createOrUpdate(): Promise<void> {
    this.gameForm.markAllAsTouched();
    const controls = [this.title, this.maxTime, this.start];
    controls.forEach((control) => control.markAsDirty());
    if (controls.some((control) => control.invalid)) {
      this.feedback = 'Revisa les dades de la planificació.';
      return;
    }
    if (!this.activityId.value) {
      this.feedback = 'Tria una activitat de la llista.';
      return;
    }
    this.feedback = '';
    try {
      const game = this.buildGame();
      this.newGame
        ? await this.db.createGame(game)
        : await this.db.updateGame(this.id, game);
      this.lastSaved = this.content();
      this.notice.say(
        this.newGame
          ? "S'ha creat la partida. Ja en pots compartir el codi."
          : "S'han desat els canvis de la partida."
      );
      this.router.navigateByUrl('/games/dashboard');
    } catch (error) {
      this.failure(
        `No s'ha pogut desar la partida. ${this.sharedService.errorMessage(
          error as Failure
        )}`,
        error
      );
    }
  }

  failure(message: string, error: unknown) {
    this.feedback = message;
    this.sharedService.errorLog(error);
  }
}
