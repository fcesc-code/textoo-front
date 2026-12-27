import { NgModule } from '@angular/core';
import { sessionGuard } from 'src/app/auth/guards/session.guard';
import { RouterModule, Routes } from '@angular/router';
/* import group-sync module components */
import { PlayBestOptionComponent } from './components/best-option/play-best-option.component';
import { askBeforeLosingAnswers } from '../activities-shared/components/play-activity/activity-player';
import { askBeforeLeaving } from '../activities-shared/components/edit-activity/activity-editor';
import { EditBestOptionComponent } from './components/best-option/edit-best-option.component';

export const routes: Routes = [
  {
    path: 'edit/:id',
    title: "Editar l'activitat",
    component: EditBestOptionComponent,
    canActivate: [sessionGuard],
    canDeactivate: [askBeforeLeaving],
  },
  {
    path: 'play/:id',
    title: 'Activitat',
    component: PlayBestOptionComponent,
    canDeactivate: [askBeforeLosingAnswers],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ActivityBestOptionRoutingModule {}
