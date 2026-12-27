import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { sessionGuard } from '../auth/guards/session.guard';
import { MyProgressComponent } from './components/my-progress/my-progress.component';

export const PROGRESS_ROUTES: Routes = [
  {
    path: '',
    title: 'El meu progrés',
    component: MyProgressComponent,
    canActivate: [sessionGuard],
  },
  // They are in the classes now, and there are links to the old address.
  { path: 'students', redirectTo: '/classes/teaching/results' },
  { path: 'students/:id', redirectTo: '/classes/teaching/results/:id' },
];

@NgModule({
  imports: [RouterModule.forChild(PROGRESS_ROUTES)],
  exports: [RouterModule],
})
export class ProgressRoutingModule {}
