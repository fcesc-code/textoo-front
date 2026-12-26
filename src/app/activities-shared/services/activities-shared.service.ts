import { Injectable } from '@angular/core';
import { catchError, Observable, switchMap, of, throwError } from 'rxjs';
import { ActivityType } from 'src/app/activities-shared/models/Activity.dto';
import {
  ActivityBestOption,
  ActivityBestOptionConstructor,
} from '../../activity-best-option/models/ActivityBestOption.dto';
import {
  ActivitySelectText,
  ActivitySelectTextConstructor,
} from '../../activity-select-text/models/ActivitySelectText.dto';
import {
  ActivityTransformAspect,
  ActivityTransformAspectConstructor,
} from '../models/ActivityTransformAspect.dto';
import { API_CONTROLLERS, API_URL } from 'src/routes/API_ROUTES';
import { HttpClient } from '@angular/common/http';
import { Failure, SharedService } from 'src/app/shared/services/shared.service';

/** An activity as it comes from the API. Each type has its own answers. */
export type ReceivedActivity = { type: ActivityType } & (
  | ActivityBestOptionConstructor
  | ActivitySelectTextConstructor
  | ActivityTransformAspectConstructor
);

/** What the API answers when an activity is saved. */
export interface SavedActivity {
  message: string;
  activity: ReceivedActivity;
}

@Injectable({
  providedIn: 'root',
})
export class ActivitiesSharedService {
  API: string;
  currentActivity!:
    | ActivityBestOption
    | ActivitySelectText
    | ActivityTransformAspect;

  constructor(private http: HttpClient, private sharedService: SharedService) {
    this.API = `${API_URL}/${API_CONTROLLERS.activities}`;
  }

  /** Who asks for it knows its type, because each one has its own page. */
  getActivityById<T = ReceivedActivity>(id: string): Observable<T> {
    return this.get<T>(id);
  }

  /** The whole activity: to correct what was answered, or to edit it. */
  getSolutions<T = ReceivedActivity>(id: string): Observable<T> {
    return this.get<T>(`${id}/solutions`);
  }

  private get<T>(path: string): Observable<T> {
    return this.http
      .get<T | null>(`${this.API}/${path}`)
      .pipe(
        catchError(this.sharedService.handleError),
        switchMap((activity) =>
          activity
            ? of(activity)
            : throwError(() => ({ status: 404, message: 'Not found' }))
        )
      );
  }

  createActivity(type: string, activity: object): Observable<SavedActivity> {
    return this.http
      .post<SavedActivity>(this.address(type), activity)
      .pipe(catchError(this.sharedService.handleError));
  }

  updateActivity(
    type: string,
    id: string,
    changes: object
  ): Observable<SavedActivity> {
    return this.http
      .put<SavedActivity>(`${this.address(type)}/${id}`, changes)
      .pipe(catchError(this.sharedService.handleError));
  }

  deleteActivity(type: string, id: string): Observable<SavedActivity> {
    return this.http
      .delete<SavedActivity>(`${this.address(type)}/${id}`)
      .pipe(catchError(this.sharedService.handleError));
  }

  /** Each type has its own address, such as best-option-activities. */
  private address(type: string): string {
    return `${this.API}/${type.replace(/_/g, '-')}-activities`;
  }

  /** Why an activity can not be opened. */
  openingError(failure: Failure): string {
    // The server answers 400 when the id is not even possible.
    return [400, 404].includes(failure?.status)
      ? "Aquesta activitat no existeix, s'ha esborrat o només és per a una classe. Si hi ets, entra amb el teu compte."
      : this.sharedService.errorMessage(failure);
  }

  initializeActivity(
    activity: ReceivedActivity
  ): ActivityBestOption | ActivitySelectText | ActivityTransformAspect {
    switch (activity.type) {
      case ActivityType.BEST_OPTION:
        this.currentActivity = new ActivityBestOption(
          activity as ActivityBestOptionConstructor
        );
        break;
      case ActivityType.SELECT_TEXT:
        this.currentActivity = new ActivitySelectText(
          activity as ActivitySelectTextConstructor
        );
        break;
      case ActivityType.TRANSFORM_ASPECT:
        this.currentActivity = new ActivityTransformAspect(
          activity as ActivityTransformAspectConstructor
        );
        break;
    }
    return this.currentActivity;
  }
}
