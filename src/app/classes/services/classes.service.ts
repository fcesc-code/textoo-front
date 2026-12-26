import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable } from 'rxjs';
import { SharedService } from 'src/app/shared/services/shared.service';
import { API_CONTROLLERS, API_URL } from 'src/routes/API_ROUTES';
import {
  AttendedClass,
  ClassGame,
  ClassesList,
  StudentProgress,
  TaughtClass,
} from '../models/class.dto';

interface ClassName {
  _id: string;
  name: string;
}

@Injectable({ providedIn: 'root' })
export class ClassesService {
  private API = `${API_URL}/${API_CONTROLLERS.classes}`;

  constructor(private http: HttpClient, private sharedService: SharedService) {}

  list(): Observable<ClassesList> {
    return this.request('GET', '');
  }

  create(name: string): Observable<ClassName> {
    return this.request('POST', '', { name });
  }

  join(code: string): Observable<ClassName> {
    return this.request('POST', '/join', { code });
  }

  asStudent(id: string): Observable<AttendedClass> {
    return this.request('GET', `/${id}`);
  }

  leave(id: string): Observable<void> {
    return this.request('DELETE', `/${id}/members/me`);
  }

  asTeacher(id: string): Observable<TaughtClass> {
    return this.request('GET', `/${id}/results`);
  }

  student(id: string, user: string): Observable<StudentProgress> {
    return this.request('GET', `/${id}/results/${user}`);
  }

  rename(id: string, name: string): Observable<void> {
    return this.request('PUT', `/${id}`, { name });
  }

  setActivities(id: string, activities: string[]): Observable<void> {
    return this.request('PUT', `/${id}/activities`, { activities });
  }

  removeStudent(id: string, user: string): Observable<void> {
    return this.request('DELETE', `/${id}/members/${user}`);
  }

  delete(id: string): Observable<void> {
    return this.request('DELETE', `/${id}`);
  }

  games(id: string): Observable<ClassGame[]> {
    return this.http
      .get<ClassGame[]>(`${API_URL}/${API_CONTROLLERS.games}/class/${id}`)
      .pipe(catchError(this.sharedService.handleError));
  }

  private request<T>(
    method: string,
    path: string,
    body?: object
  ): Observable<T> {
    return this.http
      .request<T>(method, this.API + path, { body })
      .pipe(catchError(this.sharedService.handleError));
  }
}
