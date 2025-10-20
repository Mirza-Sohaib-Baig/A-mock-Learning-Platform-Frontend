// Launch response from backend
export interface ScormLaunchResponse {
  launchUrl: string;
  sessionId: string;
  apiUrl: string;
  courseTitle: string;
  scoTitle: string;
  scormVersion: '1.2' | '2004';
  parameters: {
    userId: string;
    courseId: string;
    scoId: string;
    sessionId: string;
    apiUrl: string;
  };
}

// SCORM API request
export interface ScormApiRequest {
  method: string;
  sessionId: string;
  courseId: string;
  scoId: string;
  parameter?: string;
  value?: string;
  metadata?: {
    userId: string;
    scormVersion: '1.2' | '2004';
    timestamp: string;
  };
}

// SCORM API response
export interface ScormApiResponse {
  result: string;
  errorCode: string;
  errorString?: string;
  diagnostic?: string;
  value?: string;
  sessionInfo?: {
    sessionId: string;
    courseId: string;
    scoId: string;
    sessionStatus: string;
  };
}

// SCORM API interface (what gets exposed on window)
export interface ScormAPI {
  LMSInitialize: (parameter: string) => string;
  LMSFinish: (parameter: string) => string;
  LMSGetValue: (element: string) => string;
  LMSSetValue: (element: string, value: string) => string;
  LMSCommit: (parameter: string) => string;
  LMSGetLastError: () => string;
  LMSGetErrorString: (errorCode: string) => string;
  LMSGetDiagnostic: (errorCode: string) => string;
}

// SCORM 2004 API interface
export interface Scorm2004API {
  Initialize: (parameter: string) => string;
  Terminate: (parameter: string) => string;
  GetValue: (element: string) => string;
  SetValue: (element: string, value: string) => string;
  Commit: (parameter: string) => string;
  GetLastError: () => string;
  GetErrorString: (errorCode: string) => string;
  GetDiagnostic: (errorCode: string) => string;
}

// SCORM Progress tracking
export interface ScormProgress {
  sessionId: string;
  courseId: string;
  scoId: string;
  sessionStatus: 'active' | 'terminated' | 'suspended';
  completionStatus: string;
  successStatus: string;
  progressMeasure: number;
  scoreRaw: number;
  scoreScaled: number;
  totalTime: number;
  lessonLocation: string;
  suspendData: string;
}

// Extend window to include SCORM APIs
declare global {
  interface Window {
    API: ScormAPI;
    API_1484_11: Scorm2004API; // SCORM 2004
  }
}

export { };




