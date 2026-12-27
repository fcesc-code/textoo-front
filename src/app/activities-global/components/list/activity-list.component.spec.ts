import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { ListedActivity } from 'src/app/activities-shared/models/Activity.dto';
import { AuthService } from 'src/app/auth/services/auth.service';
import { ActivitiesGlobalModule } from '../../activities-global.module';
import { ActivitiesGlobalService } from '../../services/activities-global.service';
import { ActivityListComponent } from './activity-list.component';

describe('activities-global > components > ActivityListComponent', () => {
  const service = jasmine.createSpyObj('ActivitiesGlobalService', [
    'setFavourite',
  ]);
  const activity = (changes: object) =>
    ({
      _id: 'a1',
      title: 'Els pronoms fèbles',
      task: 'Tria el pronom que toca',
      type: 'best_option',
      language: 'ca',
      keywords: ['gramàtica'],
      authorName: 'berta',
      plays: 1,
      favourites: 2,
      timestamps: { created: '2026-12-01T10:00:00.000Z' },
      ...changes,
    } as unknown as ListedActivity);
  const start = (
    activities: ListedActivity[],
    mode: 'play' | 'own' = 'play',
    token = 'token'
  ) => {
    TestBed.configureTestingModule({
      imports: [ActivitiesGlobalModule, RouterTestingModule],
    }).overrideProvider(ActivitiesGlobalService, { useValue: service });
    spyOn(TestBed.inject(AuthService), 'getToken').and.returnValue(token);
    const fixture = TestBed.createComponent(ActivityListComponent);
    fixture.componentInstance.activities = activities;
    fixture.componentInstance.mode = mode;
    const element = fixture.nativeElement as HTMLElement;
    const text = () => {
      fixture.detectChanges();
      return element.textContent!.replace(/\s+/g, ' ');
    };
    text();
    const press = (selector: string) => {
      element.querySelector<HTMLElement>(selector)!.click();
      fixture.detectChanges();
    };
    return { fixture, element, text, press };
  };

  beforeEach(() => localStorage.clear());
  afterAll(() => localStorage.clear());

  it('should say how each activity is', () => {
    const { text } = start([
      activity({ level: 'secondary', variety: 'ca-valencian' }),
    ]);
    for (const part of ['Català', 'Valencià', 'triar opció', 'Secundària', 'gramàtica', 'berta', 'jugada 1 vegada']) {
      expect(text()).toContain(part);
    }
  });

  it('should filter by the labels and by the author', () => {
    const { element, press, text } = start([
      activity({}),
      activity({ _id: 'a2', title: 'Colours', language: 'en', authorName: 'Biel' }),
    ]);
    press('[aria-label="Filtrar per Anglès"]');
    expect(element.querySelectorAll('.activity-title').length).toBe(1);
    expect(text()).toContain('Idioma: Anglès');
    press('#clearFilters');
    press('[aria-label="Filtrar per berta"]');
    expect(text()).not.toContain('Colours');
  });

  it('should put and take the star', () => {
    service.setFavourite.and.returnValue(of(undefined));
    const { element, press } = start([activity({ favourite: false })]);
    press('app-favourite button');
    expect(service.setFavourite).toHaveBeenCalledWith('a1', true);
    const star = element.querySelector('app-favourite button')!;
    expect(star.getAttribute('aria-pressed')).toBe('true');
    expect(star.textContent).toContain('3');
    press('app-favourite button');
    expect(service.setFavourite).toHaveBeenCalledWith('a1', false);
  });

  it('should show the stars to the visitors, without changing them', () => {
    const { element, text } = start([activity({})], 'play', '');
    expect(element.querySelector('app-favourite button')).toBeNull();
    expect(text()).toContain('2 persones la tenen com a preferida');
  });

  it('should tell the state of the own ones, and publish them again', () => {
    const old = activity({ archived: true, lastUse: '2025-01-02T10:00:00.000Z' });
    const { fixture, press, text } = start(
      [old, activity({ _id: 'a2', visibility: 'classes' })],
      'own'
    );
    expect(text()).toContain('Arxivada');
    expect(text()).toContain('Últim ús: 2/1/2025');
    expect(text()).toContain('Només per a les teves classes');
    const published = spyOn(fixture.componentInstance.published, 'emit');
    press('[aria-label^="Tornar a publicar"]');
    expect(published).toHaveBeenCalledOnceWith(old);
  });

  it('should be seen as a table too', () => {
    const { element, text } = start([activity({})]);
    const table = Array.from(element.querySelectorAll('button')).find((b) =>
      b.textContent!.includes('Taula')
    )!;
    table.click();
    expect(text()).toContain('Etiquetes');
    expect(element.querySelectorAll('tbody tr').length).toBe(1);
  });
});
