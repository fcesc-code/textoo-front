import { ListedActivity } from 'src/app/activities-shared/models/Activity.dto';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivitiesGlobalModule } from '../../activities-global.module';
import { ActivityFiltersComponent } from './activity-filters.component';

describe('activities-global > components > ActivityFiltersComponent', () => {
  let fixture: ComponentFixture<ActivityFiltersComponent>;
  let component: ActivityFiltersComponent;
  const activity = (
    title: string,
    type: string,
    language: string,
    keywords: string[]
  ) =>
    ({
      title,
      type,
      language,
      keywords,
      font: { author: 'Mercè' },
    } as ListedActivity);
  const ACTIVITIES = [
    activity('Els pronoms fèbles', 'best_option', 'ca', ['Gramàtica']),
    activity('Els animals', 'select_text', 'ca', ['natura', 'gramàtica ']),
    activity('The animals', 'select_text', 'en', ['natura']),
  ];
  const titles = () => component.shown.map(({ title }) => title);
  const start = (query: object, remember: boolean) => {
    TestBed.configureTestingModule({
      imports: [ActivitiesGlobalModule, RouterTestingModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap(query) } },
        },
      ],
    });
    fixture = TestBed.createComponent(ActivityFiltersComponent);
    component = fixture.componentInstance;
    component.activities = ACTIVITIES;
    component.remember = remember;
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('should search without accents, in any order of the words', () => {
    const element = start({}, false);
    const search = element.querySelector<HTMLInputElement>('#filterSearch')!;
    search.value = 'FEBLES pronoms';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(titles()).toEqual(['Els pronoms fèbles']);
    expect(element.querySelector('[role=status]')!.textContent).toContain(
      'de 3'
    );
    component.form.controls.search.setValue('merce');
    expect(titles().length).toBe(3);
  });

  it('should combine the filters and remove them all', () => {
    const element = start({}, false);
    component.set('keyword', 'natura');
    expect(titles().length).toBe(2);
    component.set('language', 'CA');
    expect(titles()).toEqual(['Els animals']);
    component.set('type', 'best_option');
    expect(titles()).toEqual([]);
    fixture.detectChanges();
    element.querySelector<HTMLElement>('#clearFilters')!.click();
    fixture.detectChanges();
    expect(titles().length).toBe(3);
    expect(element.querySelector('#clearFilters')).toBeNull();
  });

  it('should find those of an author, also with the search', () => {
    const element = start({}, false);
    expect(element.querySelector('#filterAuthor')).toBeNull();
    component.activities = ACTIVITIES.map((activity, index) => ({
      ...activity,
      authorName: ['berta', 'Biel', undefined][index],
    }));
    fixture.detectChanges();
    expect(component.authors).toEqual(['berta', 'Biel']);
    component.set('author', 'Biel');
    expect(titles()).toEqual(['Els animals']);
    component.clear();
    component.form.controls.search.setValue('berta');
    expect(titles()).toEqual(['Els pronoms fèbles']);
  });

  it('should offer each value once', () => {
    start({}, false);
    expect(component.keywords.length).toBe(2);
    expect(component.languages).toEqual(['ca', 'en']);
    component.set('keyword', ' GRAMATICA');
    expect(component.keywords).toContain(component.form.value.keyword!);
    expect(titles().length).toBe(2);
  });

  it('should keep the filters in the address', () => {
    start({ type: 'select_text' }, true);
    const navigate = spyOn(TestBed.inject(Router), 'navigate');
    expect(titles().length).toBe(2);
    component.set('language', 'en');
    expect(titles()).toEqual(['The animals']);
    expect(navigate.calls.mostRecent().args[1]!.queryParams).toEqual({
      type: 'select_text',
      language: 'en',
    });
  });
});
