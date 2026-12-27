import { NgModule } from '@angular/core';
import { sessionGuard } from 'src/app/auth/guards/session.guard';
import { RouterModule, Routes } from '@angular/router';
import { askBeforeLosingChanges } from 'src/app/shared/utils/keeps-changes';
/* import group-sync module components */
import { ConnectComponent } from './components/connect/connect.component';
import { GameComponent } from './components/game/game.component';
import { GameDashboardComponent } from './components/edit-games/game-dashboard.component';
import { UserGamesComponent } from './components/manage-games/user-games.component';

export const routes: Routes = [
  {
    path: 'edit/:id',
    title: 'Editar la partida',
    component: GameDashboardComponent,
    canActivate: [sessionGuard],
    canDeactivate: [askBeforeLosingChanges],
  },
  {
    path: 'create',
    title: 'Nova partida',
    component: GameDashboardComponent,
    canActivate: [sessionGuard],
    canDeactivate: [askBeforeLosingChanges],
  },
  {
    path: 'join/:id',
    title: 'Jugar en equip',
    component: ConnectComponent,
  },
  {
    path: 'join',
    title: 'Jugar en equip',
    component: ConnectComponent,
  },
  {
    path: 'dashboard',
    title: 'Les meves partides',
    component: UserGamesComponent,
    canActivate: [sessionGuard],
  },
  {
    path: 'play/:id',
    title: 'Partida',
    component: GameComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class GroupSyncRoutingModule {}
