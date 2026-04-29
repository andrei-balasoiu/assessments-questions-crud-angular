import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Output,
  computed,
  effect,
  input,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TYPES, TYPE_BY_ID } from '../data';
import { OptionTemplate, Question, Section, Tweaks } from '../types';
import { IconComponent } from './icon.component';
import { TemplatePickerModalComponent } from './template-picker-modal.component';
import { ToggleComponent } from './toggle.component';

interface DrawerForm {
  text: string;
  desc: string;
  type: string;
  sectionId: string;
  info: boolean;
  attach: boolean;
  guide: boolean;
  compliance: boolean;
  guidelines: string;
  required: boolean;
  options: { id: number; text: string }[];
  min: number | string;
  max: number | string;
  accept: string;
  maxMb: number;
  maxFiles: number;
  position?: number;
}

@Component({
  selector: 'app-add-drawer',
  standalone: true,
  imports: [FormsModule, IconComponent, ToggleComponent, TemplatePickerModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="'scrim' + (open() ? ' open' : '')" (click)="closed.emit()"></div>
    <aside [class]="'drawer' + (open() ? ' open' : '')">
      <header>
        <div>
          <h2 class="ttl">{{ isEdit() ? 'Edit question' : 'Add question' }}</h2>
          <div class="sub">{{ subTitle() }}</div>
        </div>
        <span class="close" (click)="closed.emit()"><app-icon name="x" [size]="16" /></span>
      </header>

      <div class="body-scroll">
        <div class="field">
          <label>Group <span class="req">*</span></label>
          <select class="select" [ngModel]="form().sectionId" (ngModelChange)="upd('sectionId', $event); upd('position', undefined)">
            @for (s of sections(); track s.id) {
              <option [value]="s.id">{{ s.title }}</option>
            }
          </select>
          <span class="help">Where this question lives in the assessment.</span>
        </div>

        <div class="field">
          <label>Position</label>
          <select class="select" [ngModel]="form().position ?? lastPos() + 1" (ngModelChange)="upd('position', +$event)">
            @for (q of positionQs(); track q.id; let i = $index) {
              <option [value]="i + 1">Before {{ sectionIdx() }}.{{ i + 1 }}</option>
            }
            <option [value]="lastPos() + 1">At the end {{ sectionIdx() }}.{{ lastPos() + 1 }}</option>
          </select>
          <span class="help">Where this question appears within the section.</span>
        </div>

        <div class="field">
          <label>Question title <span class="req">*</span></label>
          <textarea class="textarea" placeholder="e.g. Take photo of the parking lot"
            [ngModel]="form().text" (ngModelChange)="upd('text', $event)"></textarea>
          <span class="help">Shown to the assessor at the top of the question card. Keep it action-led.</span>
        </div>

        <div class="field">
          <label>Question description</label>
          <textarea class="textarea" placeholder="e.g. Include the entire row of bays in the frame"
            [ngModel]="form().desc" (ngModelChange)="upd('desc', $event)" rows="2"></textarea>
          <span class="help">Optional body text under the question - clarifying instructions, examples, what to include.</span>
        </div>

        <div class="field">
          <label>Question type</label>
          @if (tweaks().iconsInTypePicker) {
            <div class="type-grid">
              @for (tt of types; track tt.id) {
                <button [class]="'type-card' + (form().type === tt.id ? ' on' : '')" (click)="pickType(tt.id)">
                  <span class="ic"><app-icon [name]="tt.icon" [size]="16" /></span>
                  <span>
                    <div class="lbl">{{ tt.label }}</div>
                    <div class="desc">{{ tt.desc }}</div>
                  </span>
                </button>
              }
            </div>
          } @else {
            <div class="type-pills">
              @for (tt of types; track tt.id) {
                <span [class]="'type-pill' + (form().type === tt.id ? ' on' : '')" (click)="pickType(tt.id)">
                  <app-icon [name]="tt.icon" [size]="12" />{{ tt.label }}
                </span>
              }
            </div>
          }
        </div>

        @if (needsRange()) {
          <div class="field-row">
            <div class="field">
              <label>Minimum value</label>
              <input class="input" type="number" [ngModel]="form().min" (ngModelChange)="upd('min', $event === '' ? '' : +$event)" />
            </div>
            <div class="field">
              <label>Maximum value</label>
              <input class="input" type="number" [ngModel]="form().max" (ngModelChange)="upd('max', $event === '' ? '' : +$event)" />
            </div>
          </div>
        }

        @if (needsOptions()) {
          <div class="field">
            <label>Answer options</label>
            <span class="help" style="margin-top: -4px; margin-bottom: 6px;">For Single select and Multi select questions only.</span>
            <div class="col" style="gap: 6px;">
              @for (o of form().options; track o.id; let i = $index) {
                <div class="row">
                  <span style="font: var(--cv-text-mono); color: var(--cv-fg-3); width: 22px;">{{ i + 1 }}.</span>
                  <input class="input"
                    [placeholder]="'Option ' + (i + 1)"
                    [ngModel]="o.text"
                    (ngModelChange)="updOpt(o.id, $event)" />
                  <span class="more" (click)="rmOpt(o.id)"><app-icon name="x" [size]="14" /></span>
                </div>
              }
              <div class="row" style="gap: 6px; align-self: flex-start;">
                <button class="btn sm ghost" (click)="addOpt()">
                  <app-icon name="plus" [size]="12" />Add option
                </button>
                <button class="btn sm ghost" (click)="tplOpen.set(true)">
                  <app-icon name="layout-template" [size]="12" />Choose template
                </button>
              </div>
            </div>
          </div>
        }

        <div class="field">
          <label>Additional settings</label>
          <div class="col" style="gap: 8px;">
            <div class="toggle-row">
              <div>
                <div class="tt">Allow additional info</div>
                <div class="ts">Assessor can add a free-form text note to their answer.</div>
              </div>
              <app-toggle [on]="form().info" (changed)="upd('info', $event)" />
            </div>
            <div class="toggle-row">
              <div>
                <div class="tt">Allow additional attachments</div>
                <div class="ts">Assessor can attach extra photos or files beyond the question type.</div>
              </div>
              <app-toggle [on]="form().attach" (changed)="upd('attach', $event)" />
            </div>
          </div>
        </div>
      </div>

      <footer>
        @if (isEdit()) {
          <button class="btn danger" style="margin-right: auto;"><app-icon name="trash-2" [size]="14" />Delete</button>
        }
        <button class="btn" (click)="closed.emit()">Cancel</button>
        <button class="btn primary" (click)="onSave()">
          <app-icon [name]="isEdit() ? 'save' : 'plus'" [size]="14" />
          {{ isEdit() ? 'Save changes' : 'Add question' }}
        </button>
      </footer>
    </aside>

    <app-template-picker-modal
      [open]="tplOpen()"
      (closed)="tplOpen.set(false)"
      (picked)="onTemplatePicked($event)"
    />
  `,
})
export class AddDrawerComponent {
  readonly open = input<boolean>(false);
  readonly initial = input<Question | null>(null);
  readonly sections = input<Section[]>([]);
  readonly defaultSectionId = input<string | null>(null);
  readonly tweaks = input.required<Tweaks>();

  @Output() readonly closed = new EventEmitter<void>();
  @Output() readonly saved = new EventEmitter<{ form: Question; originalSectionId: string | undefined; originalId: string | undefined }>();

  readonly types = TYPES;
  readonly tplOpen = signal(false);
  readonly form = signal<DrawerForm>(this.makeEmpty());

  constructor() {
    effect(() => {
      if (this.open()) {
        const init = this.initial();
        const secs = this.sections();
        this.form.set({
          text: init?.text || '',
          desc: init?.desc || '',
          type: init?.type || 'photo',
          sectionId: init?.sectionId || this.defaultSectionId() || secs[0]?.id || '',
          info: init?.info ?? true,
          attach: init?.attach ?? false,
          guide: init?.guide ?? false,
          compliance: init?.compliance ?? false,
          guidelines: init?.guidelines || '',
          required: init?.required ?? true,
          options: init?.options
            ? init.options.map((t, i) => ({ id: i + 1, text: t }))
            : [{ id: 1, text: '' }, { id: 2, text: '' }],
          min: init?.min ?? 1,
          max: init?.max ?? 10,
          accept: init?.accept || '.pdf,.jpg,.png',
          maxMb: init?.maxMb ?? 25,
          maxFiles: init?.maxFiles ?? 1,
          position: undefined,
        });
      }
    });
  }

  private makeEmpty(): DrawerForm {
    return {
      text: '', desc: '', type: 'photo', sectionId: '',
      info: true, attach: false, guide: false, compliance: false,
      guidelines: '', required: true,
      options: [{ id: 1, text: '' }, { id: 2, text: '' }],
      min: 1, max: 10,
      accept: '.pdf,.jpg,.png', maxMb: 25, maxFiles: 1,
    };
  }

  readonly isEdit = computed(() => !!this.initial()?.id);
  readonly needsOptions = computed(() => this.form().type === 'select' || this.form().type === 'multi');
  readonly needsRange = computed(() => this.form().type === 'slider');

  readonly subTitle = computed(() => {
    const init = this.initial();
    if (!init) return 'New question for this template draft';
    return `Question ${init.idx} · ${(init.text || '').slice(0, 50)}…`;
  });

  readonly currentSection = computed(() => this.sections().find(s => s.id === this.form().sectionId));
  readonly sectionIdx = computed(() => {
    const i = this.sections().findIndex(s => s.id === this.form().sectionId);
    return i >= 0 ? i + 1 : 1;
  });
  readonly positionQs = computed(() => {
    const sec = this.currentSection();
    const init = this.initial();
    return (sec?.questions || []).filter(q => !init || q.id !== init.id);
  });
  readonly lastPos = computed(() => this.positionQs().length);

  upd<K extends keyof DrawerForm>(k: K, v: DrawerForm[K]): void {
    this.form.update(f => ({ ...f, [k]: v }));
  }

  updOpt(id: number, text: string): void {
    this.form.update(f => ({ ...f, options: f.options.map(o => (o.id === id ? { ...o, text } : o)) }));
  }
  rmOpt(id: number): void {
    this.form.update(f => ({ ...f, options: f.options.filter(o => o.id !== id) }));
  }
  addOpt(): void {
    this.form.update(f => ({ ...f, options: [...f.options, { id: Date.now(), text: '' }] }));
  }

  pickType(id: string): void {
    if (id === 'select' || id === 'multi') {
      this.form.update(f => {
        const hasYN = f.options?.[0]?.text === 'Yes' && f.options?.[1]?.text === 'No';
        return {
          ...f,
          type: id,
          options: hasYN || (f.options?.length || 0) < 2 ? [{ id: 1, text: '' }, { id: 2, text: '' }] : f.options,
        };
      });
    } else {
      this.upd('type', id);
    }
  }

  onTemplatePicked(tpl: OptionTemplate): void {
    this.form.update(f => ({
      ...f,
      options: tpl.options.map((t, i) => ({ id: Date.now() + i, text: t })),
    }));
  }

  onSave(): void {
    const f = this.form();
    const out: Question = {
      id: this.initial()?.id || '',
      text: f.text,
      desc: f.desc,
      type: f.type,
      sectionId: f.sectionId,
      info: f.info,
      attach: f.attach,
      guide: f.guide,
      compliance: f.compliance,
      guidelines: f.guidelines,
      required: f.required,
      options: f.options.map(o => o.text).filter(Boolean),
      min: typeof f.min === 'number' ? f.min : undefined,
      max: typeof f.max === 'number' ? f.max : undefined,
      accept: f.accept,
      maxMb: f.maxMb,
      maxFiles: f.maxFiles,
      position: f.position,
    };
    this.saved.emit({ form: out, originalSectionId: this.initial()?.sectionId, originalId: this.initial()?.id });
  }
}
