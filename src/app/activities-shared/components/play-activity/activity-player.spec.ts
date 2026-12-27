import { Component } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { ActivitiesSharedService } from '../../services/activities-shared.service';
import { ActivityPlayer, wayBack } from './activity-player';

@Component({ standalone: true, template: '' })
class PlayerComponent extends ActivityPlayer {
  answered = false;
  protected readAnswers() {
    return this.whatWasPlayed('1');
  }
  protected correct(): void {}
  protected hasAnswers(): boolean {
    return this.answered;
  }
}

describe('activities-shared > components > ActivityPlayer', () => {
  let player: PlayerComponent;
  let ask: jasmine.Spy;
  const leave = () => {
    let answer = false;
    player.canLeave().subscribe((sure) => (answer = sure));
    return answer;
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    spyOn(
      TestBed.inject(ActivitiesSharedService),
      'getSolutions'
    ).and.returnValue(of({}));
    player = TestBed.createComponent(PlayerComponent).componentInstance;
    ask = spyOn(TestBed.inject(ConfirmService), 'ask').and.returnValue(
      of(false)
    );
  });

  it('should ask before losing the answers, and only then', () => {
    expect(leave()).toBeTrue();
    player.answered = true;
    expect(leave()).toBeFalse();
    ask.and.returnValue(of(true));
    expect(leave()).toBeTrue();
    ask.calls.reset();
    player.getResults();
    expect(leave()).toBeTrue();
    expect(ask).not.toHaveBeenCalled();
  });

  it('should ask also before closing the tab', () => {
    const close = () => {
      const event = new Event('beforeunload', { cancelable: true });
      // Not sent to the window: it would stop the browser of the tests.
      player.askBeforeClosing(event);
      return event.defaultPrevented;
    };
    expect(close()).toBeFalse();
    player.answered = true;
    expect(close()).toBeTrue();
  });

  it('should finish only what is started', () => {
    player.finish();
    expect(player.completed).toBeFalse();
    player.answered = true;
    player.finish();
    expect(player.completed).toBeTrue();
  });

  it('should go back to the class, if it comes from one', () => {
    expect(wayBack('1').path).toEqual(['/classes', '1']);
    expect(wayBack(null).path).toEqual(['/home']);
  });
});
