import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import {
  MOCK_ACTIVITY_BEST_OPTION,
  MOCK_ACTIVITY_SELECT_TEXT,
} from 'mockdata/activity.mock';
import { NEVER, of, throwError } from 'rxjs';
import { ActivitiesGlobalModule } from '../../activities-global.module';
import { ActivitiesGlobalService } from '../../services/activities-global.service';
import { MosaicComponent } from './mosaic.component';

describe('activities-global > components > mosaic > mosaicComponent', () => {
  const service = jasmine.createSpyObj('ActivitiesGlobalService', [
    'getAllActivities',
  ]);
  const page = (activities: any) => {
    service.getAllActivities.and.returnValue(activities);
    TestBed.configureTestingModule({
      imports: [ActivitiesGlobalModule, RouterTestingModule],
    }).overrideProvider(ActivitiesGlobalService, { useValue: service });
    const fixture = TestBed.createComponent(MosaicComponent);
    fixture.detectChanges();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  };
  const ALL = [MOCK_ACTIVITY_BEST_OPTION, MOCK_ACTIVITY_SELECT_TEXT];

  it('should link to each activity', () => {
    const { element } = page(of(ALL));
    const links = Array.from(element.querySelectorAll('h2 a'), (link) =>
      link.getAttribute('href')
    );
    expect(links).toEqual(
      ALL.map(({ type, _id }) => `/activity/${type}/play/${_id}`)
    );
  });

  it('should filter with the tags of an activity', () => {
    const { fixture, element } = page(of(ALL));
    element
      .querySelector<HTMLElement>('[aria-label="Filtrar per triar opció"]')!
      .click();
    fixture.detectChanges();
    expect(element.querySelectorAll('h2').length).toBe(1);
    const select = element.querySelector<HTMLSelectElement>('#filterType')!;
    expect(select.value).toBe('best_option');
  });

  it('should say that it is loading, or why it cannot', () => {
    expect(page(NEVER).element.textContent).toContain('arribant les dades');
    TestBed.resetTestingModule();
    const { element } = page(throwError(() => ({ status: 0, message: '' })));
    expect(element.querySelector('[role=alert]')!.textContent).toContain(
      'connectar'
    );
  });
});
