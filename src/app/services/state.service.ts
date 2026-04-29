import { Injectable, signal } from '@angular/core';
import { SECTIONS, TWEAK_DEFAULTS } from '../data';
import { Question, Section, Tweaks } from '../types';

@Injectable({ providedIn: 'root' })
export class StateService {
  readonly sections = signal<Section[]>(structuredClone(SECTIONS));
  readonly tweaks = signal<Tweaks>({ ...TWEAK_DEFAULTS });

  setTweak<K extends keyof Tweaks>(key: K, value: Tweaks[K]): void {
    this.tweaks.update(t => ({ ...t, [key]: value }));
  }

  insertAt<T>(arr: T[], item: T, pos: number | undefined): T[] {
    const idx = (typeof pos === 'number' && pos >= 1) ? Math.min(pos - 1, arr.length) : arr.length;
    const next = arr.slice();
    next.splice(idx, 0, item);
    return next;
  }

  saveQuestion(form: Question, originalSectionId: string | undefined, originalId: string | undefined): void {
    const targetSectionId = form.sectionId!;
    const position = form.position;
    if (originalId) {
      this.sections.update(prev => {
        const stripped = prev.map(s =>
          s.id === originalSectionId ? { ...s, questions: s.questions.filter(q => q.id !== originalId) } : s
        );
        return stripped.map(s =>
          s.id === targetSectionId
            ? { ...s, questions: this.insertAt(s.questions, { ...form, id: originalId }, position) }
            : s
        );
      });
    } else {
      const newQ: Question = { ...form, id: 'q' + Math.random().toString(36).slice(2, 8) };
      this.sections.update(prev =>
        prev.map(s => (s.id === targetSectionId ? { ...s, questions: this.insertAt(s.questions, newQ, position) } : s))
      );
    }
  }

  deleteQuestion(sectionId: string, qid: string): void {
    this.sections.update(prev =>
      prev.map(s => (s.id === sectionId ? { ...s, questions: s.questions.filter(q => q.id !== qid) } : s))
    );
  }

  bulkDelete(selected: Record<string, boolean>): void {
    this.sections.update(prev => prev.map(s => ({ ...s, questions: s.questions.filter(q => !selected[q.id]) })));
  }
}
