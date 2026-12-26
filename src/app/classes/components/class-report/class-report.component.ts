import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnInit,
} from '@angular/core';
import { NoticeService } from 'src/app/shared/services/notice.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { ClassReport, ReportItem } from '../../models/class.dto';
import { ClassesService } from '../../services/classes.service';
import { describeClass } from '../../utils/courses';
import { gradeOf, KINDS, reportCsv } from '../../utils/report-csv';

/** The marks of a class, to keep them. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-class-report',
  templateUrl: './class-report.component.html',
})
export class ClassReportComponent implements OnInit {
  @Input({ required: true }) classId = '';
  /** Null until it arrives. */
  report: ClassReport | null = null;
  error = '';
  readonly kinds = KINDS;
  readonly gradeOf = gradeOf;
  readonly describe = describeClass;

  constructor(
    private classesService: ClassesService,
    private notice: NoticeService,
    private sharedService: SharedService
  ) {}

  ngOnInit(): void {
    this.classesService.report(this.classId).subscribe({
      next: (report) => (this.report = report),
      error: (error) => (this.error = this.sharedService.errorMessage(error)),
    });
  }

  items(gradable: boolean): ReportItem[] {
    return this.report!.items.filter((item) => item.gradable === gradable);
  }

  print(): void {
    window.print();
  }

  download(): void {
    const { name, course } = this.report!;
    const file = new Blob([reportCsv(this.report!)], {
      type: 'text/csv;charset=utf-8',
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = `informe ${name} ${course}`.trim().replace(/[^\p{L}\d-]+/gu, '-') + '.csv';
    link.click();
    // Some browsers read it a bit later.
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    this.notice.say(`S'ha descarregat «${link.download}».`);
  }
}
