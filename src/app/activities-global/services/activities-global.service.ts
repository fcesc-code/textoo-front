import { Injectable } from '@angular/core';
import { catchError, forkJoin, map, Observable } from 'rxjs';
import {
  ListedActivity,
  PLAYABLE_TYPES,
  Visibility,
} from 'src/app/activities-shared/models/Activity.dto';
import { API_CONTROLLERS, API_URL } from 'src/routes/API_ROUTES';
import { HttpClient } from '@angular/common/http';
import { SharedService } from 'src/app/shared/services/shared.service';

const onlyPlayable = (activities: ListedActivity[]): ListedActivity[] =>
  activities.filter(({ type }) => PLAYABLE_TYPES.includes(type));

@Injectable({
  providedIn: 'root',
})
export class ActivitiesGlobalService {
  API: string;
  constructor(private http: HttpClient, private sharedService: SharedService) {
    this.API = `${API_URL}/${API_CONTROLLERS.activities}`;
  }
  getAllActivities(): Observable<ListedActivity[]> {
    return this.http
      .get<ListedActivity[]>(`${this.API}/all`)
      .pipe(map(onlyPlayable), catchError(this.sharedService.handleError));
  }

  /** For classes and games: also the own ones that are not for everybody. */
  getActivitiesToTeach(userId: string): Observable<ListedActivity[]> {
    return forkJoin([
      this.getAllActivitiesByUserId(userId),
      this.getAllActivities(),
    ]).pipe(
      map(([own, all]) => [
        ...own.filter(
          ({ visibility, archived }) =>
            visibility === Visibility.CLASSES && !archived
        ),
        ...all,
      ])
    );
  }

  setFavourite(id: string, favourite: boolean): Observable<void> {
    return this.http
      .request<void>(favourite ? 'PUT' : 'DELETE', `${this.API}/${id}/favourite`)
      .pipe(catchError(this.sharedService.handleError));
  }

  /** The archived ones are seen again. */
  publish(id: string): Observable<void> {
    return this.http
      .put<void>(`${this.API}/${id}/publish`, {})
      .pipe(catchError(this.sharedService.handleError));
  }

  getAllActivitiesByUserId(id: string): Observable<ListedActivity[]> {
    return this.http
      .get<ListedActivity[]>(`${this.API}/byUser/${id}`)
      .pipe(map(onlyPlayable), catchError(this.sharedService.handleError));
  }
}
