import { ChangeDetectionStrategy, Component, EventEmitter, Output, input } from '@angular/core';
import { OPTION_TEMPLATES } from '../data';
import { OptionTemplate } from '../types';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-template-picker-modal',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="'scrim' + (open() ? ' open' : '')" (click)="closed.emit()" style="z-index: 80;"></div>
    <div [class]="'modal' + (open() ? ' open' : '')" style="width: min(520px, 92vw); max-height: none; z-index: 90;" role="dialog" aria-modal="true">
      <header>
        <div>
          <h3 style="font: var(--cv-text-h3)">Choose an answer template</h3>
          <div class="sub">Pre-built option sets. Picking one replaces the current answer options.</div>
        </div>
        <span class="close" (click)="closed.emit()"><app-icon name="x" [size]="16" /></span>
      </header>
      <div class="mbody" style="padding: 16px; background: var(--cv-surface-muted);">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          @for (tpl of templates; track tpl.id) {
            <button
              class="tpl-card"
              (click)="pick(tpl)"
              style="background: #fff; border: 1px solid var(--cv-border); border-radius: 8px; padding: 14px 14px 12px; text-align: left; cursor: pointer; display: flex; flex-direction: column; gap: 6px; transition: all var(--cv-dur-fast) var(--cv-ease);"
              (mouseenter)="hov($event, true)"
              (mouseleave)="hov($event, false)"
            >
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="width: 28px; height: 28px; border-radius: 6px; background: var(--cv-primary-soft); color: var(--cv-primary); display: grid; place-items: center; flex-shrink: 0;">
                  <app-icon name="list-checks" [size]="14" />
                </span>
                <div style="font: var(--cv-text-body-strong); color: var(--cv-fg-1); line-height: 1.2;">{{ tpl.name }}</div>
              </div>
              @if (tpl.desc) {
                <div style="font: var(--cv-text-small); color: var(--cv-fg-3); line-height: 1.4;">{{ tpl.desc }}</div>
              }
            </button>
          }
        </div>
      </div>
      <footer>
        <button class="btn" (click)="closed.emit()">Cancel</button>
      </footer>
    </div>
  `,
})
export class TemplatePickerModalComponent {
  readonly open = input<boolean>(false);
  @Output() readonly closed = new EventEmitter<void>();
  @Output() readonly picked = new EventEmitter<OptionTemplate>();

  readonly templates = OPTION_TEMPLATES;

  pick(tpl: OptionTemplate): void {
    this.picked.emit(tpl);
    this.closed.emit();
  }

  hov(e: MouseEvent, on: boolean): void {
    const t = e.currentTarget as HTMLElement;
    t.style.borderColor = on ? 'var(--cv-primary)' : 'var(--cv-border)';
    t.style.boxShadow = on ? '0 0 0 1px var(--cv-primary) inset' : 'none';
  }
}
