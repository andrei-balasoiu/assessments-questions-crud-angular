import { OptionTemplate, QuestionType, Section, Step, Tweaks } from './types';

export const TYPES: QuestionType[] = [
  { id: 'text',       db: 'Text',                   label: 'Text',              icon: 'type',               desc: 'Single-line written response' },
  { id: 'textarea',   db: 'TextArea',               label: 'Text area',         icon: 'align-left',         desc: 'Multi-line free-form response' },
  { id: 'numeric',    db: 'Numeric',                label: 'Numeric',           icon: 'hash',               desc: 'A number, e.g. count or measurement' },
  { id: 'datetime',   db: 'DateTime',               label: 'Date & time',       icon: 'calendar-clock',     desc: 'Pick a date and/or time' },
  { id: 'yesno',      db: 'YesNo',                  label: 'Yes / no',          icon: 'circle-check',       desc: 'Two-state answer' },
  { id: 'select',     db: 'SingleSelectDropdown',   label: 'Single select',     icon: 'list',               desc: 'Pick one option from a list' },
  { id: 'multi',      db: 'MultiSelectDropdown',    label: 'Multi select',      icon: 'list-checks',        desc: 'Pick any number of options' },
  { id: 'slider',     db: 'Slider',                 label: 'Slider',            icon: 'sliders-horizontal', desc: 'Numeric range, e.g. 1-10' },
  { id: 'photo',      db: 'PhotoUpload',            label: 'Photo upload',      icon: 'camera',             desc: 'Take or upload one or more photos' },
  { id: 'video',      db: 'VideoUpload',            label: 'Video upload',      icon: 'video',              desc: 'Capture a short video clip' },
  { id: 'file',       db: 'FileUpload',             label: 'File upload',       icon: 'paperclip',          desc: 'PDFs, docs, .csv, etc.' },
  { id: 'configfile', db: 'ConfigurableFileUpload', label: 'Mixed files (Photo, Video and Files)', icon: 'files', desc: 'Accepts photos, video clips, and document files in one question' },
];

export const TYPE_BY_ID: Record<string, QuestionType> = Object.fromEntries(TYPES.map(t => [t.id, t]));

