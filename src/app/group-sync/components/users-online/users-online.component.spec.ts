import { RouterTestingModule } from '@angular/router/testing';
import { SharedModule } from 'src/app/shared/shared.module';
import { TestBed } from '@angular/core/testing';
import { toPlayer } from '../../utils/game.utils';
import { UsersOnlineComponent } from './users-online.component';

describe('group-sync > components > UsersOnlineComponent', () => {
  it('should separate the players online from the others', () => {
    TestBed.configureTestingModule({
      declarations: [UsersOnlineComponent],
      imports: [SharedModule, RouterTestingModule],
    });
    const fixture = TestBed.createComponent(UsersOnlineComponent);
    const user = (name: string) => ({
      userId: name,
      userAlias: name,
      userAvatar: '',
    });
    fixture.componentInstance.players = [
      toPlayer(user('Anna'), true),
      toPlayer(user('Biel')),
    ];
    fixture.detectChanges();
    const [online, offline] = Array.from<HTMLElement>(
      fixture.nativeElement.querySelectorAll('ul')
    ).map((list) => list.textContent);
    expect(online).toContain('Anna');
    expect(online).not.toContain('Biel');
    expect(offline).toContain('Biel');
    expect(offline).not.toContain('Anna');
  });
});
