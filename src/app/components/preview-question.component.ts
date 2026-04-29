import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TYPE_BY_ID } from '../data';
import { IconComponent } from './icon.component';
import { PreviewSelectComponent } from './preview-select.component';

interface PreviewForm {
  text?: string;
  desc?: string;
  type?: string;
  info?: boolean;
  attach?: boolean;
  min?: number | string;
  max?: number | string;
  options?: string[] | { id: number; text: string }[];
}

@Component({
  selector: 'app-preview-question',
  standalone: true,
  imports: [IconComponent, PreviewSelectComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="preview-q">
      @if (!hideTitle()) {
        <div class="pq-ttl">{{ form().text || 'Your question text will appear here' }}</div>
      }
      @if (form().desc) {
        <div class="pq-desc">{{ form().desc }}</div>
      }

      @switch (form().type) {
        @case ('photo') {
          <div class="pq-drop"><strong>Drag and drop photos or browse</strong>Accept: .jpg, .png, .heic - Max size: 50MB</div>
        }
        @case ('video') {
          <div class="pq-drop"><strong>Drag and drop a video clip or browse</strong>Accept: .mp4, .mov - Max size: 500MB</div>
        }
        @case ('file') {
          <div class="pq-drop"><strong>Drag and drop files or browse</strong>Accept: .pdf, .xls, .docx, .csv - Max size: 25MB</div>
        }
        @case ('configfile') {
          <div class="pq-drop"><strong>Drag and drop photos, video clips or files</strong>Photos (.jpg, .png, .heic), videos (.mp4, .mov), and documents (.pdf, .docx, .csv) - browse or drop</div>
        }
        @case ('text') {
          <input type="text" class="input" placeholder="Type your response…" />
        }
        @case ('textarea') {
          <textarea placeholder="Type your response…"></textarea>
        }
        @case ('numeric') {
          <input type="number" class="input" placeholder="Enter a number…" />
        }
        @case ('datetime') {
          <input type="datetime-local" class="input" />
        }
        @case ('yesno') {
          <div class="pq-yn">
            <button class="ynbtn">Yes</button>
            <button class="ynbtn">No</button>
          </div>
        }
        @case ('slider') {
          <div class="pq-slider">
            <div class="track">
              <div class="fill"></div>
              <div class="thumb"></div>
            </div>
            <div class="scale">
              <span>{{ minVal() }}</span>
              <span>{{ midVal() }}</span>
              <span>{{ maxVal() }}</span>
            </div>
          </div>
        }
        @case ('select') {
          <app-preview-select [options]="optionStrings()" />
        }
        @case ('multi') {
          <app-preview-select [multi]="true" [options]="optionStrings()" />
        }
      }

      @if (form().info) {
        <div class="pq-extra">
          <div class="pq-extra-lbl"><app-icon name="chevron-up" [size]="12" />Additional information</div>
          <textarea class="pq-extra-ta" placeholder="Type a note for the assessor record…" rows="2"></textarea>
          <div class="pq-extra-count">0/1000</div>
        </div>
      }
      @if (form().attach) {
        <div class="pq-extra">
          <div class="pq-extra-lbl"><app-icon name="chevron-up" [size]="12" />Additional attachments</div>
          <div class="pq-drop">
            <strong>Drag and drop files or browse</strong>
            Accept: .jpg, .png, .pdf - Max size: 25MB
          </div>
        </div>
      }
    </div>
  `,
})
export class PreviewQuestionComponent {
  readonly form = input.required<PreviewForm>();
  readonly hideTitle = input<boolean>(false);

  readonly minVal = computed(() => {
    const m = this.form().min;
    return typeof m === 'number' ? m : 1;
  });
  readonly maxVal = computed(() => {
    const m = this.form().max;
    return typeof m === 'number' ? m : 10;
  });
  readonly midVal = computed(() => Math.round((this.minVal() + this.maxVal()) / 2));

  readonly optionStrings = computed<string[]>(() => {
    const opts = this.form().options as unknown;
    if (!opts || !Array.isArray(opts)) return [];
    if (opts.length === 0) return [];
    if (typeof opts[0] === 'string') return opts as string[];
    return (opts as { text: string }[]).map(o => o.text);
  });
}
