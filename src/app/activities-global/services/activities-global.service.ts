import { Injectable } from '@angular/core';
import { catchError, map, Observable } from 'rxjs';
import { PLAYABLE_TYPES } from 'src/app/activities-shared/models/Activity.dto';
import { API_ROUTES, API_CONTROLLERS } from 'src/routes/API_ROUTES';
import { HttpClient } from '@angular/common/http';
import { SharedService } from 'src/app/shared/services/shared.service';

const onlyPlayable = (activities: any[]): any[] =>
  activities.filter(({ type }) => PLAYABLE_TYPES.includes(type));

@Injectable({
  providedIn: 'root',
})
export class ActivitiesGlobalService {
  API: string;
  constructor(private http: HttpClient, private sharedService: SharedService) {
    this.API = `${API_ROUTES.production}/${API_CONTROLLERS.activities}`;
  }
  getAllActivities(): Observable<any> {
    return this.http
      .get<any>(`${this.API}/all`)
      .pipe(map(onlyPlayable), catchError(this.sharedService.handleError));
  }

  getAllActivitiesByUserId(id: string): Observable<any> {
    return this.http
      .get<any>(`${this.API}/byUser/${id}`)
      .pipe(map(onlyPlayable), catchError(this.sharedService.handleError));
  }
}
