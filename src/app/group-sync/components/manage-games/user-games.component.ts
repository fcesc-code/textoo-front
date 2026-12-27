import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AuthService } from 'src/app/auth/services/auth.service';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import {
  Facet,
  Order,
} from 'src/app/shared/components/lists/list-tools.component';
import { TagKind, tagName } from 'src/app/shared/constants/tags';
import { NoticeService } from 'src/app/shared/services/notice.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { Game } from '../../interfaces/game.dto';
import { GroupGameService } from '../../services/group-game.service';

const stateOf = ({ status }: Game): string => {
  if (status.closed) return 'Acabada';
  return status.start.getTime() > Date.now() ? 'Per començar' : 'Començada';
};

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-user-games',
  templateUrl: './user-games.component.html',
  styleUrls: ['./user-games.component.sass'],
})
export class UserGamesComponent {
  userGames: Game[] = [];
  readonly nameOf = tagName;
  readonly texts = ({ title, info }: Game) => [
    title,
    info.activityTitle,
    ...(info.keywords ?? []),
  ];
  readonly facets: Facet<Game>[] = [
    {
      name: 'state',
      label: 'Estat',
      values: (game) => [stateOf(game)],
    },
    {
      name: 'language',
      label: 'Idioma',
      kind: 'language',
      values: ({ info }) => [info.language],
    },
    {
      name: 'type',
      label: 'Tipus',
      kind: 'type',
      values: ({ info }) => [info.type],
    },
    {
      name: 'keyword',
      label: 'Paraula clau',
      kind: 'keyword',
      values: ({ info }) => info.keywords ?? [],
    },
  ];
  readonly orders: Order<Game>[] = [
    {
      id: 'recent',
      name: 'Més recents',
      compare: (a, b) => b.status.start.getTime() - a.status.start.getTime(),
    },
    {
      id: 'title',
      name: 'Títol (A-Z)',
      compare: (a, b) => a.title.localeCompare(b.title, 'ca'),
    },
  ];

  constructor(
    private authService: AuthService,
    private sharedService: SharedService,
    private db: GroupGameService,
    private confirmService: ConfirmService,
    private notice: NoticeService
  ) {
    this.loadGames();
  }

  loadError = '';

  async loadGames(): Promise<void> {
    const { userId } = this.authService.getUser();
    if (!userId) return;
    try {
      this.userGames = await this.db.getMyGames();
      this.loadError = '';
    } catch (error) {
      this.sharedService.errorLog(error);
      this.loadError =
        "No s'han pogut carregar les partides. Torna-ho a provar d'aquí a una estona.";
    }
  }

  tagsOf({ info }: Game): { kind: TagKind; value: string }[] {
    return [
      { kind: 'language', value: info.language },
      { kind: 'type', value: info.type },
      ...[...new Set(info.keywords ?? [])].map((value) => ({
        kind: 'keyword' as const,
        value,
      })),
    ];
  }

  askAndDelete(game: Game): void {
    this.confirmService
      .ask({
        title: 'Vols esborrar la partida?',
        text: `«${game.title}» i els seus resultats s'esborraran, i no es poden recuperar.`,
        yes: 'Esborrar',
        no: 'Cancel·lar',
      })
      .subscribe((sure) => {
        if (sure) this.deleteGame(game.id);
      });
  }

  async deleteGame(gameId: string): Promise<void> {
    try {
      await this.db.deleteGame(gameId);
      this.notice.say("S'ha esborrat la partida.");
      await this.loadGames();
    } catch (error) {
      this.sharedService.errorLog(error);
      this.notice.fail("No s'ha pogut esborrar la partida. Torna-ho a provar.");
    }
  }
}
