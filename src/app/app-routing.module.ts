import { NgModule } from '@angular/core';
import { sessionGuard } from 'src/app/auth/guards/session.guard';
import { RouterModule, Routes } from '@angular/router';
/* import shared module components */
import { LoginComponent } from 'src/app/auth/components/login/login.component';
import { PageNotFoundComponent } from 'src/app/shared/components/PageNotFound/page-not-found.component';
/* import activities-global module components */
import { DashboardComponent } from 'src/app/activities-global/components/dashboard/dashboard.component';
import { MosaicComponent } from 'src/app/activities-global/components/mosaic/mosaic.component';
import {
  AboutComponent,
  AboutPart,
} from './shared/components/about/about.component';
import { LogoutComponent } from './shared/components/logout/logout.component';

const about = (path: string, title: string, part: AboutPart) => ({
  path,
  title,
  component: AboutComponent,
  data: { part },
});

export const routes: Routes = [
  about('about', 'Què és textoo', 'what'),
  about('about/mission', 'La nostra missió', 'mission'),
  about('about/method', 'Mètode didàctic', 'method'),
  about('about/privacy', 'Privadesa', 'privacy'),
  { path: 'privacy', redirectTo: 'about/privacy' },
  {
    path: 'home',
    title: 'Activitats',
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
    path: 'activities/dashboard',
    title: 'Les meves activitats',
    component: DashboardComponent,
    canActivate: [sessionGuard],
  },
  {
    path: 'activities/mosaic',
    title: 'Activitats',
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
    redirectTo: 'about',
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
