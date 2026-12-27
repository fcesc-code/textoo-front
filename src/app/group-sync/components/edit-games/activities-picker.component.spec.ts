import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import {
  MOCK_ACTIVITY_BEST_OPTION,
  MOCK_ACTIVITY_SELECT_TEXT,
} from 'mockdata/activity.mock';
import { of } from 'rxjs';
import { ActivitiesGlobalModule } from 'src/app/activities-global/activities-global.module';
import { ActivitiesGlobalService } from 'src/app/activities-global/services/activities-global.service';
import { ActivitiesPickerComponent } from './activities-picker.component';

describe('group-sync > components > edit-games > activitiesPickerComponent', () => {
  let fixture: ComponentFixture<ActivitiesPickerComponent>;
  let picked: jasmine.Spy;
  const ALL = [MOCK_ACTIVITY_BEST_OPTION, MOCK_ACTIVITY_SELECT_TEXT];
  const titles = () => {
    fixture.detectChanges();
    const all = fixture.nativeElement.querySelectorAll('h3, .activity-title');
    return Array.from<Element, string>(all, (h) =>
      h.textContent!.trim()
    ).sort();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ActivitiesPickerComponent],
      imports: [ActivitiesGlobalModule, RouterTestingModule],
    }).overrideProvider(ActivitiesGlobalService, {
      useValue: { getActivitiesToTeach: () => of(ALL) },
    });
    fixture = TestBed.createComponent(ActivitiesPickerComponent);
    picked = spyOn(fixture.componentInstance.pickedActivity, 'emit');
    fixture.detectChanges();
  });

  it('should pick one of the activities', () => {
    expect(titles()).toEqual(ALL.map(({ title }) => title).sort());
    const { _id: id, title } = ALL[1];
    fixture.nativeElement
      .querySelector(`[aria-label="Triar ${title}"]`)
      .click();
    expect(picked).toHaveBeenCalledOnceWith({ id, title });
  });

  it('should show only the one of the game, and let change it', () => {
    fixture.componentInstance.selectedActivity = ALL[1]._id;
    fixture.changeDetectorRef.markForCheck();
    expect(titles()).toEqual([ALL[1].title]);
    fixture.nativeElement.querySelector('#changeActivity').click();
    expect(picked).toHaveBeenCalledOnceWith({ id: '', title: '' });
  });
});
