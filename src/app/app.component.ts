import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ManagerComponent } from './components/manager.component';
import { AddDrawerComponent } from './components/add-drawer.component';
import { PreviewModalComponent } from './components/preview-modal.component';
import { TweaksPanelComponent } from './components/tweaks-panel.component';
import { StateService } from './services/state.service';
import { ToastService } from './services/toast.service';
import { Question, Section, SinglePreview, Tweaks } from './types';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ManagerComponent, AddDrawerComponent, PreviewModalComponent, TweaksPanelComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-manager
      [tweaks]="state.tweaks()"
      [sections]="state.sections()"
      [editingId]="state.tweaks().addPattern === 'inline' ? editingId() : null"
      [inlineSection]="state.tweaks().addPattern === 'inline' ? inlineSection() : null"
      (openAdd)="onOpenAdd($event)"
      (openEdit)="onOpenEdit($event)"
      (openPreview)="onOpenPreview()"
      (openPreviewQ)="onOpenPreviewQ($event)"
      (setInlineSectionEv)="inlineSection.set($event)"
    />

    @if (state.tweaks().addPattern === 'drawer') {
      <app-add-drawer
        [open]="drawerOpen()"
        [initial]="drawerInitial()"
        [sections]="state.sections()"
        [defaultSectionId]="drawerSectionId()"
        [tweaks]="state.tweaks()"
        (closed)="drawerOpen.set(false)"
        (saved)="onDrawerSaved($event)"
      />
    }

    <app-preview-modal
      [open]="previewOpen()"
      [sections]="state.sections()"
      [single]="singlePreview()"
      (closed)="closePreview()"
      (editRequested)="onOpenEdit($event)"
    />

    <app-tweaks-panel
      [tweaks]="state.tweaks()"
      (tweakChange)="state.setTweak($event.key, $event.value)"
    />
  `,
})
export class AppComponent {
  readonly state = inject(StateService);
  private toast = inject(ToastService);

  readonly drawerOpen = signal(false);
  readonly drawerInitial = signal<Question | null>(null);
  readonly drawerSectionId = signal<string | null>(null);

  readonly editingId = signal<string | null>(null);
  readonly inlineSection = signal<string | null>(null);

  readonly previewOpen = signal(false);
  readonly singlePreview = signal<SinglePreview | null>(null);

  onOpenAdd(sectionId: string): void {
    if (this.state.tweaks().addPattern === 'inline') {
      this.editingId.set(null);
      this.inlineSection.set(sectionId);
    } else {
      this.drawerInitial.set(null);
      this.drawerSectionId.set(sectionId);
      this.drawerOpen.set(true);
    }
  }

  onOpenEdit(ev: { qid: string | null; sectionId: string | null }): void {
    if (ev.qid === null) {
      this.editingId.set(null);
      return;
    }
    if (this.state.tweaks().addPattern === 'inline') {
      this.inlineSection.set(null);
      this.editingId.update(prev => (prev === ev.qid ? null : ev.qid));
    } else {
      const sections = this.state.sections();
      const secI = sections.findIndex(s => s.id === ev.sectionId);
      const sec = sections[secI];
      const qI = sec?.questions.findIndex(qq => qq.id === ev.qid) ?? -1;
      const q = sec?.questions[qI];
      if (!q) return;
      this.drawerInitial.set({ ...q, sectionId: ev.sectionId!, idx: `${secI + 1}.${qI + 1}` });
      this.drawerSectionId.set(ev.sectionId);
      this.drawerOpen.set(true);
    }
  }

  onOpenPreview(): void {
    this.singlePreview.set(null);
    this.previewOpen.set(true);
  }

  onOpenPreviewQ(ev: { q: Question; section: Section }): void {
    this.singlePreview.set({ q: ev.q, section: ev.section });
    this.previewOpen.set(true);
  }

  closePreview(): void {
    this.previewOpen.set(false);
    this.singlePreview.set(null);
  }

  onDrawerSaved(ev: { form: Question; originalSectionId: string | undefined; originalId: string | undefined }): void {
    this.state.saveQuestion(ev.form, ev.originalSectionId, ev.originalId);
    if (ev.originalId) {
      this.toast.show('success', 'Question saved', 'Changes saved to draft v3.');
    } else {
      this.toast.show('success', 'Question added', 'Saved to draft v3.');
    }
    this.drawerOpen.set(false);
  }
}
