import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ActivitiesSharedService } from 'src/app/activities-shared/services/activities-shared.service';
import { AuthService } from 'src/app/auth/services/auth.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { Game, gameInfo, gameStatus } from '../../interfaces/game.dto';
import { PublicUser } from '../../interfaces/player.dto';
import { emptyGroupScore, toInputDate, toPlayer } from '../../utils/game.utils';
import { GroupGameService } from '../../services/group-game.service';
import { DatePickValidator } from '../../validators/greater-than-today.validator';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-game-dashboard',
  templateUrl: './game-dashboard.component.html',
  styleUrls: ['./game-dashboard.component.sass'],
})
export class GameDashboardComponent implements OnInit {
  activity: any;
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
  players: PublicUser[];
  feedback = '';

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private activitiesSharedService: ActivitiesSharedService,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private sharedService: SharedService,
    private db: GroupGameService
  ) {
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
    this.players = [];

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
      this.players = game.players;
      this.activityIdStart = game.info.activityId;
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

  async getActivityBasicInfo() {
    this.activity = await firstValueFrom(
      this.activitiesSharedService.getActivityById(this.activityId.value)
    );
  }

  getOrganizerId(): string {
    const { userId } = this.authService.getUser();
    return userId;
  }

  buildGame(): Partial<Game> {
    return {
      title: this.title.value,
      info: {
        activityTitle: this.activity.title,
        activityId: this.activity._id,
        language: this.activity.language,
        type: this.activity.type,
        keywords: this.activity.keywords,
      } as gameInfo,
      status: {
        organizer: this.getOrganizerId(),
        started: false,
        scheduled: false,
        closed: false,
        maxTime: Number(this.maxTime.value) || 0,
        // With the time zone, so that it starts at once for everybody.
        start: new Date(this.start.value).toISOString() as any,
      } as gameStatus,
      players: this.players.map((player) => toPlayer(player)),
      scores: [],
      groupScores: emptyGroupScore(),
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
      await this.getActivityBasicInfo();
      const game = this.buildGame();
      this.newGame
        ? await this.db.createGame(game as Game)
        : await this.db.updateGame(this.id, game);
      this.router.navigateByUrl('/games/dashboard');
    } catch (error) {
      this.failure("No s'ha pogut desar la partida.", error);
    }
  }

  failure(message: string, error: any) {
    this.feedback = message;
    this.sharedService.errorLog(error);
  }

  invitePlayersResponse(eventData: PublicUser[]): void {
    this.players = eventData;
  }
}
