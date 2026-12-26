export abstract class Activity {
  protected _id: string;
  protected _timestamps!: Timestamps;
  protected _type!: ActivityType;
  protected _scores!: Score;
  protected _author!: string;
  protected _language!: SupportedLanguages;
  protected _task!: string;
  protected _font!: Font;
  protected _title!: string;
  protected _keywords!: string[];

  constructor({
    type,
    language,
    author,
    task,
    font,
    title,
    scores,
    _id,
  }: AbstractActivityConstructor) {
    this._id = _id;
    this._type = type;
    this._language = language;
    this._author = author;
    this._task = task;
    this._font = font;
    this._title = title;
    this._scores = scores;
  }

  get id(): string {
    return this._id;
  }
  set id(id: string) {
    if (this._id === null || this._id === undefined || this._id === '') {
      this._id = id;
    } else {
      throw new Error('ID already set');
    }
  }
  get type(): ActivityType {
    return this._type;
  }
  set type(type: ActivityType) {
    this._type = type;
  }
  get author(): string {
    return this._author;
  }
  set author(id: string) {
    this._author = id;
  }
  get task(): string {
    return this._task;
  }
  set task(task: string) {
    this._task = task;
  }
  get language(): SupportedLanguages {
    return this._language;
  }
  set language(language: SupportedLanguages) {
    this._language = language;
  }
  get title(): string {
    return this._title;
  }
  set title(title: string) {
    this._title = title;
  }
  get scores(): Score {
    return this._scores;
  }
  set scores({ timeToComplete, scorePerQuestion }: Score) {
    this._scores.timeToComplete = timeToComplete;
    this._scores.scorePerQuestion = scorePerQuestion;
  }
  get timestamps(): Timestamps {
    return this._timestamps;
  }
  set timestamps(timestamps: Timestamps) {
    this._timestamps = timestamps;
  }
  createTimestamps(date: Date) {
    if (this._timestamps.created === null) {
      this._timestamps.created = new Date(date);
    }
    this._timestamps.modified = new Date(date);
  }
  get font(): Font {
    return this._font;
  }
  set font({ display, author, year, work, reference }: Font) {
    this._font.display = display;
    this._font.author = author;
    this._font.year = year;
    this._font.work = work;
    this._font.reference = reference;
    if (this._font.author === '' || this._font.author === null) {
      this._font.display = false;
    }
  }
  get keywords(): string[] {
    return this._keywords;
  }
  set keywords(keywords: string[]) {
    this._keywords = keywords;
  }
  addKeyword(newKeyword: string) {
    this._keywords = Array.from(
      new Set([...this._keywords, newKeyword.toLowerCase()])
    );
  }
  removeKeyword(removedKeyword: string) {
    this._keywords = [...this._keywords].filter(
      (keyword) => keyword !== removedKeyword.toLowerCase()
    );
  }
}

export interface Timestamps {
  created: Date;
  modified: Date;
}

export interface Score {
  scorePerQuestion: number;
  timeToComplete: number;
}

export interface Font {
  display: boolean;
  author: string;
  year: number | null;
  work: string;
  reference: string;
}

export interface ActivityConstructor {
  _id: string;
  language: SupportedLanguages;
  task: string;
  font: Font;
  title: string;
  author: string;
  activityId?: string;
  scores: Score;
}

interface AbstractActivityConstructor extends ActivityConstructor {
  type: ActivityType;
}

export enum ActivityType {
  SELECT_TEXT = 'select_text',
  FILL_GAPS = 'fill_gaps',
  BEST_OPTION = 'best_option',
  INTRUDER_OPTION = 'intruder_option',
  CORRECT_TEXT = 'correct_text',
  ORDER_ELEMENTS = 'order_elements',
  ASSOCIATE_HEADLINES = 'associate_headlines',
  TRANSLATE_TEXT = 'translate_text',
  FLEXIVE_WORDS = 'flexive_words',
  REMOVE_SURPLUS_WORDS = 'remove_surplus_words',
  ADD_MISSING_WORDS = 'add_missing_words',
  TRANSFORM_ASPECT = 'transform_aspect',
}

/** The types that have a screen to play them. */
export const PLAYABLE_TYPES: string[] = [
  ActivityType.BEST_OPTION,
  ActivityType.SELECT_TEXT,
  ActivityType.TRANSFORM_ASPECT,
];

/** The types that have an editor. */
export const EDITABLE_TYPES: string[] = [
  ActivityType.BEST_OPTION,
  ActivityType.SELECT_TEXT,
  ActivityType.TRANSFORM_ASPECT,
];

export enum SupportedLanguages {
  ES = 'es',
  CA = 'ca',
  EN = 'en',
}

/** Who can play an activity. Without it, everybody. */
export enum Visibility {
  PUBLIC = 'public',
  /** Only the classes and the games of its author. */
  CLASSES = 'classes',
}

/** An activity as it comes in the lists, without its text nor its questions. */
export interface ListedActivity {
  _id: string;
  type: string;
  title: string;
  task: string;
  language: string;
  keywords?: string[];
  font?: Font;
  author?: string;
  /** Nothing when the account does not exist any more. */
  authorName?: string;
  visibility?: Visibility;
  /** Nothing when its author has not said it. */
  level?: string;
  variety?: string;
  /** How many times it has been finished. */
  plays?: number;
  /** How many people have it as a favourite, and if I do. */
  favourites?: number;
  favourite?: boolean;
  /** Nobody has used it for a long time: only its author sees it. */
  archived?: boolean;
  lastUse?: string;
  timestamps: Timestamps;
}

export interface CommonData {
  level: string;
  variety: string;
  title: string;
  task: string;
  language: SupportedLanguages;
  scores: Score;
}
