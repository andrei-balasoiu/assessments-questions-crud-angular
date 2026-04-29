import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Output,
  computed,
  input,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TYPES } from '../data';
import { OptionTemplate, Question, Section } from '../types';
import { IconComponent } from './icon.component';
import { PreviewQuestionComponent } from './preview-question.component';
import { TemplatePickerModalComponent } from './template-picker-modal.component';

interface InlineForm {
  text: string;
  desc: string;
  type: string;
  sectionId: string;
  info: boolean;
  attach: boolean;
  guide: boolean;
  compliance: boolean;
  guidelines: string;
  options: string[];
  min: number | string;
  max: number | string;
  accept: string;
  maxMb: number;
  maxFiles: number;
  position?: number;
}

@Component({
  selector: 'app-inline-editor',
  standalone: true,
  imports: [FormsModule, IconComponent, PreviewQuestionComponent, TemplatePickerModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="inline-editor">
      <div class="col">
        <div class="ie-head">
          <span class="ie-eyebrow">
            <app-icon name="pencil" [size]="12" />{{ isEdit() ? 'Editing question ' + initial()?.idx : 'New question' }}
          </span>
          <span class="muted" style="font: var(--cv-text-small);">Changes save to draft v3</span>
        </div>

        <div class="field-row">
          <div class="field">
            <label>Section</label>
            <select class="select" [ngModel]="form().sectionId" (ngModelChange)="upd('sectionId', $event); upd('position', undefined)">
              @for (s of sections(); track s.id) {
                <option [value]="s.id">{{ s.title }}</option>
              }
            </select>
          </div>
          <div class="field">
            <label>Position</label>
            <select class="select" [ngModel]="form().position ?? lastPos() + 1" (ngModelChange)="upd('position', +$event)">
              @for (q of positionQs(); track q.id; let i = $index) {
                <option [value]="i + 1">Before {{ sectionIdx() }}.{{ i + 1 }}</option>
              }
              <option [value]="lastPos() + 1">At the end {{ sectionIdx() }}.{{ lastPos() + 1 }}</option>
            </select>
          </div>
        </div>

        <div class="field">
          <label>Question title <span class="req">*</span></label>
          <textarea class="textarea" autofocus placeholder="e.g. Take photo of the parking lot"
            [ngModel]="form().text" (ngModelChange)="upd('text', $event)"></textarea>
        </div>

        <div class="field">
          <label>Question description</label>
          <textarea class="textarea" placeholder="e.g. Include the entire row of bays in the frame"
            [ngModel]="form().desc" (ngModelChange)="upd('desc', $event)" rows="2"></textarea>
        </div>

        <div class="field">
          <label>Type</label>
          <div class="type-grid three">
            @for (tt of types; track tt.id) {
              <button [class]="'type-card' + (form().type === tt.id ? ' on' : '')" (click)="pickType(tt.id)">
                <span class="ic"><app-icon [name]="tt.icon" [size]="16" /></span>
                <span><div class="lbl">{{ tt.label }}</div></span>
              </button>
            }
          </div>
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
            <span class="help" style="margin-top: -4px; margin-bottom: 6px; font: var(--cv-text-small); color: var(--cv-fg-3);">For Single select and Multi select questions only.</span>
            <div class="col" style="gap: 6px;">
              @for (o of form().options; track $index; let i = $index) {
                <div class="row">
                  <span style="font: var(--cv-text-mono); color: var(--cv-fg-3); width: 22px;">{{ i + 1 }}.</span>
                  <input class="input"
                    [placeholder]="'Option ' + (i + 1)"
                    [ngModel]="o"
                    (ngModelChange)="updOpt(i, $event)" />
                  <span class="more" (click)="rmOpt(i)"><app-icon name="x" [size]="14" /></span>
                </div>
              }
              <div class="row" style="gap: 6px; align-self: flex-start;">
                <button class="btn sm ghost" (click)="addOpt()"><app-icon name="plus" [size]="12" />Add option</button>
                <button class="btn sm ghost" (click)="tplOpen.set(true)"><app-icon name="layout-template" [size]="12" />Choose template</button>
              </div>
            </div>
          </div>
        }

        <div class="field">
          <label>Flags</label>
          <div class="flag-row">
            <span [class]="'flag-pill' + (form().info ? ' on' : '')" (click)="upd('info', !form().info)">
              <app-icon name="message-square" [size]="12" />Additional info
            </span>
            <span [class]="'flag-pill' + (form().attach ? ' on' : '')" (click)="upd('attach', !form().attach)">
              <app-icon name="paperclip" [size]="12" />Additional attachments
            </span>
          </div>
        </div>

        <div class="ie-actions">
          @if (isEdit()) {
            <button class="btn danger sm" style="margin-right: auto;"><app-icon name="trash-2" [size]="12" />Delete</button>
          }
          <button class="btn sm" (click)="cancelled.emit()">Cancel</button>
          <button class="btn primary sm" (click)="onSave()">
            <app-icon [name]="isEdit() ? 'save' : 'plus'" [size]="12" />{{ isEdit() ? 'Save changes' : 'Add question' }}
          </button>
        </div>
      </div>

      <div class="preview-pane">
        <div class="pp-eye"><app-icon name="eye" [size]="12" />Live preview · assessor view</div>
        <app-preview-question [form]="form()" />
      </div>
    </div>

    <app-template-picker-modal
      [open]="tplOpen()"
      (closed)="tplOpen.set(false)"
      (picked)="onTemplatePicked($event)"
    />
  `,
})
export class InlineEditorComponent {
  readonly initial = input<Question | null>(null);
  readonly sectionId = input.required<string>();
  readonly sections = input<Section[]>([]);

  @Output() readonly cancelled = new EventEmitter<void>();
  @Output() readonly saved = new EventEmitter<Question>();

  readonly types = TYPES;
  readonly tplOpen = signal(false);
  readonly form = signal<InlineForm>(this.initialForm());

  readonly isEdit = computed(() => !!this.initial());
  readonly needsOptions = computed(() => this.form().type === 'select' || this.form().type === 'multi');
  readonly needsRange = computed(() => this.form().type === 'slider');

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

  private initialForm(): InlineForm {
    const init = this.initial();
    return {
      text: init?.text || '',
      desc: init?.desc || '',
      type: init?.type || 'photo',
      sectionId: init?.sectionId || this.sectionId(),
      info: init?.info ?? true,
      attach: init?.attach ?? false,
      guide: init?.guide ?? false,
      compliance: init?.compliance ?? false,
      guidelines: init?.guidelines || '',
      options: init?.options || ['', ''],
      min: init?.min ?? 1,
      max: init?.max ?? 10,
      accept: init?.accept || '.pdf,.jpg,.png',
      maxMb: init?.maxMb ?? 25,
      maxFiles: init?.maxFiles ?? 1,
    };
  }

  upd<K extends keyof InlineForm>(k: K, v: InlineForm[K]): void {
    this.form.update(f => ({ ...f, [k]: v }));
  }

  updOpt(i: number, text: string): void {
    this.form.update(f => ({ ...f, options: f.options.map((x, j) => (j === i ? text : x)) }));
  }
  rmOpt(i: number): void {
    this.form.update(f => ({ ...f, options: f.options.filter((_, j) => j !== i) }));
  }
  addOpt(): void {
    this.form.update(f => ({ ...f, options: [...f.options, ''] }));
  }

  pickType(id: string): void {
    if (id === 'select' || id === 'multi') {
      this.form.update(f => ({
        ...f,
        type: id,
        options:
          f.options && f.options.length >= 2 && f.options[0] !== 'Yes' ? f.options : ['', ''],
      }));
    } else {
      this.upd('type', id);
    }
  }

  onTemplatePicked(tpl: OptionTemplate): void {
    this.upd('options', [...tpl.options]);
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
      options: (f.options || []).filter(Boolean),
      min: typeof f.min === 'number' ? f.min : undefined,
      max: typeof f.max === 'number' ? f.max : undefined,
      accept: f.accept,
      maxMb: f.maxMb,
      maxFiles: f.maxFiles,
      position: f.position,
    };
    this.saved.emit(out);
  }
}
