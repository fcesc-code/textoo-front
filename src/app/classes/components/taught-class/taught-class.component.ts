import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { filter, Observable, switchMap } from 'rxjs';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { Student, TaughtClass } from '../../models/class.dto';
import { ClassesService } from '../../services/classes.service';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-taught-class',
  templateUrl: './taught-class.component.html',
})
export class TaughtClassComponent implements OnInit {
  data: TaughtClass | null = null;
  error = '';
  activitiesError = '';
  settingsError = '';
  copied = '';
  renamed = '';
  busy = false;
  choosing = false;
  chosen: string[] = [];
  readonly name = new FormControl('', { nonNullable: true });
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
    this.load();
  }

  async copy(): Promise<void> {
    const { origin } = window.location;
    const link = `${origin}/classes?code=${this.data?.code}`;
    try {
      await navigator.clipboard.writeText(link);
      this.copied = 'Enllaç copiat.';
    } catch {
      // Some browsers do not let it.
      this.copied = link;
    }
  }

  setActivities(activities: string[]): void {
    this.activitiesError = '';
    this.busy = true;
    this.classesService.setActivities(this.id, activities).subscribe({
      next: () => {
        this.busy = false;
        this.choosing = false;
        this.load();
      },
      error: (error) => {
        this.busy = false;
        this.activitiesError = this.sharedService.errorMessage(error);
      },
    });
  }

  removeStudent({ user, alias }: Student): void {
    this.ask(
      `Vols treure ${alias} de la classe?`,
      'Deixaràs de veure els seus resultats. Amb el codi hi podria tornar a entrar.',
      'Treure',
      this.classesService.removeStudent(this.id, user)
    ).subscribe({
      next: () => this.load(),
      error: (error) => (this.error = this.sharedService.errorMessage(error)),
    });
  }

  rename(event: Event): void {
    event.preventDefault();
    this.renamed = '';
    this.settingsError = '';
    const name = this.name.value.trim();
    if (name.length < 2) {
      this.settingsError = 'Posa-hi un nom de dues lletres com a mínim.';
      return;
    }
    this.busy = true;
    this.classesService.rename(this.id, name).subscribe({
      next: () => {
        this.busy = false;
        this.renamed = 'Nom desat.';
        this.data!.name = name;
      },
      error: (error) => {
        this.busy = false;
        this.settingsError = this.sharedService.errorMessage(error);
      },
    });
  }

  remove(): void {
    this.ask(
      `Vols esborrar «${this.data?.name}»?`,
      'No es pot desfer. Els alumnes conserven el seu progrés i les activitats no s’esborren.',
      'Esborrar',
      this.classesService.delete(this.id)
    ).subscribe({
      next: () => this.router.navigate(['/classes/teaching']),
      error: (error) =>
        (this.settingsError = this.sharedService.errorMessage(error)),
    });
  }

  private ask(
    title: string,
    text: string,
    yes: string,
    action: Observable<void>
  ): Observable<void> {
    return this.confirmService.ask({ title, text, yes, no: 'Cancel·lar' }).pipe(
      filter((sure) => sure),
      switchMap(() => action)
    );
  }

  private load(): void {
    this.error = '';
    this.classesService.asTeacher(this.id).subscribe({
      next: (data) => {
        this.data = data;
        this.chosen = data.activities.map(({ activity }) => activity);
        this.name.setValue(data.name);
      },
      error: (error) => (this.error = this.sharedService.errorMessage(error)),
    });
  }
}
