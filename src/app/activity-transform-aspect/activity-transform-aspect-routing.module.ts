import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { askBeforeLosingAnswers } from '../activities-shared/components/play-activity/activity-player';
import { askBeforeLeaving } from '../activities-shared/components/edit-activity/activity-editor';
import { EditTransformAspectComponent } from './components/edit-transform-aspect/edit-transform-aspect.component';
import { PlayTransformAspectComponent } from './components/play-transform-aspect/play-transform-aspect.component';

export const routes: Routes = [
  {
    path: 'edit/:id',
    title: "Editar l'activitat",
    component: EditTransformAspectComponent,
    canDeactivate: [askBeforeLeaving],
  },
  {
    path: 'play/:id',
    title: 'Activitat',
    component: PlayTransformAspectComponent,
    canDeactivate: [askBeforeLosingAnswers],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ActivityTransformAspectRoutingModule {}
