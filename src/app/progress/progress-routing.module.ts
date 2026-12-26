import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { sessionGuard } from '../auth/guards/session.guard';
import { MyProgressComponent } from './components/my-progress/my-progress.component';
import { StudentsActivityComponent } from './components/students-activity/students-activity.component';
import { StudentsResultsComponent } from './components/students-results/students-results.component';

export const PROGRESS_ROUTES: Routes = [
  {
    path: '',
    title: 'El meu progrés',
    component: MyProgressComponent,
    canActivate: [sessionGuard],
  },
  {
    path: 'students',
    title: 'Resultats de les classes',
    component: StudentsResultsComponent,
    canActivate: [sessionGuard],
  },
  {
    path: 'students/:id',
    title: "Resultats de l'activitat",
    component: StudentsActivityComponent,
    canActivate: [sessionGuard],
  },
];

@NgModule({
  imports: [RouterModule.forChild(PROGRESS_ROUTES)],
  exports: [RouterModule],
})
export class ProgressRoutingModule {}
