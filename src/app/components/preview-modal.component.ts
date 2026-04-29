import { ChangeDetectionStrategy, Component, EventEmitter, Output, computed, input } from '@angular/core';
import { Question, Section, SinglePreview } from '../types';
import { IconComponent } from './icon.component';
import { PreviewQuestionComponent } from './preview-question.component';

@Component({
  selector: 'app-preview-modal',
  standalone: true,
  imports: [IconComponent, PreviewQuestionComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="'scrim' + (open() ? ' open' : '')" (click)="closed.emit()" style="z-index: 65;"></div>
    <div [class]="'modal' + (open() ? ' open' : '')" [style.width.px]="single() ? 640 : 760">
      <header>
        <div>
          <h3>{{ headerTitle() }}</h3>
          <div class="sub">{{ headerSub() }}</div>
        </div>
        <span class="close" (click)="closed.emit()"><app-icon name="x" [size]="16" /></span>
      </header>

      <div class="mbody">
        @if (single(); as s) {
          <div class="assessor-card">
            <div class="ac-head">
              <div>
                <div class="ac-num">Q {{ s.q.idx }}</div>
                <div class="ac-q">{{ s.q.text }}</div>
              </div>
              <div class="ac-actions">
                <span class="ac-actbtn" title="Compliant"><app-icon name="check-circle" [size]="14" /></span>
                <span class="ac-actbtn" title="N/A"><app-icon name="minus-circle" [size]="14" /></span>
                <span class="ac-actbtn" title="More"><app-icon name="more-vertical" [size]="14" /></span>
              </div>
            </div>
            <app-preview-question [form]="singleForm()" [hideTitle]="true" />
          </div>
        } @else {
          @for (sec of sections(); track sec.id; let secI = $index) {
            <div style="margin-bottom: 18px;">
              <div style="font: var(--cv-text-eyebrow); letter-spacing: .08em; text-transform: uppercase; color: var(--cv-fg-3); margin-bottom: 10px;">
                {{ sec.title }}
              </div>
              <div style="display: flex; flex-direction: column; gap: 12px;">
                @for (q of sec.questions.slice(0, 3); track q.id; let qi = $index) {
                  <div class="assessor-card">
                    <div class="ac-head">
                      <div>
                        <div class="ac-num">Q {{ secI + 1 }}.{{ qi + 1 }}</div>
                        <div class="ac-q">{{ q.text }}</div>
                      </div>
                      <div class="ac-actions">
                        <span class="ac-actbtn" title="Compliant"><app-icon name="check-circle" [size]="14" /></span>
                        <span class="ac-actbtn" title="N/A"><app-icon name="minus-circle" [size]="14" /></span>
                        <span class="ac-actbtn" title="More"><app-icon name="more-vertical" [size]="14" /></span>
                      </div>
                    </div>
                    <app-preview-question [form]="qForm(q)" [hideTitle]="true" />
                    <div class="ac-meta">
                      @if (q.info) { <span class="mi"><app-icon name="message-square" [size]="12" />Additional info</span> }
                      @if (q.attach) { <span class="mi"><app-icon name="paperclip" [size]="12" />Attachments</span> }
                    </div>
                  </div>
                }
                @if (sec.questions.length > 3) {
                  <div style="font: var(--cv-text-small); color: var(--cv-fg-3); text-align: center; padding: 4px;">
                    + {{ sec.questions.length - 3 }} more in this section
                  </div>
                }
              </div>
            </div>
          }
        }
      </div>

      <footer>
        <button class="btn" (click)="closed.emit()">Close preview</button>
        @if (single()) {
          <button class="btn primary" (click)="onEdit()">
            <app-icon name="pencil" [size]="14" />Edit question
          </button>
        } @else {
          <button class="btn primary"><app-icon name="upload-cloud" [size]="14" />Publish v3</button>
        }
      </footer>
    </div>
  `,
})
export class PreviewModalComponent {
  readonly open = input<boolean>(false);
  readonly sections = input<Section[]>([]);
  readonly single = input<SinglePreview | null>(null);

  @Output() readonly closed = new EventEmitter<void>();
  @Output() readonly editRequested = new EventEmitter<{ qid: string; sectionId: string }>();

  readonly headerTitle = computed(() => {
    const s = this.single();
    return s ? `Preview · question ${s.q.idx}` : 'Preview · assessor view';
  });

  readonly headerSub = computed(() => {
    const s = this.single();
    return s
      ? `How this question appears to an auditor in “${s.section.title}”`
      : 'How questions look to a body shop assessor in progress';
  });

  readonly singleForm = computed(() => {
    const s = this.single();
    if (!s) return { text: '', type: '' };
    return { ...s.q, options: s.q.options || [] };
  });

  qForm(q: Question) {
    return { ...q, options: q.options || [] };
  }

  onEdit(): void {
    const s = this.single();
    if (s) {
      this.closed.emit();
      this.editRequested.emit({ qid: s.q.id, sectionId: s.section.id });
    }
  }
}
