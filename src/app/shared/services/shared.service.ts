import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';

/** What is known about a request that failed. */
export interface Failure {
  /** 0 when there was no answer. */
  status: number;
  message: string;
}

const DONE: Record<string, string> = {
  loginFeedback: 'Hola de nou!',
  registerFeedback: 'Compte creat.',
  profileFeedback: 'Canvis desats.',
};

const BY_STATUS: Record<number, string> = {
  0: "No s'ha pogut connectar amb el servidor. Comprova la connexió i torna-ho a provar.",
  400: 'Hi ha alguna dada que no és correcta. Revisa-les i torna-ho a provar.',
  401: 'El correu o la clau no són correctes.',
  403: 'No tens permís per fer això.',
  404: 'No hem trobat el que buscaves.',
  429: "Has fet massa intents. Espera't una estona i torna-ho a provar.",
};

@Injectable({
  providedIn: 'root',
})
export class SharedService {
  private lastToast = 0;

  async managementToast(
    element: string,
    validRequest: boolean,
    failure?: Failure | null
  ): Promise<void> {
    const toastMsg = document.getElementById(element);
    if (!toastMsg) return;

    const toast = ++this.lastToast;
    toastMsg.className = `show ${validRequest ? 'requestOk' : 'requestKo'}`;
    toastMsg.textContent = validRequest
      ? DONE[element] || 'Fet.'
      : this.errorMessage(failure);

    await this.wait(validRequest ? 1500 : 6000);
    // A newer message has its own time.
    if (toast === this.lastToast) {
      toastMsg.className = toastMsg.className.replace('show', '');
    }
  }

  /** What to tell a person about a request that failed. */
  errorMessage(failure?: Partial<Failure> | null): string {
    const { status = -1, message = '' } = failure || {};
    if (/email already exists/i.test(message)) {
      return 'Ja hi ha un compte amb aquest correu.';
    }
    if (/alias already exists/i.test(message)) {
      return 'Aquest àlies ja el fa servir una altra persona.';
    }
    if (/current password is not correct/i.test(message)) {
      return 'La clau actual no és correcta.';
    }
    if (/new password is the current one/i.test(message)) {
      return "La clau nova és la mateixa que l'actual.";
    }
    if (/class not found/i.test(message)) {
      return "No hem trobat la classe. Si tens un codi, comprova que sigui aquest.";
    }
    if (/class is yours/i.test(message)) {
      return 'Aquesta classe és teva: els altres hi entren amb el codi.';
    }
    if (/class is full/i.test(message)) return 'La classe és plena.';
    if (/too many classes/i.test(message)) {
      return "Tens massa classes. Esborra'n alguna abans de crear-ne més.";
    }
    if (/game not found/i.test(message)) {
      return 'Aquesta partida no existeix. Revisa el codi.';
    }
    if (/game is full/i.test(message)) return 'La partida és plena.';
    if (/has to start later/i.test(message)) {
      return "L'hora d'inici ja ha passat.";
    }
    if (/does not accept answers/i.test(message)) {
      return "La partida no accepta respostes: ja s'ha acabat o encara no ha començat.";
    }
    if (/in a game with this activity/i.test(message)) {
      return "Estàs en una partida amb aquesta activitat. En podràs veure les solucions quan s'acabi.";
    }
    if (/is a game with this activity/i.test(message)) {
      return "S'està jugant una partida amb aquesta activitat. Entra amb el teu compte per veure'n les solucions.";
    }
    return (
      BY_STATUS[status] ||
      "Alguna cosa ha fallat. Torna-ho a provar d'aquí a una estona."
    );
  }

  errorLog(error: unknown): void {
    console.error(error);
  }

  async wait(ms: number) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms);
    });
  }

  /** Keeps the reason that the server gives, if there is one. */
  handleError(error: HttpErrorResponse | Error): Observable<never> {
    const { status = -1, error: body } = error as Partial<HttpErrorResponse>;
    const reason = body?.message ?? error.message;
    const failure: Failure = { status, message: String(reason) };
    return throwError(() => failure);
  }
}
