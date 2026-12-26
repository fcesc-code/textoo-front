import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ListedActivity } from 'src/app/activities-shared/models/Activity.dto';
import { ListToolsComponent } from 'src/app/shared/components/lists/list-tools.component';
import { TagKind, tagName } from 'src/app/shared/constants/tags';

interface Tag {
  kind: TagKind;
  value: string;
}

/** What an activity is about. Each label filters the list by it. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-activity-tags',
  template: `
    <ul class="flex flex-wrap items-center gap-x-3 gap-y-2">
      @for (tag of tags; track tag.kind + tag.value) {
        <li>
          <button
            type="button"
            class="underline-offset-4 hover:underline"
            [attr.aria-label]="'Filtrar per ' + nameOf(tag)"
            (click)="list.add(tag.kind, tag.value)"
          >
            <app-tag
              [kind]="tag.kind"
              [value]="tag.value"
              [words]="tag.kind === 'keyword' ? list.words : []"
            ></app-tag>
          </button>
        </li>
      }
    </ul>
  `,
})
export class ActivityTagsComponent {
  @Input({ required: true }) activity!: ListedActivity;
  @Input({ required: true }) list!: ListToolsComponent<ListedActivity>;

  get tags(): Tag[] {
    const { language, variety, type, level, keywords = [] } = this.activity;
    const one = (kind: TagKind, value?: string): Tag[] =>
      value ? [{ kind, value }] : [];
    return [
      ...one('language', language),
      ...one('variety', variety),
      ...one('type', type),
      ...one('level', level),
      ...[...new Set(keywords)].flatMap((value) => one('keyword', value)),
    ];
  }

  nameOf({ kind, value }: Tag): string {
    return tagName(kind, value);
  }
}
