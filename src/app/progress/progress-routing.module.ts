import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { sessionGuard } from '../auth/guards/session.guard';
import { MyProgressComponent } from './components/my-progress/my-progress.component';

export const PROGRESS_ROUTES: Routes = [
  { path: '', component: MyProgressComponent, canActivate: [sessionGuard] },
];

@NgModule({
  imports: [RouterModule.forChild(PROGRESS_ROUTES)],
  exports: [RouterModule],
})
export class ProgressRoutingModule {}
