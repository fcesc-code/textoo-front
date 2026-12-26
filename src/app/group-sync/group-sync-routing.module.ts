import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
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
  },
  {
    path: 'create',
    title: 'Nova partida',
    component: GameDashboardComponent,
  },
  {
    path: 'join/:id',
    title: 'Entrar a una partida',
    component: ConnectComponent,
  },
  {
    path: 'join',
    title: 'Entrar a una partida',
    component: ConnectComponent,
  },
  {
    path: 'dashboard',
    title: 'Les meves partides',
    component: UserGamesComponent,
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
