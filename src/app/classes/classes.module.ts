import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { sessionGuard } from '../auth/guards/session.guard';
import { ProgressChartsModule } from '../progress/progress-charts.module';
import { SharedModule } from '../shared/shared.module';
import { AttendedClassComponent } from './components/attended-class/attended-class.component';
import { ClassActivitiesComponent } from './components/class-activities/class-activities.component';
import { ClassStudentComponent } from './components/class-student/class-student.component';
import { ClassesListComponent } from './components/classes-list/classes-list.component';
import { TaughtClassComponent } from './components/taught-class/taught-class.component';

export const CLASSES_ROUTES: Routes = [
  {
    path: '',
    canActivateChild: [sessionGuard],
    children: [
      { path: '', component: ClassesListComponent },
      { path: ':id', component: AttendedClassComponent },
      { path: ':id/results', component: TaughtClassComponent },
      { path: ':id/results/:student', component: ClassStudentComponent },
    ],
  },
];

@NgModule({
  declarations: [
    AttendedClassComponent,
    ClassActivitiesComponent,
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
