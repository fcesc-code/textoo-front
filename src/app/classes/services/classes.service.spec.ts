import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ClassesService } from './classes.service';

describe('classes > services > ClassesService', () => {
  it('should ask the API for each thing', () => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    const service = TestBed.inject(ClassesService);
    const http = TestBed.inject(HttpTestingController);
    const INPUT = {
      name: '3r',
      subject: 'Català',
      course: '2026-2027',
      country: 'ES',
    };
    const CASES: [any, string, string, any?][] = [
      [service.list(), 'GET', ''],
      [service.create(INPUT), 'POST', '', INPUT],
      [service.join('ABC234'), 'POST', '/join', { code: 'ABC234' }],
      [service.asStudent('1'), 'GET', '/1'],
      [service.leave('1'), 'DELETE', '/1/members/me'],
      [service.asTeacher('1'), 'GET', '/1/results'],
      [service.student('1', '2'), 'GET', '/1/results/2'],
      [service.update('1', INPUT), 'PUT', '/1', INPUT],
      [service.report('1'), 'GET', '/1/report'],
      [
        service.setActivities('1', ['a', 'b'], ['a']),
        'PUT',
        '/1/activities',
        { activities: ['a', 'b'], gradable: ['a'] },
      ],
      [service.removeStudent('1', '2'), 'DELETE', '/1/members/2'],
      [service.delete('1'), 'DELETE', '/1'],
    ];
    for (const [asked, method, path, body = null] of CASES) {
      asked.subscribe();
      const { request } = http.expectOne((r) => r.method === method);
      expect(request.url.split('/classes')[1]).toBe(path);
      expect(request.body ?? null).toEqual(body);
    }
    service.games('1').subscribe();
    http.expectOne((r) => r.url.endsWith('/games/class/1'));
    service.setGameGradable('ABC234', true).subscribe();
    const { request } = http.expectOne((r) =>
      r.url.endsWith('/games/ABC234/gradable')
    );
    expect(request.body).toEqual({ gradable: true });
    http.verify();
  });
});
