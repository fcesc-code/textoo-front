import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
/* import shared module components */
import { LoginComponent } from 'src/app/auth/components/login/login.component';
import { WelcomeComponent } from 'src/app/auth/components/welcome/welcome.component';
import { PageNotFoundComponent } from 'src/app/shared/components/PageNotFound/page-not-found.component';
/* import activities-global module components */
import { DashboardComponent } from 'src/app/activities-global/components/dashboard/dashboard.component';
import { MosaicComponent } from 'src/app/activities-global/components/mosaic/mosaic.component';
import { LogoutComponent } from './shared/components/logout/logout.component';
import { PrivacyComponent } from './shared/components/privacy/privacy.component';

export const routes: Routes = [
  {
    path: 'home',
    title: 'Totes les activitats',
    component: MosaicComponent,
  },
  {
    path: 'login',
    title: 'Connexió',
    component: LoginComponent,
  },
  {
    path: 'logout',
    title: 'Desconnexió',
    component: LogoutComponent,
  },
  {
    path: 'privacy',
    title: 'Privadesa',
    component: PrivacyComponent,
  },
  {
    path: 'welcome',
    title: 'Benvinguda',
    component: WelcomeComponent,
  },
  {
    path: 'activities/dashboard',
    title: 'Les meves activitats',
    component: DashboardComponent,
  },
  {
    path: 'activities/mosaic',
    title: 'Totes les activitats',
    component: MosaicComponent,
  },
  {
    path: 'games',
    loadChildren: () =>
      import('src/app/group-sync/group-sync.module').then(
        (m) => m.GroupSyncModule
      ),
  },
  {
    path: 'user',
    loadChildren: () =>
      import('src/app/user/user.module').then((m) => m.UserModule),
  },
  {
    path: 'progress',
    loadChildren: () =>
      import('src/app/progress/progress.module').then((m) => m.ProgressModule),
  },
  {
    path: 'classes',
    loadChildren: () =>
      import('src/app/classes/classes.module').then((m) => m.ClassesModule),
  },
  {
    path: 'activity/select_text',
    loadChildren: () =>
      import('src/app/activity-select-text/activity-select-text.module').then(
        (m) => m.ActivitySelectTextModule
      ),
  },
  {
    path: 'activity/transform_aspect',
    loadChildren: () =>
      import(
        'src/app/activity-transform-aspect/activity-transform-aspect.module'
      ).then((m) => m.ActivityTransformAspectModule),
  },
  {
    path: 'activity/best_option',
    loadChildren: () =>
      import('src/app/activity-best-option/activity-best-option.module').then(
        (m) => m.ActivityBestOptionModule
      ),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: '404',
    title: 'Pàgina no trobada',
    component: PageNotFoundComponent,
  },
  {
    path: '**',
    redirectTo: '404',
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
