import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { MOCK_ACTIVITY_BEST_OPTION as ACTIVITY } from 'mockdata/activity.mock';
import { ActivitiesSharedService } from 'src/app/activities-shared/services/activities-shared.service';
import { AuthService } from 'src/app/auth/services/auth.service';
import { GroupGameService } from '../../services/group-game.service';
import { toGame, toInputDate, toPlayer } from '../../utils/game.utils';
import { GameDashboardComponent } from './game-dashboard.component';

describe('group-sync > components > edit-games > GameDashboardComponent', () => {
  let fixture: ComponentFixture<GameDashboardComponent>;
  let component: GameDashboardComponent;
  let id: string | null;
  let db: jasmine.SpyObj<GroupGameService>;
  let router: jasmine.SpyObj<Router>;
  const START = new Date(Date.now() + 3_600_000);
  START.setSeconds(0, 0);
  const ANNA = { userId: 'anna', userAlias: 'Anna', userAvatar: '' };

  const create = async (gameId: string | null) => {
    id = gameId;
    fixture = TestBed.createComponent(GameDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  };
  const fill = () => {
    component.title.setValue('A valid title');
    component.maxTime.setValue(300);
    component.start.setValue(toInputDate(START));
    component.pickedActivity({ id: ACTIVITY._id, title: ACTIVITY.title });
    component.invitePlayersResponse([ANNA]);
  };

  beforeEach(async () => {
    db = jasmine.createSpyObj('GroupGameService', [
      'createGame',
      'updateGame',
      'getGame',
    ]);
    db.createGame.and.resolveTo({ id: 'new' } as any);
    db.updateGame.and.resolveTo();
    router = jasmine.createSpyObj('Router', ['navigateByUrl']);
    await TestBed.configureTestingModule({
      imports: [
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
      ],
      declarations: [GameDashboardComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: GroupGameService, useValue: db },
        { provide: Router, useValue: router },
        {
          provide: AuthService,
          useValue: { getUser: () => ({ userId: 'organizer' }) },
        },
        {
          provide: ActivitiesSharedService,
          useValue: { getActivityById: () => of(ACTIVITY) },
        },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => id } } },
        },
      ],
    }).compileComponents();
  });

  it('should propose a start that the date input can show', async () => {
    await create(null);
    const input = fixture.nativeElement.querySelector('#gameForm-start');
    expect(input.value).toBe(component.start.value);
    expect(component.start.valid).toBe(true);
  });

  it('should create a game ready to be played', async () => {
    await create(null);
    fill();
    await component.createOrUpdate();
    const game: any = db.createGame.calls.mostRecent().args[0];
    expect(game.title).toBe('A valid title');
    expect(game.info.activityId).toBe(ACTIVITY._id);
    expect(game.status.start).toBe(START.toISOString());
    expect(game.status.maxTime).toBe(300);
    expect(game.status.organizer).toBe('organizer');
    expect(game.players).toEqual([toPlayer(ANNA)]);
    expect(game.scores).toEqual([]);
    expect(game.groupScores.leaderboard).toEqual([]);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/games/dashboard');
  });

  it('should explain what is missing instead of saving', async () => {
    await create(null);
    await component.createOrUpdate();
    expect(component.feedback).toContain('planificació');
    fill();
    component.activityId.setValue('');
    await component.createOrUpdate();
    expect(component.feedback).toContain('activitat');
    expect(db.createGame).not.toHaveBeenCalled();
  });

  it('should tell when the game cannot be saved', async () => {
    await create(null);
    fill();
    db.createGame.and.rejectWith(new Error('denied'));
    await component.createOrUpdate();
    expect(component.feedback).not.toBe('');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('should load and update an existing game', async () => {
    db.getGame.and.resolveTo(
      toGame('game', {
        title: 'An existing game',
        info: { activityId: ACTIVITY._id, activityTitle: ACTIVITY.title },
        status: { start: START.toISOString(), maxTime: 480 },
        players: [toPlayer(ANNA)],
      })
    );
    await create('game');
    expect(component.title.value).toBe('An existing game');
    expect(component.start.value).toBe(toInputDate(START));
    await component.createOrUpdate();
    expect(db.updateGame.calls.mostRecent().args[0]).toBe('game');
    expect(db.createGame).not.toHaveBeenCalled();
  });

  it('should tell when the game to edit does not exist', async () => {
    db.getGame.and.resolveTo(null);
    await create('unknown');
    expect(component.feedback).toContain('no existeix');
  });
});
