import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
/* import group-sync module components */
import { askBeforeLosingAnswers } from '../activities-shared/components/play-activity/activity-player';
import { askBeforeLeaving } from '../activities-shared/components/edit-activity/activity-editor';
import { EditSelectTextComponent } from './components/edit-select-text/edit-select-text.component';
import { PlaySelectTextComponent } from './components/play-select-text/play-select-text.component';

export const routes: Routes = [
  {
    path: 'edit/:id',
    title: "Editar l'activitat",
    component: EditSelectTextComponent,
    canDeactivate: [askBeforeLeaving],
  },
  {
    path: 'play/:id',
    title: 'Activitat',
    component: PlaySelectTextComponent,
    canDeactivate: [askBeforeLosingAnswers],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ActivitySelectTextRoutingModule {}