export const SECTIONS: Section[] = [
  {
    id: 'front-ext',
    title: 'Front Exterior and Office',
    questions: [
      { id: 'q1',  idx: '1.1',  text: 'Video walkthrough of front exterior',                                  type: 'video',  info: true,  attach: false, guide: true,  sample: '', desc: 'Walk slowly from the street toward the entrance. Capture the full façade, signage, and parking lot in one continuous take.' },
      { id: 'q2',  idx: '1.2',  text: 'Insurance carrier sign-in document',                                   type: 'file',   info: true,  attach: false, guide: true,  sample: '', desc: 'Upload a PDF or photo of the most recent insurance carrier sign-in sheet (last 90 days).' },
      { id: 'q3',  idx: '1.3',  text: 'Rate your satisfaction from 1 to 10',                                  type: 'slider', info: true,  attach: true,  guide: true,  sample: 'sample value 7.5' },
      { id: 'q4',  idx: '1.4',  text: 'Are there any trees or bushes (landscaping) that needs to be cleaned up?', type: 'yesno', info: true, attach: false, guide: false, sample: '' },
      { id: 'q5',  idx: '1.5',  text: 'Take photo of the front of the building from the street, including their sign', type: 'photo', info: true, attach: false, guide: true, sample: '' },
      { id: 'q6',  idx: '1.6',  text: 'Take photo of the parking lot',                                        type: 'photo',  info: true,  attach: false, guide: false, sample: '' },
      { id: 'q7',  idx: '1.7',  text: 'Take photo of the signage outside',                                    type: 'photo',  info: true,  attach: false, guide: false, sample: '' },
      { id: 'q8',  idx: '1.8',  text: 'Take photo of any issues with the exterior (i.e. trash, damaged parking lots, dead/dying plants, etc.)', type: 'photo', info: true, attach: false, guide: true, sample: '' },
      { id: 'q9',  idx: '1.9',  text: 'Take photo of the customer entrance',                                  type: 'photo',  info: true,  attach: false, guide: false, sample: '' },
      { id: 'q10', idx: '1.10', text: 'Take photo of the office area',                                        type: 'photo',  info: true,  attach: false, guide: false, sample: '' },
      { id: 'q11', idx: '1.11', text: 'How are employees dressed and presenting themselves?',                 type: 'textarea', info: false, attach: true,  guide: false, sample: '' },
      { id: 'q12', idx: '1.12', text: 'How do they currently schedule vehicles in?',                          type: 'select',   info: false, attach: false, guide: false, sample: '', options: ['Phone only', 'Online form', 'Walk-in', 'All of the above'] },
      { id: 'q13', idx: '1.13', text: 'Shop name on signage (as displayed)',                                  type: 'text',     info: false, attach: false, guide: false, sample: '' },
      { id: 'q14', idx: '1.14', text: 'Approximate square footage of the front office',                       type: 'numeric',  info: false, attach: false, guide: false, sample: '' },
      { id: 'q15', idx: '1.15', text: 'Date of last exterior repaint',                                        type: 'datetime', info: false, attach: false, guide: false, sample: '' },
      { id: 'q16', idx: '1.16', text: 'Upload any supporting evidence (photos, clips, or documents)',         type: 'configfile', info: false, attach: false, guide: false, sample: '' },
    ],
  },
  {
    id: 'admin',
    title: 'Admin',
    questions: [
      { id: 'qa1', idx: '2.1', text: 'Does the collision center have an after hours message service with voicemail, and 24HR tow solution?', type: 'yesno', info: true, attach: false, guide: false, sample: '' },
      { id: 'qa2', idx: '2.2', text: 'What does the intake procedure look like?', type: 'textarea', info: true, attach: false, guide: true, sample: '' },
      { id: 'qa3', idx: '2.3', text: 'How are they documenting prior damage?',   type: 'textarea', info: false, attach: true,  guide: false, sample: '' },
      { id: 'qa4', idx: '2.4', text: 'Do they offer loaner vehicles to customers?', type: 'select', info: true, attach: false, guide: false, sample: '', options: ['Yes', 'No', 'Sometimes'] },
      { id: 'qa5', idx: '2.5', text: 'Is there a written warranty policy?', type: 'select', info: true, attach: false, guide: true, sample: '', options: ['Yes', 'No', 'In progress'] },
    ],
  },
  {
    id: 'production',
    title: 'Production floor',
    questions: [
      { id: 'qp1', idx: '3.1', text: 'Take photo of the technician work bays',   type: 'photo', info: true, attach: false, guide: false, sample: '' },
      { id: 'qp2', idx: '3.2', text: 'Are paperless workflows being used?',      type: 'yesno', info: true, attach: false, guide: false, sample: '' },
      { id: 'qp3', idx: '3.3', text: 'Tools & equipment compliance checklist',  type: 'multi', info: true, attach: true,  guide: true,  sample: '', options: ['Welder ≤ 10 yrs', 'Frame rack certified', 'Paint booth maintained', 'Calibration tooling present'] },
    ],
  },
];

export const STEPS: Step[] = [
  { id: 'prework', label: 'Prework', count: 30 },
  { id: 'onsite',  label: 'On-site', count: 67 },
  { id: 'summary', label: 'Summary', count: 0 },
];

export const OPTION_TEMPLATES: OptionTemplate[] = [
  { id: 'ynm', name: 'Yes / No / Maybe',     desc: '', options: ['Yes', 'No', 'Maybe'] },
  { id: 'yns', name: 'Yes / No / Sometimes', desc: '', options: ['Yes', 'No', 'Sometimes'] },
];

export const TWEAK_DEFAULTS: Tweaks = {
  addPattern: 'drawer',
  showVersionPill: true,
  denseRows: true,
  iconsInTypePicker: false,
};
