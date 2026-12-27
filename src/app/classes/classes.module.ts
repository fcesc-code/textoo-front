import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { sessionGuard } from '../auth/guards/session.guard';
import { ProgressChartsModule } from '../progress/progress-charts.module';
import { SharedModule } from '../shared/shared.module';
import { askBeforeLosingChanges } from 'src/app/shared/utils/keeps-changes';
import { AttendedClassComponent } from './components/attended-class/attended-class.component';
import { ClassActivitiesComponent } from './components/class-activities/class-activities.component';
import { ClassFormComponent } from './components/class-form/class-form.component';
import { ClassReportComponent } from './components/class-report/class-report.component';
import { StudentsActivityComponent } from '../progress/components/students-activity/students-activity.component';
import { StudentsResultsComponent } from '../progress/components/students-results/students-results.component';
import { ClassGamesComponent } from './components/class-games/class-games.component';
import { ClassStudentComponent } from './components/class-student/class-student.component';
import { ClassesListComponent } from './components/classes-list/classes-list.component';
import { TaughtClassComponent } from './components/taught-class/taught-class.component';

export const CLASSES_ROUTES: Routes = [
  {
    path: '',
    canActivateChild: [sessionGuard],
    children: [
      {
        path: '',
        title: 'Classes',
        component: ClassesListComponent,
      },
      {
        path: 'teaching',
        title: 'Les meves classes',
        data: { teaching: true },
        component: ClassesListComponent,
      },
      // Before those of a class: «teaching» would be its id.
      {
        path: 'teaching/results',
        title: 'Resultats de les classes',
        component: StudentsResultsComponent,
      },
      {
        path: 'teaching/results/:id',
        title: "Resultats de l'activitat",
        component: StudentsActivityComponent,
      },
      {
        path: ':id',
        title: 'Classe',
        component: AttendedClassComponent,
      },
      {
        path: ':id/results',
        title: 'La classe',
        component: TaughtClassComponent,
        canDeactivate: [askBeforeLosingChanges],
      },
      {
        path: ':id/results/:student',
        title: "Progrés d'un alumne",
        component: ClassStudentComponent,
      },
    ],
  },
];

@NgModule({
  declarations: [
    AttendedClassComponent,
    ClassActivitiesComponent,
    ClassFormComponent,
    ClassGamesComponent,
    ClassReportComponent,
    ClassStudentComponent,
    ClassesListComponent,
    TaughtClassComponent,
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    SharedModule,
    ProgressChartsModule,
    RouterModule.forChild(CLASSES_ROUTES),
  ],
})
export class ClassesModule {}
