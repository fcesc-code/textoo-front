import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivitiesGlobalService } from 'src/app/activities-global/services/activities-global.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { AuthService } from 'src/app/auth/services/auth.service';
import { UserGamesComponent } from './user-games.component';
import { DebugElement } from '@angular/core';
import { MOCK_GAMES } from 'mockdata/games.mock';
import { GetLanguagePipe } from 'src/app/activities-global/pipes/get-language-name.pipe';
import { of } from 'rxjs';
import { Firestore } from '@angular/fire/firestore';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import {
  provideFirestore,
  getFirestore,
  disableNetwork,
} from '@angular/fire/firestore';
import { environment } from 'src/environments/environment';
import { MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';
import { GroupGameService } from '../../services/group-game.service';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { SharedModule } from 'src/app/shared/shared.module';
import { GameCodeComponent } from '../game-code/game-code.component';
import { FriendlyTimePipe } from '../../pipes/friendlyTime.pipe';
describe('group-sync > components > manage-games > userGamesComponent', () => {
  const TITLE = 'test';
  let component: UserGamesComponent;
  let fixture: ComponentFixture<UserGamesComponent>;
  let de: DebugElement;
  let service: GroupGameService;
  let sharedService: SharedService;
  let authService: AuthService;
  let httpMock: HttpTestingController;

  const mockFirestore = {
    refs: {
      gamesColByUser: (id: string) =>
        of(MOCK_GAMES.filter((game) => game.status.organizer === id)),
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        RouterTestingModule,
        MatIconModule,
        SharedModule,
      ],
      declarations: [
        UserGamesComponent,
        GetLanguagePipe,
        GameCodeComponent,
        FriendlyTimePipe,
      ],
      providers: [
        provideFirebaseApp(() => initializeApp(environment.firebase)),
        provideFirestore(() => {
          const db = getFirestore();
          // The tests must never reach the real database.
          disableNetwork(db);
          return db;
        }),
        // {
        //   provide: Firestore,
        //   useValue: mockFirestore,
        // },
        AuthService,
        SharedService,
        GroupGameService,
      ],
    }).compileComponents();
    service = TestBed.inject(GroupGameService);
    authService = TestBed.inject(AuthService);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UserGamesComponent);
    component = fixture.componentInstance;
    de = fixture.debugElement;
    fixture.detectChanges();
  });

  it(`${TITLE} 1 > should be created`, () => {
    expect(component).toBeDefined();
  });

  it('should find the games, and filter them by their labels', () => {
    component.userGames = MOCK_GAMES as any;
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const shown = () => element.querySelectorAll('app-game-code').length;
    expect(shown()).toBe(MOCK_GAMES.length);
    element.querySelector<HTMLElement>('[aria-label="Filtrar per cats"]')!.click();
    fixture.detectChanges();
    expect(shown()).toBe(1);
    expect(element.querySelector('app-chips')!.textContent).toContain('cats');
  });

  it(`${TITLE} 9 > fail in deleting a game that does not exist`, () => {
    authService.setUser({
      userId: 'ef4f0e28-86f8-4d2d-a56a-8b24d3286867',
      accessToken: 'some weird user token',
    });
    component.loadGames();
    fixture.detectChanges();
    const PREVIOUS = component.userGames.length;

    component.deleteGame('some-fake-id');
    const POST = component.userGames.length;
    expect(PREVIOUS).toEqual(POST);
  });

  it('should ask before deleting a game', () => {
    const ask = spyOn(TestBed.inject(ConfirmService), 'ask');
    const deleteGame = spyOn(component, 'deleteGame');
    component.userGames = MOCK_GAMES as any;
    fixture.detectChanges();
    const press = () =>
      fixture.nativeElement.querySelector('[title=Esborrar]').click();
    ask.and.returnValue(of(false));
    press();
    expect(deleteGame).not.toHaveBeenCalled();
    ask.and.returnValue(of(true));
    press();
    expect(deleteGame).toHaveBeenCalledTimes(1);
  });
});
