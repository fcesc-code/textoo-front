import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { FormControl } from '@angular/forms';
import { ActivitiesGlobalService } from 'src/app/activities-global/services/activities-global.service';
import { AuthService } from 'src/app/auth/services/auth.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { plain } from 'src/app/shared/utils/plain';

interface Choice {
  _id: string;
  title: string;
  type: string;
  author?: string;
  keywords?: string[];
}

/** To choose the activities of a class among all of them. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-class-activities',
  templateUrl: './class-activities.component.html',
})
export class ClassActivitiesComponent implements OnInit {
  @Input() chosen: string[] = [];
  @Input() saving = false;
  @Input() error = '';
  @Output() chosenChange = new EventEmitter<string[]>();
  @Output() closed = new EventEmitter<void>();
  readonly search = new FormControl('', { nonNullable: true });
  selected = new Set<string>();
  activities: Choice[] = [];
  me = '';
  loadError = '';

  constructor(
    private activitiesService: ActivitiesGlobalService,
    private authService: AuthService,
    private sharedService: SharedService
  ) {}

  ngOnInit(): void {
    this.selected = new Set(this.chosen);
    this.me = this.authService.getUser().userId ?? '';
    // First those that are already in the class, and then the own ones.
    const rank = ({ _id, author }: Choice) =>
      this.chosen.includes(_id) ? 0 : author === this.me ? 1 : 2;
    this.activitiesService.getActivitiesToTeach(this.me).subscribe({
      next: (activities: Choice[]) =>
        (this.activities = [...activities].sort(
          (a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title, 'ca')
        )),
      error: (error) =>
        (this.loadError = this.sharedService.errorMessage(error)),
    });
  }

  get shown(): Choice[] {
    const wanted = plain(this.search.value.trim());
    return this.activities.filter(({ title, keywords = [] }) =>
      plain([title, ...keywords].join(' ')).includes(wanted)
    );
  }

  toggle(id: string): void {
    if (!this.selected.delete(id)) this.selected.add(id);
  }

  submit(event: Event): void {
    event.preventDefault();
    this.chosenChange.emit([...this.selected]);
  }
}
