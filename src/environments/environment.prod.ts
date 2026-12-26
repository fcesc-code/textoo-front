import { FIREBASE_CONFIG } from './firebase.config';

export const environment = {
  api: 'https://europe-west1-textoo-backend.cloudfunctions.net/api',
  firebase: FIREBASE_CONFIG,
  firestoreEmulator: null as { host: string; port: number } | null,
  production: true,
};
