'use client';

import { ScormApiBridge } from '@/lib/scorm/scorm-api-bridge';
import { Scorm2004API, ScormAPI } from '@/lib/scorm/scorm-types';
import { useEffect, useRef } from 'react';

interface UseScormApiProps {
  apiUrl: string;
  sessionId: string;
  courseId: string;
  scoId: string;
  userId: string;
  scormVersion: '1.2' | '2004';
  authToken: string;
  debugMode?: boolean;
}

export function useScormApi(props: UseScormApiProps) {
  const bridgeRef = useRef<ScormApiBridge | null>(null);
  const isInitializedRef = useRef<boolean>(false);

  useEffect(() => {
    // Create SCORM API bridge
    const bridge = new ScormApiBridge({
      apiUrl: props.apiUrl,
      sessionId: props.sessionId,
      courseId: props.courseId,
      scoId: props.scoId,
      userId: props.userId,
      scormVersion: props.scormVersion,
      authToken: props.authToken,
      debugMode: props.debugMode,
    });

    bridgeRef.current = bridge;
    isInitializedRef.current = false; // Reset on each effect run

    // Create SCORM API object
    const scormApi: ScormAPI = {
      LMSInitialize: (parameter: string) => {
        isInitializedRef.current = true; // Mark as initialized when LMSInitialize is called
        return bridge.LMSInitialize(parameter);
      },
      LMSFinish: (parameter: string) => bridge.LMSFinish(parameter),
      LMSGetValue: (element: string) => bridge.LMSGetValue(element),
      LMSSetValue: (element: string, value: string) =>
        bridge.LMSSetValue(element, value),
      LMSCommit: (parameter: string) => bridge.LMSCommit(parameter),
      LMSGetLastError: () => bridge.LMSGetLastError(),
      LMSGetErrorString: (errorCode: string) =>
        bridge.LMSGetErrorString(errorCode),
      LMSGetDiagnostic: (errorCode: string) =>
        bridge.LMSGetDiagnostic(errorCode),
    };

    // Expose on window for SCORM 1.2
    if (props.scormVersion === '1.2') {
      window.API = scormApi;
      if (window.parent && window.parent !== window) {
        window.parent.API = scormApi;
      }
    }

    // Expose on window for SCORM 2004
    if (props.scormVersion === '2004') {
      const scorm2004Api: Scorm2004API = {
        Initialize: (parameter: string) => {
          isInitializedRef.current = true; // Mark as initialized when Initialize is called
          return bridge.Initialize(parameter);
        },
        Terminate: (parameter: string) => bridge.Terminate(parameter),
        GetValue: (element: string) => bridge.GetValue(element),
        SetValue: (element: string, value: string) =>
          bridge.SetValue(element, value),
        Commit: (parameter: string) => bridge.Commit(parameter),
        GetLastError: () => bridge.GetLastError(),
        GetErrorString: (errorCode: string) => bridge.GetErrorString(errorCode),
        GetDiagnostic: (errorCode: string) => bridge.GetDiagnostic(errorCode),
      };

      window.API_1484_11 = scorm2004Api;
      if (window.parent && window.parent !== window) {
        window.parent.API_1484_11 = scorm2004Api;
      }
    }

    console.log('[SCORM] API initialized', {
      version: props.scormVersion,
      sessionId: props.sessionId,
    });

    // Cleanup on unmount
    return () => {
      // Only try to terminate if the API was actually used
      // In React Strict Mode (dev), this prevents errors during premature cleanup
      console.log('[SCORM] Cleanup called, isInitialized:', isInitializedRef.current);
      
      if (!isInitializedRef.current) {
        console.log('[SCORM] Skipping terminate - API was never initialized');
        // Still clean up window objects
        if (props.scormVersion === '1.2') {
          delete window.API;
          if (window.parent && window.parent !== window) {
            delete window.parent.API;
          }
        } else {
          delete window.API_1484_11;
          if (window.parent && window.parent !== window) {
            delete window.parent.API_1484_11;
          }
        }
        return;
      }

      // Try to finish session on unmount
      try {
        console.log('[SCORM] Attempting to terminate session');
        if (props.scormVersion === '1.2') {
          bridge.LMSFinish('');
          delete window.API;
          if (window.parent && window.parent !== window) {
            delete window.parent.API;
          }
        } else {
          bridge.Terminate('');
          delete window.API_1484_11;
          if (window.parent && window.parent !== window) {
            delete window.parent.API_1484_11;
          }
        }
      } catch (error) {
        // Suppress errors during cleanup - this can happen in dev mode
        console.warn('[SCORM] Non-critical error during cleanup (expected in dev mode):', error);
      }
    };
  }, [props]);

  return bridgeRef.current;
}

