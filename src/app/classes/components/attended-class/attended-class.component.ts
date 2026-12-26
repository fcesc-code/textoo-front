import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { AttendedClass } from '../../models/class.dto';
import { ClassesService } from '../../services/classes.service';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-attended-class',
  templateUrl: './attended-class.component.html',
})
export class AttendedClassComponent implements OnInit {
  data: AttendedClass | null = null;
  done = 0;
  error = '';
  private id = '';

  constructor(
    private classesService: ClassesService,
    private sharedService: SharedService,
    private confirmService: ConfirmService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id') ?? '';
    this.classesService.asStudent(this.id).subscribe({
      next: (data) => {
        this.done = data.activities.filter(({ played }) => played).length;
        this.data = data;
      },
      error: (error) => (this.error = this.sharedService.errorMessage(error)),
    });
  }

  leave(): void {
    this.confirmService
      .ask({
        title: `Vols sortir de «${this.data?.name}»?`,
        text: 'Qui la porta deixarà de veure els teus resultats. El teu progrés no es perd.',
        yes: 'Sortir',
        no: 'Cancel·lar',
      })
      .pipe(
        filter((sure) => sure),
        switchMap(() => this.classesService.leave(this.id))
      )
      .subscribe({
        next: () => this.router.navigate(['/classes']),
        error: (error) => (this.error = this.sharedService.errorMessage(error)),
      });
  }
}
