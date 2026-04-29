import { ChangeDetectionStrategy, Component, EventEmitter, Output, computed, input, signal } from '@angular/core';
import { Tweaks } from '../types';

@Component({
  selector: 'app-tweaks-panel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`
    .twk-fab {
      position: fixed; right: 16px; bottom: 16px; z-index: 100;
      width: 40px; height: 40px; border-radius: 50%;
      background: rgba(15,23,42,.85); color: #fff;
      display: grid; place-items: center; cursor: pointer;
      box-shadow: 0 8px 24px rgba(0,0,0,.18); border: 0;
      font-size: 18px;
    }
    .twk-panel {
      position: fixed; right: 16px; bottom: 64px; z-index: 100;
      width: 280px;
      background: rgba(250,249,247,.95);
      backdrop-filter: blur(24px) saturate(160%);
      border: .5px solid rgba(255,255,255,.6); border-radius: 14px;
      box-shadow: 0 12px 40px rgba(0,0,0,.18);
      padding: 14px; display: flex; flex-direction: column; gap: 12px;
      font: 11.5px/1.4 ui-sans-serif, system-ui, sans-serif;
      color: #29261b;
    }
    .twk-hd { display: flex; align-items: center; justify-content: space-between; }
    .twk-hd b { font-size: 12px; font-weight: 600; }
    .twk-x { background: transparent; border: 0; color: rgba(41,38,27,.55); width: 22px; height: 22px; border-radius: 6px; cursor: pointer; }
    .twk-x:hover { background: rgba(0,0,0,.06); color: #29261b; }
    .twk-sect { font-size: 10px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: rgba(41,38,27,.45); padding-top: 6px; }
    .twk-row { display: flex; flex-direction: column; gap: 5px; }
    .twk-row.h { flex-direction: row; align-items: center; justify-content: space-between; }
    .twk-lbl { color: rgba(41,38,27,.72); font-weight: 500; }
    .twk-seg { display: flex; padding: 2px; border-radius: 8px; background: rgba(0,0,0,.06); }
    .twk-seg button { flex: 1; border: 0; background: transparent; padding: 4px 6px; border-radius: 6px; font: inherit; font-weight: 500; cursor: pointer; color: inherit; }
    .twk-seg button.on { background: rgba(255,255,255,.9); box-shadow: 0 1px 2px rgba(0,0,0,.12); }
    .twk-toggle { position: relative; width: 32px; height: 18px; border: 0; border-radius: 999px; background: rgba(0,0,0,.15); cursor: pointer; padding: 0; }
    .twk-toggle.on { background: #34c759; }
    .twk-toggle i { position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%; background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.25); transition: transform .15s; display: block; }
    .twk-toggle.on i { transform: translateX(14px); }
    .help { color: rgba(41,38,27,.55); font-size: 10.5px; line-height: 1.4; }
  `],
  template: `
    @if (open()) {
      <div class="twk-panel">
        <div class="twk-hd">
          <b>Tweaks</b>
          <button class="twk-x" (click)="open.set(false)">✕</button>
        </div>

        <div class="twk-sect">Add-question pattern</div>
        <div class="twk-row">
          <span class="twk-lbl">Pattern</span>
          <div class="twk-seg">
            <button [class]="tweaks().addPattern === 'drawer' ? 'on' : ''" (click)="set('addPattern', 'drawer')">A · Drawer</button>
            <button [class]="tweaks().addPattern === 'inline' ? 'on' : ''" (click)="set('addPattern', 'inline')">B · Inline + preview</button>
          </div>
          <div class="help"><strong>A</strong> - focused side drawer; safe and familiar.<br /><strong>B</strong> - expand-row editor with live assessor preview.</div>
        </div>

        <div class="twk-sect">Add-question form</div>
        <div class="twk-row">
          <span class="twk-lbl">Type picker</span>
          <div class="twk-seg">
            <button [class]="tweaks().iconsInTypePicker ? 'on' : ''" (click)="set('iconsInTypePicker', true)">Icon grid</button>
            <button [class]="!tweaks().iconsInTypePicker ? 'on' : ''" (click)="set('iconsInTypePicker', false)">Compact pills</button>
          </div>
        </div>
        <div class="twk-row h">
          <span class="twk-lbl">Show version pill in header</span>
          <button [class]="'twk-toggle' + (tweaks().showVersionPill ? ' on' : '')" (click)="set('showVersionPill', !tweaks().showVersionPill)"><i></i></button>
        </div>
        <div class="twk-row h">
          <span class="twk-lbl">Dense table rows</span>
          <button [class]="'twk-toggle' + (tweaks().denseRows ? ' on' : '')" (click)="set('denseRows', !tweaks().denseRows)"><i></i></button>
        </div>
      </div>
    } @else {
      <button class="twk-fab" (click)="open.set(true)" title="Tweaks">⚙</button>
    }
  `,
})
export class TweaksPanelComponent {
  readonly tweaks = input.required<Tweaks>();
  @Output() readonly tweakChange = new EventEmitter<{ key: keyof Tweaks; value: Tweaks[keyof Tweaks] }>();

  readonly open = signal(false);

  set<K extends keyof Tweaks>(key: K, value: Tweaks[K]): void {
    this.tweakChange.emit({ key, value });
  }
}
