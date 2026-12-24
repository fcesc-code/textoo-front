import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { UserService } from 'src/app/user/services/user.service';
import { InvitePlayerComponent } from './invite-player.component';

describe('group-sync > components > InvitePlayerComponent', () => {
  let component: InvitePlayerComponent;
  let fixture: ComponentFixture<InvitePlayerComponent>;
  const USERS = ['anna', 'biel', 'carla'].map((id) => ({
    _id: id,
    alias: id,
    avatar: '',
  }));
  const ids = (list: { userId: string }[]) => list.map((user) => user.userId);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InvitePlayerComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: UserService, useValue: { getAllUsers: () => of(USERS) } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(InvitePlayerComponent);
    component = fixture.componentInstance;
  });

  it('should list as uninvited only those who are not in the game', () => {
    component.players = [{ userId: 'biel', userAlias: '', userAvatar: '' }];
    fixture.detectChanges();
    expect(ids(component.uninvitedUsers)).toEqual(['anna', 'carla']);
  });

  it('should invite and uninvite, telling the new list each time', () => {
    fixture.detectChanges();
    const lists: string[][] = [];
    component.invitePlayersResponse.subscribe((list) => lists.push(ids(list)));
    component.inviteUser(component.users[0]);
    component.inviteUser(component.users[1]);
    component.uninviteUser(component.users[0]);
    expect(lists).toEqual([['anna'], ['anna', 'biel'], ['biel']]);
    expect(ids(component.uninvitedUsers)).toEqual(['carla', 'anna']);
  });

  it('should not lose users after inviting all and starting again', () => {
    fixture.detectChanges();
    component.inviteAll();
    component.uninviteUser(component.users[0]);
    component.reset();
    component.inviteUser(component.users[2]);
    expect(ids(component.players)).toEqual(['carla']);
    expect(ids(component.uninvitedUsers)).toEqual(['anna', 'biel']);
    expect(component.users.length).toBe(3);
  });
});
