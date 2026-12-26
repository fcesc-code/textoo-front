import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
/* import group-sync module components */
import { RegisterComponent } from './components/register/register.component';
import { sessionGuard } from '../auth/guards/session.guard';
import { ProfileComponent } from './components/profile/profile.component';

export const routes: Routes = [
  {
    path: 'register',
    title: 'Registre',
    component: RegisterComponent,
  },
  {
    path: 'profile',
    title: 'El meu perfil',
    component: ProfileComponent,
    canActivate: [sessionGuard],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UserRoutingModule {}
