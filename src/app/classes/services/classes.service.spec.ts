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
    const CASES: [any, string, string, any?][] = [
      [service.list(), 'GET', ''],
      [service.create('3r'), 'POST', '', { name: '3r' }],
      [service.join('ABC234'), 'POST', '/join', { code: 'ABC234' }],
      [service.asStudent('1'), 'GET', '/1'],
      [service.leave('1'), 'DELETE', '/1/members/me'],
      [service.asTeacher('1'), 'GET', '/1/results'],
      [service.student('1', '2'), 'GET', '/1/results/2'],
      [service.rename('1', '4t'), 'PUT', '/1', { name: '4t' }],
      [
        service.setActivities('1', ['a']),
        'PUT',
        '/1/activities',
        { activities: ['a'] },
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
    http.verify();
  });
});
