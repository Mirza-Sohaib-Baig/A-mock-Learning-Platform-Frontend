// SCORM Error Codes
export const SCORM_ERRORS = {
  NO_ERROR: '0',
  GENERAL_EXCEPTION: '101',
  INVALID_ARGUMENT: '201',
  ELEMENT_CANNOT_HAVE_CHILDREN: '202',
  ELEMENT_NOT_ARRAY: '203',
  NOT_INITIALIZED: '301',
  NOT_IMPLEMENTED: '401',
  INVALID_SET_VALUE: '402',
  ELEMENT_READ_ONLY: '403',
  ELEMENT_WRITE_ONLY: '404',
  INCORRECT_DATA_TYPE: '405',
} as const;

// SCORM Error Messages
export const SCORM_ERROR_MESSAGES: Record<string, string> = {
  '0': 'No error',
  '101': 'General Exception',
  '201': 'Invalid argument error',
  '202': 'Element cannot have children',
  '203': 'Element not an array',
  '301': 'Not initialized',
  '401': 'Not implemented',
  '402': 'Invalid set value',
  '403': 'Element is read only',
  '404': 'Element is write only',
  '405': 'Incorrect Data Type',
};

// CMI Element Names (SCORM 1.2)
export const CMI_ELEMENTS_12 = {
  STUDENT_ID: 'cmi.core.student_id',
  STUDENT_NAME: 'cmi.core.student_name',
  LESSON_LOCATION: 'cmi.core.lesson_location',
  CREDIT: 'cmi.core.credit',
  LESSON_STATUS: 'cmi.core.lesson_status',
  ENTRY: 'cmi.core.entry',
  SCORE_RAW: 'cmi.core.score.raw',
  SCORE_MAX: 'cmi.core.score.max',
  SCORE_MIN: 'cmi.core.score.min',
  TOTAL_TIME: 'cmi.core.total_time',
  LESSON_MODE: 'cmi.core.lesson_mode',
  EXIT: 'cmi.core.exit',
  SESSION_TIME: 'cmi.core.session_time',
  SUSPEND_DATA: 'cmi.suspend_data',
} as const;

// CMI Element Names (SCORM 2004)
export const CMI_ELEMENTS_2004 = {
  COMPLETION_STATUS: 'cmi.completion_status',
  SUCCESS_STATUS: 'cmi.success_status',
  SCORE_SCALED: 'cmi.score.scaled',
  SCORE_RAW: 'cmi.score.raw',
  SCORE_MAX: 'cmi.score.max',
  SCORE_MIN: 'cmi.score.min',
  PROGRESS_MEASURE: 'cmi.progress_measure',
  SESSION_TIME: 'cmi.session_time',
  TOTAL_TIME: 'cmi.total_time',
  LOCATION: 'cmi.location',
  SUSPEND_DATA: 'cmi.suspend_data',
} as const;




