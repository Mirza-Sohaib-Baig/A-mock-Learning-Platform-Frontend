import { SCORM_ERRORS, SCORM_ERROR_MESSAGES } from './scorm-constants';
import { ScormApiRequest, ScormApiResponse } from './scorm-types';

export class ScormApiBridge {
  private apiUrl: string;
  private sessionId: string;
  private courseId: string;
  private scoId: string;
  private userId: string;
  private scormVersion: '1.2' | '2004';
  private authToken: string;
  private lastError: string = SCORM_ERRORS.NO_ERROR;
  private lastErrorString: string = '';
  private lastDiagnostic: string = '';
  private debugMode: boolean = false;

  constructor(config: {
    apiUrl: string;
    sessionId: string;
    courseId: string;
    scoId: string;
    userId: string;
    scormVersion: '1.2' | '2004';
    authToken: string;
    debugMode?: boolean;
  }) {
    this.apiUrl = config.apiUrl;
    this.sessionId = config.sessionId;
    this.courseId = config.courseId;
    this.scoId = config.scoId;
    this.userId = config.userId;
    this.scormVersion = config.scormVersion;
    this.authToken = config.authToken;
    this.debugMode = config.debugMode || false;
  }

  private log(message: string, data?: any) {
    if (this.debugMode) {
      console.log(`[SCORM API] ${message}`, data || '');
    }
  }

  private logError(message: string, error?: any) {
    console.error(`[SCORM API ERROR] ${message}`, error || '');
  }

  private setError(code: string, message?: string, diagnostic?: string) {
    this.lastError = code;
    this.lastErrorString = message || SCORM_ERROR_MESSAGES[code] || '';
    this.lastDiagnostic = diagnostic || '';
    this.logError(`Error ${code}: ${this.lastErrorString}`, diagnostic);
  }

  /**
   * Make synchronous API call to backend
   * IMPORTANT: Must be synchronous for SCORM compliance
   */
  private callLMSApi(
    method: string,
    parameter?: string,
    value?: string,
  ): ScormApiResponse {
    this.log('Calling LMS API', { method, parameter, value });

    try {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', this.apiUrl, false); // false = synchronous
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.setRequestHeader('Authorization', `Bearer ${this.authToken}`);
      xhr.timeout = 5000; // 5 second timeout

      const requestData: ScormApiRequest = {
        method,
        sessionId: this.sessionId,
        courseId: this.courseId,
        scoId: this.scoId,
        metadata: {
          userId: this.userId,
          scormVersion: this.scormVersion,
          timestamp: new Date().toISOString(),
        },
      };

      if (parameter !== undefined && parameter !== null) {
        requestData.parameter = parameter;
      }

      if (value !== undefined && value !== null) {
        requestData.value = value;
      }

      xhr.send(JSON.stringify(requestData));

      if (xhr.status === 200) {
        const responseJson = JSON.parse(xhr.responseText);
        // Backend may return wrapped response: { code, status, message, data }
        // Extract the actual SCORM API response from 'data' property if it exists
        const response: ScormApiResponse = responseJson.data || responseJson;
        this.log('LMS API response', response);

        if (
          response.errorCode &&
          response.errorCode !== SCORM_ERRORS.NO_ERROR
        ) {
          this.setError(
            response.errorCode,
            response.errorString,
            response.diagnostic,
          );
        } else {
          this.lastError = SCORM_ERRORS.NO_ERROR;
          this.lastErrorString = '';
          this.lastDiagnostic = '';
        }

        return response;
      } else {
        this.setError(
          SCORM_ERRORS.GENERAL_EXCEPTION,
          `HTTP ${xhr.status}: ${xhr.statusText}`,
          xhr.responseText,
        );
        return {
          result: 'false',
          errorCode: SCORM_ERRORS.GENERAL_EXCEPTION,
          errorString: `HTTP ${xhr.status}`,
        };
      }
    } catch (error: any) {
      // Check if this is a network error during cleanup (common in dev mode)
      const isNetworkError = error.message && (
        error.message.includes('NetworkError') ||
        error.message.includes('Failed to fetch') ||
        error.message.includes('Load failed')
      );
      
      if (isNetworkError) {
        // Less alarming log for network errors (common during React cleanup)
        console.warn('[SCORM API] Network call failed (may be due to component cleanup):', error.message);
      } else {
        this.logError('API call failed', error);
      }
      
      this.setError(
        SCORM_ERRORS.GENERAL_EXCEPTION,
        'Network error',
        error.message,
      );
      return {
        result: 'false',
        errorCode: SCORM_ERRORS.GENERAL_EXCEPTION,
        errorString: 'Network error',
      };
    }
  }

  // SCORM 1.2 API Methods
  public LMSInitialize(parameter: string): string {
    this.log('LMSInitialize called', parameter);
    const response = this.callLMSApi('LMSInitialize', parameter);
    return response.result === 'true' ? 'true' : 'false';
  }

  public LMSFinish(parameter: string): string {
    this.log('LMSFinish called', parameter);
    const response = this.callLMSApi('LMSFinish', parameter);
    return response.result === 'true' ? 'true' : 'false';
  }

  public LMSGetValue(element: string): string {
    this.log('LMSGetValue called', element);
    const response = this.callLMSApi('LMSGetValue', element);
    return response.value || response.result || '';
  }

  public LMSSetValue(element: string, value: string): string {
    this.log('LMSSetValue called', { element, value });
    const response = this.callLMSApi('LMSSetValue', element, value);
    return response.result === 'true' ? 'true' : 'false';
  }

  public LMSCommit(parameter: string): string {
    this.log('LMSCommit called', parameter);
    const response = this.callLMSApi('LMSCommit', parameter);
    return response.result === 'true' ? 'true' : 'false';
  }

  public LMSGetLastError(): string {
    return this.lastError;
  }

  public LMSGetErrorString(errorCode: string): string {
    if (errorCode) {
      return SCORM_ERROR_MESSAGES[errorCode] || '';
    }
    return this.lastErrorString;
  }

  public LMSGetDiagnostic(errorCode: string): string {
    return this.lastDiagnostic;
  }

  // SCORM 2004 API Methods (mapped to same handlers)
  public Initialize(parameter: string): string {
    return this.LMSInitialize(parameter);
  }

  public Terminate(parameter: string): string {
    return this.LMSFinish(parameter);
  }

  public GetValue(element: string): string {
    return this.LMSGetValue(element);
  }

  public SetValue(element: string, value: string): string {
    return this.LMSSetValue(element, value);
  }

  public Commit(parameter: string): string {
    return this.LMSCommit(parameter);
  }

  public GetLastError(): string {
    return this.LMSGetLastError();
  }

  public GetErrorString(errorCode: string): string {
    return this.LMSGetErrorString(errorCode);
  }

  public GetDiagnostic(errorCode: string): string {
    return this.LMSGetDiagnostic(errorCode);
  }
}

