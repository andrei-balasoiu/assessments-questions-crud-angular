export interface QuestionType {
  id: string;
  db: string;
  label: string;
  icon: string;
  desc: string;
}

export interface Question {
  id: string;
  idx?: string;
  text: string;
  desc?: string;
  type: string;
  info: boolean;
  attach: boolean;
  guide?: boolean;
  sample?: string;
  options?: string[];
  min?: number;
  max?: number;
  accept?: string;
  maxMb?: number;
  maxFiles?: number;
  required?: boolean;
  guidelines?: string;
  compliance?: boolean;
  position?: number;
  sectionId?: string;
}

export interface Section {
  id: string;
  title: string;
  questions: Question[];
}

export interface Step {
  id: string;
  label: string;
  count: number;
}

export interface OptionTemplate {
  id: string;
  name: string;
  desc: string;
  options: string[];
}

export interface Tweaks {
  addPattern: 'drawer' | 'inline';
  showVersionPill: boolean;
  denseRows: boolean;
  iconsInTypePicker: boolean;
}

export interface SinglePreview {
  q: Question;
  section: Section;
}

export interface ConfirmDelete {
  kind: 'single' | 'bulk';
  sectionId?: string;
  qid?: string;
  q?: Question;
  sectionTitle?: string;
  count?: number;
}

export interface FormState {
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
  options: { id: number; text: string }[] | string[];
  min: number | '';
  max: number | '';
  accept: string;
  maxMb: number;
  maxFiles: number;
  position?: number;
}
