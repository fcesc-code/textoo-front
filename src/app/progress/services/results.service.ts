import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable } from 'rxjs';
import {
  MyProgress,
  StudentsActivity,
  StudentsResults,
} from 'src/app/progress/models/progress.dto';
import { SharedService } from 'src/app/shared/services/shared.service';
import { API_CONTROLLERS, API_URL } from 'src/routes/API_ROUTES';

/** What was answered. The server corrects it again to save it. */
export interface PlayedActivity {
  activityId: string;
  seconds: number;
  game: boolean;
  choices?: { question: string; option: number }[];
  texts?: { question: string; text: string }[];
  selections?: { start: number; end: number }[];
}

@Injectable({ providedIn: 'root' })
export class ResultsService {
  private API = `${API_URL}/${API_CONTROLLERS.results}`;

  constructor(private http: HttpClient, private sharedService: SharedService) {}

  save(played: PlayedActivity): Observable<unknown> {
    return this.http
      .post(this.API, played)
      .pipe(catchError(this.sharedService.handleError));
  }

  /** Of some languages, or of all of them. */
  mine(languages: string[] = []): Observable<MyProgress> {
    const query = languages.map((l) => `language=${encodeURIComponent(l)}`);
    const filter = query.length ? `?${query.join('&')}` : '';
    return this.get<MyProgress>(`me${filter}`);
  }

  ofStudents(days: number): Observable<StudentsResults> {
    return this.get<StudentsResults>(`authored?days=${days}`);
  }

  ofActivity(id: string, days: number): Observable<StudentsActivity> {
    return this.get<StudentsActivity>(`authored/${id}?days=${days}`);
  }

  private get<T>(path: string): Observable<T> {
    return this.http
      .get<T>(`${this.API}/${path}`)
      .pipe(catchError(this.sharedService.handleError));
  }
}
