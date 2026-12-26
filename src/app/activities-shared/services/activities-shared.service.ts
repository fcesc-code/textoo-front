import { Injectable } from '@angular/core';
import { catchError, Observable, switchMap, of, throwError } from 'rxjs';
import {
  ActivityType,
  Timestamps,
} from 'src/app/activities-shared/models/Activity.dto';
import { ActivityBestOption } from '../../activity-best-option/models/ActivityBestOption.dto';
import { ActivitySelectText } from '../../activity-select-text/models/ActivitySelectText.dto';
import { ActivityTransformAspect } from '../models/ActivityTransformAspect.dto';
import { API_CONTROLLERS, API_URL } from 'src/routes/API_ROUTES';
import { HttpClient } from '@angular/common/http';
import { Failure, SharedService } from 'src/app/shared/services/shared.service';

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

  getActivityById(id: string): Observable<any> {
    return this.get(id);
  }

  /** The whole activity: to correct what was answered, or to edit it. */
  getSolutions(id: string): Observable<any> {
    return this.get(`${id}/solutions`);
  }

  private get(path: string): Observable<any> {
    return this.http
      .get<any>(`${this.API}/${path}`)
      .pipe(
        catchError(this.sharedService.handleError),
        switchMap((activity) =>
          activity
            ? of(activity)
            : throwError(() => ({ status: 404, message: 'Not found' }))
        )
      );
  }

  createActivity(type: string, activity: object): Observable<any> {
    return this.http
      .post<any>(this.address(type), activity)
      .pipe(catchError(this.sharedService.handleError));
  }

  updateActivity(type: string, id: string, changes: object): Observable<any> {
    return this.http
      .put<any>(`${this.address(type)}/${id}`, changes)
      .pipe(catchError(this.sharedService.handleError));
  }

  deleteActivity(type: string, id: string): Observable<any> {
    return this.http
      .delete<any>(`${this.address(type)}/${id}`)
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
      ? "Aquesta activitat no existeix o s'ha esborrat."
      : this.sharedService.errorMessage(failure);
  }

  initializeActivity(
    activity: any
  ): ActivityBestOption | ActivitySelectText | ActivityTransformAspect {
    switch (activity.type) {
      case ActivityType.BEST_OPTION:
        this.currentActivity = new ActivityBestOption({ ...activity });
        break;
      case ActivityType.SELECT_TEXT:
        this.currentActivity = new ActivitySelectText({ ...activity });
        break;
      case ActivityType.TRANSFORM_ASPECT:
        this.currentActivity = new ActivityTransformAspect({ ...activity });
        break;
    }
    return this.currentActivity;
  }

  new(activity: any) {
    return {
      bestOption(): ActivityBestOption {
        return new ActivityBestOption(activity);
      },
      selectText(): ActivitySelectText {
        return new ActivitySelectText(activity);
      },
      transformAspect(): ActivityTransformAspect {
        return new ActivityTransformAspect(activity);
      },
    };
  }

  generateTiemstamps(): Timestamps {
    return {
      created: new Date(),
      modified: new Date(),
    };
  }
}
