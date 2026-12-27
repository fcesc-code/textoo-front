import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SharedService } from 'src/app/shared/services/shared.service';
import {
  Facet,
  Order,
} from 'src/app/shared/components/lists/list-tools.component';
import { ClassesList, ClassInput } from '../../models/class.dto';
import { ClassesService } from '../../services/classes.service';
import { countryName, describeClass } from '../../utils/courses';
import { TEACHING_TABS } from '../../utils/teaching-tabs';

type Listed = Partial<ClassInput> & { name: string };
const byName = (a: Listed, b: Listed) => a.name.localeCompare(b.name, 'ca');

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-classes-list',
  templateUrl: './classes-list.component.html',
})
export class ClassesListComponent implements OnInit {
  /** Those that I teach, or those where I am a student. */
  readonly teaching: boolean;
  data: ClassesList | null = null;
  error = '';
  joinError = '';
  createError = '';
  busy = false;
  readonly code = new FormControl('', { nonNullable: true });
  readonly tabs = TEACHING_TABS('classes');
  readonly describe = describeClass;
  readonly facets: Facet<Listed>[] = [
    { name: 'course', label: 'Curs', values: ({ course }) => [course] },
    { name: 'subject', label: 'Assignatura', values: ({ subject }) => [subject] },
    {
      name: 'country',
      label: 'País',
      values: ({ country }) => [countryName(country)],
    },
  ];
  readonly orders: Order<Listed>[] = [
    { id: 'name', name: 'Nom (A-Z)', compare: byName },
    {
      id: 'course',
      name: 'Curs, primer el més recent',
      compare: (a, b) =>
        (b.course ?? '').localeCompare(a.course ?? '') || byName(a, b),
    },
  ];
  readonly taughtTexts = (item: Listed) => [item.name, describeClass(item)];
  readonly attendedTexts = (item: ClassesList['attending'][number]) => [
    item.name,
    describeClass(item),
    item.teacher,
  ];

  constructor(
    private classesService: ClassesService,
    private sharedService: SharedService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.teaching = !!this.route.snapshot.data['teaching'];
  }

  ngOnInit(): void {
    // The link that the teacher shares.
    this.code.setValue(this.route.snapshot.queryParamMap.get('code') ?? '');
    this.classesService.list().subscribe({
      next: (data) => (this.data = data),
      error: (error) => (this.error = this.sharedService.errorMessage(error)),
    });
  }

  join(event: Event): void {
    event.preventDefault();
    this.joinError = '';
    const code = this.code.value.replace(/\s/g, '');
    if (!/^[a-z2-9]{6}$/i.test(code)) {
      this.joinError =
        'El codi té 6 lletres i números. No hi ha mai cap 0 ni cap 1.';
      return;
    }
    this.busy = true;
    this.classesService.join(code).subscribe({
      next: ({ _id }) => this.router.navigate(['/classes', _id]),
      error: (error) => {
        this.busy = false;
        this.joinError = this.sharedService.errorMessage(error);
      },
    });
  }

  create(input: ClassInput): void {
    this.createError = '';
    this.busy = true;
    this.classesService.create(input).subscribe({
      next: ({ _id }) => this.router.navigate(['/classes', _id, 'results']),
      error: (error) => {
        this.busy = false;
        this.createError = this.sharedService.errorMessage(error);
      },
    });
  }
}
