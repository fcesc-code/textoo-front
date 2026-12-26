import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { TYPE_FACET } from 'src/app/progress/utils/order';
import {
  Facet,
  Order,
} from 'src/app/shared/components/lists/list-tools.component';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { AttendedClass } from '../../models/class.dto';
import { ClassesService } from '../../services/classes.service';
import { describeClass } from '../../utils/courses';

type Todo = AttendedClass['activities'][number];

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
  readonly describe = describeClass;
  readonly texts = ({ title }: Todo) => [title];
  readonly facets: Facet<Todo>[] = [
    TYPE_FACET,
    {
      name: 'done',
      label: 'Estat',
      values: ({ played }) => [played ? 'Feta' : 'Pendent'],
    },
    {
      name: 'gradable',
      label: 'Puntuació',
      values: ({ gradable }) => [gradable ? 'Puntuable' : 'No puntuable'],
    },
  ];
  readonly orders: Order<Todo>[] = [
    {
      id: 'todo',
      name: 'Primer les pendents',
      compare: (a, b) => Number(!!a.played) - Number(!!b.played),
    },
    {
      id: 'title',
      name: 'Títol (A-Z)',
      compare: (a, b) => a.title.localeCompare(b.title, 'ca'),
    },
  ];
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
