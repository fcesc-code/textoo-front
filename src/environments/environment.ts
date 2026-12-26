import { FIREBASE_CONFIG } from './firebase.config';
// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  // The one of this computer, to never develop with the real data.
  api: 'http://localhost:3000',
  firebase: FIREBASE_CONFIG,
  // The games of this computer: `npm run firestore` starts it.
  firestoreEmulator: { host: '127.0.0.1', port: 8085 } as { host: string; port: number } | null,
  production: false,
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
