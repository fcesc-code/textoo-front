import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AuthService } from 'src/app/auth/services/auth.service';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { Game } from '../../interfaces/game.dto';
import { GroupGameService } from '../../services/group-game.service';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-user-games',
  templateUrl: './user-games.component.html',
  styleUrls: ['./user-games.component.sass'],
})
export class UserGamesComponent {
  filteredUserGames: any[];
  userGames: Game[];

  constructor(
    private authService: AuthService,
    private sharedService: SharedService,
    private db: GroupGameService,
    private confirmService: ConfirmService
  ) {
    this.filteredUserGames = [];
    this.userGames = [];
    this.loadGames();
  }

  loadError = '';

  async loadGames(): Promise<void> {
    const { userId } = this.authService.getUser();
    if (!userId) return;
    try {
      this.userGames = await this.db.getGamesByUser(userId);
      this.filteredUserGames = [...this.userGames];
      this.filterByNotClosed();
      this.loadError = '';
    } catch (error: any) {
      this.sharedService.errorLog(error);
      this.loadError =
        "No s'han pogut carregar les partides. Torna-ho a provar d'aquí a una estona.";
    }
  }

  filterByKeyword(targetKeyword: string): void {
    this.filteredUserGames = [...this.userGames].filter((game: Game) => {
      return game.info.keywords.find(
        (keyword: string) =>
          keyword.toLowerCase().trim() === targetKeyword.toLowerCase().trim()
      );
    });
  }

  filterByType(targetType: string): void {
    this.filteredUserGames = [...this.userGames].filter(
      (game: Game) =>
        game.info.type.toLowerCase().trim() === targetType.toLowerCase().trim()
    );
  }

  filterByLanguage(targetLanguage: string): void {
    this.filteredUserGames = [...this.userGames].filter(
      (game: Game) =>
        game.info.language.toLowerCase().trim() ===
        targetLanguage.toLowerCase().trim()
    );
  }

  filterByNotClosed(): void {
    const NOW = new Date();
    const CURRENT_TIME = NOW.getTime();
    this.filteredUserGames = [...this.userGames].filter((game: Game) => {
      return CURRENT_TIME < game.status.start.getTime();
    });
  }

  removeFilters(): void {
    this.filteredUserGames = [...this.userGames];
  }

  filtersApplied(): boolean {
    return this.userGames && this.filteredUserGames && this.userGames.length > 0
      ? this.filteredUserGames.length !== this.userGames.length
      : false;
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
      await this.loadGames();
    } catch (error: any) {
      this.sharedService.errorLog(error);
      this.loadError = "No s'ha pogut esborrar la partida. Torna-ho a provar.";
    }
  }
}
