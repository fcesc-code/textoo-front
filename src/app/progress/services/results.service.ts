import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable } from 'rxjs';
import { SharedService } from 'src/app/shared/services/shared.service';
import { API_CONTROLLERS, API_ROUTES } from 'src/routes/API_ROUTES';

/** What was answered. The server corrects it again to save it. */
export interface PlayedActivity {
  activityId: string;
  seconds: number;
  game: boolean;
  choices?: { question: string; option: number }[];
  selections?: { start: number; end: number }[];
}

@Injectable({ providedIn: 'root' })
export class ResultsService {
  private API = `${API_ROUTES.production}/${API_CONTROLLERS.results}`;

  constructor(private http: HttpClient, private sharedService: SharedService) {}

  save(played: PlayedActivity): Observable<unknown> {
    return this.http
      .post(this.API, played)
      .pipe(catchError(this.sharedService.handleError));
  }
}
