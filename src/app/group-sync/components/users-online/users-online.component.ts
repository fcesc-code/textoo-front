import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Player } from '../../interfaces/player.dto';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-users-online',
  templateUrl: './users-online.component.html',
  styleUrls: ['./users-online.component.sass'],
})
export class UsersOnlineComponent {
  @Input() players: Player[] = [];

  someOffline(): boolean {
    return this.players.some(({ online }) => !online);
  }
}
