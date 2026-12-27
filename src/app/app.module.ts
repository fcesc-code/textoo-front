/* angular modules */
import {
  HTTP_INTERCEPTORS,
  provideHttpClient,
  withInterceptorsFromDi,
} from '@angular/common/http';
import {
  ErrorHandler,
  inject,
  NgModule,
  provideAppInitializer,
  provideZoneChangeDetection, LOCALE_ID } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import ca from '@angular/common/locales/ca';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing.module';
/* settings */
import { environment } from '../environments/environment';
/* firebase */
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import {
  connectFirestoreEmulator,
  getFirestore,
  provideFirestore,
} from '@angular/fire/firestore';
/* Service worker module */
import { ServiceWorkerModule } from '@angular/service-worker';
/* ngrx modules */
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { appReducers } from './app.reducer';
import { appEffectsArray } from './app.effects';
/* custom modules */
import { ActivitiesGlobalModule } from 'src/app/activities-global/activities-global.module';
import { AuthModule } from 'src/app/auth/auth.module';
import { SharedModule } from 'src/app/shared/shared.module';
/* components */
import { AppComponent } from './app.component';
/* material global modules */
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatIconModule } from '@angular/material/icon';
/* global services */
import { AuthInterceptorService } from 'src/app/auth/services/auth-interceptor.service';
import { TitleStrategy } from '@angular/router';
import { PageTitleStrategy } from 'src/app/shared/services/page-title.strategy';
import { SiteErrorHandler } from 'src/app/shared/services/site-error-handler';
import { UpdateService } from 'src/app/shared/services/update.service';
/* globals and indexes */

registerLocaleData(ca);

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ServiceWorkerModule.register('ngsw-worker.js', {
      enabled: environment.production,
      // Register the ServiceWorker as soon as the app is stable
      // or after 30 seconds (whichever comes first).
      registrationStrategy: 'registerWhenStable:30000',
    }),
    ReactiveFormsModule,
    SharedModule,
    AuthModule,
    ActivitiesGlobalModule,
    StoreModule.forRoot(appReducers),
    EffectsModule.forRoot(appEffectsArray),
    StoreDevtoolsModule.instrument({
      maxAge: 25,
      logOnly: environment.production,
    }),
    MatProgressSpinnerModule,
    MatSidenavModule,
    MatToolbarModule,
    MatIconModule,
  ],
  providers: [
    { provide: LOCALE_ID, useValue: 'ca' },
    {
      provide: MAT_FORM_FIELD_DEFAULT_OPTIONS,
      useValue: { appearance: 'outline' },
    },
    provideZoneChangeDetection(),
    { provide: ErrorHandler, useClass: SiteErrorHandler },
    { provide: TitleStrategy, useExisting: PageTitleStrategy },
    provideAppInitializer(() => inject(UpdateService).start()),
    provideHttpClient(withInterceptorsFromDi()),
    provideFirebaseApp(() => initializeApp(environment.firebase)),
    provideFirestore(() => {
      const db = getFirestore();
      const emulator = environment.firestoreEmulator;
      if (emulator) connectFirestoreEmulator(db, emulator.host, emulator.port);
      return db;
    }),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptorService,
      multi: true,
    },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
