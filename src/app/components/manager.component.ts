import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Output,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { STEPS, TYPE_BY_ID } from '../data';
import { ToastService } from '../services/toast.service';
import { ConfirmDelete, Question, Section, Tweaks } from '../types';
import { CheckboxComponent } from './checkbox.component';
import { ConfirmModalComponent } from './confirm-modal.component';
import { IconComponent } from './icon.component';
import { InlineEditorComponent } from './inline-editor.component';
import { StateService } from '../services/state.service';

@Component({
  selector: 'app-manager',
  standalone: true,
  imports: [FormsModule, IconComponent, CheckboxComponent, ConfirmModalComponent, InlineEditorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app">
      <div class="brand">
        <img src="assets/logos/wordmark-horizontal.svg" alt="Collision Vision" />
      </div>

      <div class="top">
        <div class="ws">
          <span class="ico"><app-icon name="building-2" [size]="12" /></span>
          <span>Raven's MSO</span>
          <app-icon name="chevron-down" [size]="14" />
        </div>
        <div class="spacer"></div>
        <div class="iconbtn" title="Search"><app-icon name="search" [size]="16" /></div>
        <div class="iconbtn" title="Notifications"><app-icon name="bell" [size]="16" /><span class="badge"></span></div>
        <div class="iconbtn" title="Help"><app-icon name="circle-help" [size]="16" /></div>
        <div class="me">
          <span class="av">AB</span>
          <span><div class="who">Andrei Balasoiu</div><div class="role">SP Admin</div></span>
        </div>
      </div>

      <nav class="nav">
        <div class="group">Workspace</div>
        <a class="item"><app-icon name="layout-dashboard" [size]="16" />Dashboard</a>
        <a class="item parent"><app-icon name="store" [size]="16" />Shop management</a>
        <a class="child">Body shops</a>
        <a class="child active">Assessments</a>
        <a class="child">Certifications</a>
        <a class="child">Tools & assets</a>
        <a class="child">Tool checker</a>
        <a class="child">Employees</a>
        <a class="child">Regions</a>
        <a class="child">User management</a>
        <a class="item"><app-icon name="bell" [size]="16" />Notification management</a>
        <a class="item"><app-icon name="chart-column" [size]="16" />Reports</a>
        <a class="item"><app-icon name="users" [size]="16" />Users</a>
        <a class="item"><app-icon name="contact" [size]="16" />Contacts</a>
        <a class="item"><app-icon name="calendar" [size]="16" />Calendar</a>
        <a class="item"><app-icon name="folder" [size]="16" />Document storage</a>
      </nav>

      <main class="main">
        <div class="page-head">
          <div class="ttl-row">
            <div>
              <h1>
                <span style="color: var(--cv-fg-3); font-weight: 400; margin-right: 4px;">
                  <app-icon name="arrow-left" [size]="20" />
                </span>
                Onsite Review (copy)
              </h1>
              <div class="meta-row">
                <span class="tag success"><span class="dot"></span>Active</span>
                <span class="mi"><app-icon name="calendar" [size]="12" />04/17/2026</span>
                <span class="mi"><app-icon name="check-square" [size]="12" />Summary enabled</span>
                @if (tweaks().showVersionPill) {
                  <span class="version-pill">
                    <app-icon name="git-branch" [size]="12" />Editing draft <span class="vd">v3</span>
                  </span>
                }
              </div>
            </div>
            <div class="head-actions">
              <button class="btn" (click)="openPreview.emit()"><app-icon name="eye" [size]="14" />Preview</button>
              <button class="btn"><app-icon name="download" [size]="14" />Download questions</button>
              <button class="btn"><app-icon name="git-branch" [size]="14" />Version history</button>
              <button class="btn primary"><app-icon name="upload-cloud" [size]="14" />Publish v3</button>
              <button class="btn icon"><app-icon name="more-horizontal" [size]="14" /></button>
            </div>
          </div>
          <div class="steps">
            @for (s of steps; track s.id; let stepI = $index) {
              <div [class]="'step' + (step() === s.id ? ' active' : '')" (click)="step.set(s.id)">
                <span class="num">{{ stepI + 1 }}</span>
                {{ s.label }}
                <span class="cnt">{{ s.id === 'onsite' ? totalQuestions() : s.count }}</span>
              </div>
            }
          </div>
        </div>

        <div [class]="'body' + (tweaks().denseRows ? ' dense' : '')">
          @if (selectedCount() > 0) {
            <div class="sel-bar">
              <app-checkbox [checked]="true" [partial]="true" (changed)="clearSelection()" />
              <span class="count">{{ selectedCount() }} question{{ selectedCount() === 1 ? '' : 's' }} selected</span>
              <span class="spacer"></span>
              <span class="sb-btn"><app-icon name="folder-input" [size]="13" />Move to section…</span>
              <span class="sb-btn"><app-icon name="copy" [size]="13" />Duplicate</span>
              <span class="sb-btn"><app-icon name="download" [size]="13" />Export selection</span>
              <span class="sb-btn danger" (click)="askBulkDelete()"><app-icon name="trash-2" [size]="13" />Delete</span>
              <span class="sb-btn" (click)="clearSelection()" style="background: transparent; border: 1px solid transparent;">✕</span>
            </div>
          }

          <div class="toolbar">
            <div class="search">
              <app-icon name="search" [size]="14" />
              <input placeholder="Search questions in this template…" [ngModel]="search()" (ngModelChange)="search.set($event)" />
            </div>
            <span class="chip"><app-icon name="layers" [size]="13" /><span class="mini">Section:</span>All</span>
            <span class="chip"><app-icon name="filter" [size]="13" /><span class="mini">Type:</span>Any</span>
            <span class="chip"><app-icon name="flag" [size]="13" /><span class="mini">Flags:</span>Any</span>
            <span style="flex: 1;"></span>
            <button class="btn primary" (click)="openAdd.emit(firstSectionId())"><app-icon name="plus" [size]="14" />Add question</button>
          </div>

          @for (sec of sections(); track sec.id; let secI = $index) {
            @let isCollapsed = !!collapsed()[sec.id];
            @let visibleQs = filterQuestions(sec.questions);
            @let allSel = visibleQs.length > 0 && everyTrue(visibleQs);
            @let someSel = visibleQs.length > 0 && someTrue(visibleQs);
            <div [class]="'section' + (isCollapsed ? ' collapsed' : '')">
              <div class="section-head" (click)="toggleCollapsed(sec.id)">
                <span class="grip" (click)="$event.stopPropagation()"><app-icon name="grip-vertical" [size]="14" /></span>
                <span class="chev"><app-icon name="chevron-down" [size]="16" /></span>
                <h3>
                  {{ sec.title }}
                  <span class="qcount">{{ sec.questions.length }} questions</span>
                </h3>
                <span class="spacer"></span>
                <span class="add-here" (click)="$event.stopPropagation(); openAdd.emit(sec.id)">
                  <app-icon name="plus" [size]="12" />Add to section
                </span>
                <span class="more" (click)="$event.stopPropagation()"><app-icon name="more-horizontal" [size]="16" /></span>
              </div>
              @if (!isCollapsed) {
                <table class="qtable">
                  <thead>
                    <tr>
                      <th class="col-grip"></th>
                      <th class="col-cb">
                        <app-checkbox [checked]="allSel" [partial]="!allSel && someSel" (changed)="selectAllInSection(sec, $event)" />
                      </th>
                      <th class="col-idx">#</th>
                      <th>Question</th>
                      <th class="col-type">Type</th>
                      <th class="col-flag">Add'l info</th>
                      <th class="col-flag">Attachments</th>
                      <th class="col-act"></th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (q of visibleQs; track q.id) {
                      @let t = typeOf(q.type);
                      @let isEditing = editingId() === q.id;
                      <tr [class]="(selected()[q.id] ? 'selected ' : '') + (isEditing ? 'editing' : '')"
                          (click)="onRowClick(q.id, sec.id, isEditing)">
                        <td class="col-grip" (click)="$event.stopPropagation()"><app-icon name="grip-vertical" [size]="14" /></td>
                        <td class="col-cb"><app-checkbox [checked]="!!selected()[q.id]" (changed)="toggleSelect(q.id)" /></td>
                        <td class="col-idx">{{ secI + 1 }}.{{ sec.questions.indexOf(q) + 1 }}</td>
                        <td>
                          <div class="qtext">
                            <span>{{ q.text }}</span>
                          </div>
                        </td>
                        <td><span class="ttype"><app-icon [name]="t?.icon || 'circle'" [size]="12" />{{ t?.label || q.type }}</span></td>
                        <td class="col-flag">
                          @if (q.info) { <span class="flag-y"><app-icon name="check" [size]="14" /></span> }
                          @else { <span class="flag-n"><app-icon name="x" [size]="14" /></span> }
                        </td>
                        <td class="col-flag">
                          @if (q.attach) { <span class="flag-y"><app-icon name="check" [size]="14" /></span> }
                          @else { <span class="flag-n"><app-icon name="x" [size]="14" /></span> }
                        </td>
                        <td class="col-act">
                          <span class="more" (click)="$event.stopPropagation(); previewQ(q, sec, secI)" title="Preview">
                            <app-icon name="eye" [size]="14" />
                          </span>
                          <span class="more" (click)="$event.stopPropagation(); askDelete(sec, q)" title="Delete">
                            <app-icon name="trash-2" [size]="14" />
                          </span>
                        </td>
                      </tr>
                      @if (isEditing && tweaks().addPattern === 'inline') {
                        <tr>
                          <td colspan="10" style="padding: 0;">
                            <app-inline-editor
                              [initial]="withIdx(q, secI, sec.questions.indexOf(q))"
                              [sections]="sections()"
                              [sectionId]="sec.id"
                              (cancelled)="cancelEdit()"
                              (saved)="onInlineSaveEdit($event, sec.id, q.id)"
                            />
                          </td>
                        </tr>
                      }
                    }
                    @if (inlineSection() === sec.id && tweaks().addPattern === 'inline') {
                      <tr>
                        <td colspan="10" style="padding: 0;">
                          <app-inline-editor
                            [initial]="null"
                            [sections]="sections()"
                            [sectionId]="sec.id"
                            (cancelled)="setInlineSection(null)"
                            (saved)="onInlineSaveAdd($event, sec)"
                          />
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
                <div class="add-row" (click)="openAdd.emit(sec.id)">
                  <app-icon name="plus" [size]="14" />Add question to {{ sec.title }}
                </div>
              }
            </div>
          }
        </div>
      </main>

      <app-confirm-modal
        [open]="!!confirmDel()"
        [title]="confirmTitle()"
        [confirmLabel]="confirmBtnLabel()"
        (confirmed)="performDelete()"
        (closed)="confirmDel.set(null)"
      >
        @if (confirmDel(); as cd) {
          @if (cd.kind === 'bulk') {
            {{ cd.count }} question{{ cd.count === 1 ? '' : 's' }} will be removed from this assessment template. This action cannot be undone.
          } @else {
            "<strong style="color: var(--cv-fg-1);">{{ cd.q?.text }}</strong>" will be removed from <strong style="color: var(--cv-fg-1);">{{ cd.sectionTitle }}</strong>. This action cannot be undone.
          }
        }
      </app-confirm-modal>
    </div>
  `,
})
export class ManagerComponent {
  private state = inject(StateService);
  private toast = inject(ToastService);

  readonly tweaks = input.required<Tweaks>();
  readonly sections = input.required<Section[]>();
  readonly editingId = input<string | null>(null);
  readonly inlineSection = input<string | null>(null);

  @Output() readonly openAdd = new EventEmitter<string>();
  @Output() readonly openEdit = new EventEmitter<{ qid: string | null; sectionId: string | null }>();
  @Output() readonly openPreview = new EventEmitter<void>();
  @Output() readonly openPreviewQ = new EventEmitter<{ q: Question; section: Section }>();
  @Output() readonly setInlineSectionEv = new EventEmitter<string | null>();

  readonly steps = STEPS;
  readonly step = signal('onsite');
  readonly search = signal('');
  readonly collapsed = signal<Record<string, boolean>>({});
  readonly selected = signal<Record<string, boolean>>({});
  readonly confirmDel = signal<ConfirmDelete | null>(null);

  readonly selectedCount = computed(() => Object.values(this.selected()).filter(Boolean).length);
  readonly totalQuestions = computed(() => this.sections().reduce((n, s) => n + s.questions.length, 0));
  readonly firstSectionId = computed(() => this.sections()[0]?.id || '');

  readonly confirmTitle = computed(() => {
    const cd = this.confirmDel();
    if (!cd) return '';
    return cd.kind === 'bulk' ? `Delete ${cd.count} questions?` : 'Delete this question?';
  });
  readonly confirmBtnLabel = computed(() => {
    const cd = this.confirmDel();
    if (!cd) return 'Delete';
    return cd.kind === 'bulk' ? `Delete ${cd.count} questions` : 'Delete question';
  });

  typeOf(id: string) {
    return TYPE_BY_ID[id];
  }

  filterQuestions(questions: Question[]): Question[] {
    const s = this.search().toLowerCase();
    if (!s) return questions;
    return questions.filter(q => q.text.toLowerCase().includes(s));
  }

  everyTrue(qs: Question[]): boolean {
    return qs.every(q => this.selected()[q.id]);
  }

  someTrue(qs: Question[]): boolean {
    return qs.some(q => this.selected()[q.id]);
  }

  toggleSelect(id: string): void {
    this.selected.update(s => ({ ...s, [id]: !s[id] }));
  }

  clearSelection(): void {
    this.selected.set({});
  }

  selectAllInSection(sec: Section, on: boolean): void {
    this.selected.update(prev => {
      const next = { ...prev };
      sec.questions.forEach(q => {
        if (on) next[q.id] = true;
        else delete next[q.id];
      });
      return next;
    });
  }

  toggleCollapsed(id: string): void {
    this.collapsed.update(c => ({ ...c, [id]: !c[id] }));
  }

  onRowClick(qid: string, sectionId: string, isEditing: boolean): void {
    if (isEditing) return;
    this.openEdit.emit({ qid, sectionId });
  }

  cancelEdit(): void {
    this.openEdit.emit({ qid: null, sectionId: null });
  }

  setInlineSection(id: string | null): void {
    this.setInlineSectionEv.emit(id);
  }

  withIdx(q: Question, secI: number, qI: number): Question {
    return { ...q, idx: `${secI + 1}.${qI + 1}` };
  }

  previewQ(q: Question, sec: Section, secI: number): void {
    const idx = `${secI + 1}.${sec.questions.indexOf(q) + 1}`;
    this.openPreviewQ.emit({ q: { ...q, idx }, section: sec });
  }

  askDelete(sec: Section, q: Question): void {
    this.confirmDel.set({ kind: 'single', sectionId: sec.id, qid: q.id, q, sectionTitle: sec.title });
  }
  askBulkDelete(): void {
    this.confirmDel.set({ kind: 'bulk', count: this.selectedCount() });
  }
  performDelete(): void {
    const cd = this.confirmDel();
    if (!cd) return;
    if (cd.kind === 'single' && cd.sectionId && cd.qid) {
      this.state.deleteQuestion(cd.sectionId, cd.qid);
      this.toast.show('success', 'Question removed', 'You can undo this from the version history.');
    } else if (cd.kind === 'bulk') {
      const count = cd.count!;
      this.state.bulkDelete(this.selected());
      this.clearSelection();
      this.toast.show('success', `${count} questions removed`, 'Bulk action saved to draft v3.');
    }
    this.confirmDel.set(null);
  }

  onInlineSaveEdit(updated: Question, originalSecId: string, originalQid: string): void {
    this.state.saveQuestion({ ...updated, id: originalQid }, originalSecId, originalQid);
    this.openEdit.emit({ qid: null, sectionId: null });
    this.toast.show('success', 'Question saved', 'Changes are in draft v3.');
  }

  onInlineSaveAdd(newQ: Question, sec: Section): void {
    this.state.saveQuestion({ ...newQ, sectionId: newQ.sectionId || sec.id }, undefined, undefined);
    this.setInlineSection(null);
    this.toast.show('success', 'Question added', `Saved to "${sec.title}".`);
  }
}
