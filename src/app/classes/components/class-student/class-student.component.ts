import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ActivityTotals } from 'src/app/progress/models/progress.dto';
import { RESULT_ORDERS, TYPE_FACET } from 'src/app/progress/utils/order';
import { trendText } from 'src/app/progress/utils/trend';
import { SharedService } from 'src/app/shared/services/shared.service';
import { StudentProgress } from '../../models/class.dto';
import { ClassesService } from '../../services/classes.service';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-class-student',
  templateUrl: './class-student.component.html',
})
export class ClassStudentComponent implements OnInit {
  data: StudentProgress | null = null;
  id = '';
  trend = '';
  error = '';
  readonly facets = [TYPE_FACET];
  readonly orders = RESULT_ORDERS;
  readonly texts = ({ title }: ActivityTotals) => [title];

  constructor(
    private classesService: ClassesService,
    private sharedService: SharedService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const { paramMap } = this.route.snapshot;
    this.id = paramMap.get('id') ?? '';
    const student = paramMap.get('student') ?? '';
    this.classesService.student(this.id, student).subscribe({
      next: (data) => {
        this.trend = trendText(data.trend);
        this.data = data;
      },
      error: (error) => (this.error = this.sharedService.errorMessage(error)),
    });
  }
}
