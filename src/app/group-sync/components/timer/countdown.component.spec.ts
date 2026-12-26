import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AddLeadingZeroPipe } from '../../pipes/addLeadingZero';
import { CountdownComponent } from './countdown.component';

describe('group-sync > components > CountdownComponent', () => {
  const remaining = (seconds: number) => {
    const component = new CountdownComponent();
    component.targetDate = new Date(Date.now() + seconds * 1000 + 500);
    component.updateTime();
    return component.remainingTime;
  };

  it('should split the remaining time', () => {
    const time = remaining(2 * 86400 + 3 * 3600 + 4 * 60 + 5);
    expect(time.days.value).toBe(2);
    expect(time.hours.value).toBe(3);
    expect(time.minutes.value).toBe(4);
    expect(time.seconds.value).toBe(5);
  });

  it('should show only the units that matter', () => {
    const shown = (seconds: number) =>
      Object.entries(remaining(seconds))
        .filter(([, { display }]) => display)
        .map(([unit]) => unit);
    expect(shown(2 * 86400)).toEqual(['days', 'hours']);
    expect(shown(2 * 3600)).toEqual(['hours', 'minutes']);
    expect(shown(90)).toEqual(['minutes', 'seconds']);
  });

  it('should not go below zero', () => {
    const { minutes, seconds } = remaining(-30);
    expect([minutes.value, seconds.value]).toEqual([0, 0]);
  });

  it('should stop counting when it is destroyed', () => {
    TestBed.configureTestingModule({
      declarations: [CountdownComponent, AddLeadingZeroPipe],
      schemas: [NO_ERRORS_SCHEMA],
    });
    const fixture = TestBed.createComponent(CountdownComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.counter$.closed).toBe(false);
    fixture.destroy();
    expect(fixture.componentInstance.counter$.closed).toBe(true);
  });
});
