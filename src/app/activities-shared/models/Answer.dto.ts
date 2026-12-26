export class Answer {
  protected _total: number;
  protected _correct: number;
  protected _incorrect: number;
  protected _unanswered: number;
  protected _penalty: number;
  protected _time: number;
  protected _maxTime: number;
  protected _pointsPerQuestion: number;
  protected _activityId: string;
  protected _userId: string;
  protected _answers: AnswerOption[];
  protected _created: Date;

  constructor({
    total,
    correct,
    incorrect,
    unanswered,
    penalty,
    pointsPerQuestion,
    activityId,
    userId,
    answers,
    time,
    maxTime,
  }: AnswerConstructor) {
    this._total = total;
    this._correct = correct;
    this._incorrect = incorrect;
    this._unanswered = unanswered ?? total - correct - incorrect;
    this._penalty = penalty ?? 0;
    this._time = time ? time : 0;
    this._maxTime = maxTime ? maxTime : 0;
    this._pointsPerQuestion = pointsPerQuestion === 0 ? 1 : pointsPerQuestion;
    this._activityId = activityId;
    this._userId = userId;
    this._answers = answers;
    this._created = new Date();
  }

  get scores(): AnswerScores {
    const answered = this._correct + this._incorrect;
    // More than the total when there are mistakes out of the questions.
    const all = answered + this._unanswered;
    return {
      questions: {
        total: this._total,
        correct: this._correct,
        incorrect: this._incorrect,
        answered,
        unanswered: this._unanswered,
      },
      rates: {
        answered: answered / all,
        correct: this._correct / all,
        incorrect: this._incorrect / all,
      },
      points: {
        total: this.round(this._pointsPerQuestion * this.net),
        lost: this.round(
          this._pointsPerQuestion * (this._correct - this.net)
        ),
        maxPoints: this._pointsPerQuestion * this._total,
        percent: this.net / this._total,
      },
      reference: {
        activityId: this._activityId,
        userId: this._userId,
        scoreCreated: this._created,
      },
    };
  }

  /** Without what the mistakes take away, but never less than nothing. */
  private get net(): number {
    return Math.max(0, this._correct - this._penalty);
  }

  private round(points: number): number {
    return Math.round(points * 100) / 100;
  }

  get basicData(): AnswerConstructor {
    return {
      total: this._total,
      correct: this._correct,
      incorrect: this._incorrect,
      unanswered: this._unanswered,
      penalty: this._penalty,
      pointsPerQuestion: this._pointsPerQuestion,
      activityId: this._activityId,
      userId: this._userId,
      answers: this._answers,
      time: this._time,
      maxTime: this._maxTime,
    };
  }

  get time(): AnswerTime {
    return {
      time: {
        total: this._time,
        maxTime: this._maxTime,
        percent: this._time === 0 ? 0 : this._time / this._maxTime,
      },
      reference: {
        activityId: this._activityId,
        userId: this._userId,
        scoreCreated: this._created,
      },
    };
  }

  get insights(): AnswerInsights {
    return {
      insights: {
        correct: this._answers.filter((answer) => answer.value === 'correct'),
        incorrect: this._answers.filter(
          (answer) => answer.value === 'incorrect'
        ),
        unanswered: this._answers.filter(
          (answer) => answer.value === 'unanswered'
        ),
      },
      reference: {
        activityId: this._activityId,
        userId: this._userId,
        scoreCreated: this._created,
      },
    };
  }
}

export interface AnswerScores {
  questions: {
    total: number;
    correct: number;
    incorrect: number;
    unanswered: number;
    answered: number;
  };
  rates: {
    answered: number;
    correct: number;
    incorrect: number;
  };
  points: {
    total: number;
    /** What the mistakes have taken away. */
    lost: number;
    maxPoints: number;
    percent: number;
  };
  reference: {
    activityId: string;
    userId: string;
    scoreCreated: Date;
  };
}

export interface AnswerTime {
  time: {
    total: number;
    maxTime: number;
    percent: number;
  };
  reference: {
    activityId: string;
    userId: string;
    scoreCreated: Date;
  };
}

export interface AnswerInsights {
  insights: {
    correct: AnswerOption[];
    incorrect: AnswerOption[];
    unanswered: AnswerOption[];
  };
  reference: {
    activityId: string;
    userId: string;
    scoreCreated: Date;
  };
}

export interface AnswerConstructor {
  total: number;
  correct: number;
  incorrect: number;
  /** The rest of the total when it is not given. */
  unanswered?: number;
  /** How many right answers the mistakes take away. */
  penalty?: number;
  time?: number;
  maxTime?: number;
  pointsPerQuestion: number;
  activityId: string;
  userId: string;
  answers: AnswerOption[];
}

export interface AnswerOption {
  id: string;
  selected: string;
  value: AnswerType;
  position?: {
    start: number;
    end: number;
  };
}

export enum AnswerType {
  CORRECT = 'correct',
  INCORRECT = 'incorrect',
  UNANSWERED = 'unanswered',
}
