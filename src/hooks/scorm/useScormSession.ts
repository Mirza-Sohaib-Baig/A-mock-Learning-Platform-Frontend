'use client';

import { ScormLaunchResponse } from '@/lib/scorm/scorm-types';
import { useEffect, useState } from 'react';

interface UseScormSessionProps {
  courseId: string;
  scoId: string;
  backendUrl: string;
  authToken: string;
  lessonSlug?: string;
  moduleSlug?: string;
}

export function useScormSession(props: UseScormSessionProps) {
  const [sessionData, setSessionData] = useState<ScormLaunchResponse | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Don't run if authToken or scoId is not available
    if (!props.authToken) {
      console.log('[SCORM] Waiting for auth token...');
      return;
    }

    if (!props.scoId) {
      console.log('[SCORM] No scoId provided, skipping session initialization');
      setLoading(false);
      return;
    }

    async function initializeSession() {
      console.log('[SCORM] Initializing session with auth token');
      try {
        const requestBody: any = {
          courseId: props.courseId,
          scoId: props.scoId,
        };

        if (props.lessonSlug) {
          requestBody.lessonSlug = props.lessonSlug;
        }

        if (props.moduleSlug) {
          requestBody.moduleSlug = props.moduleSlug;
        }

        const response = await fetch(
          `${props.backendUrl}/api/scorm-launcher/launch`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${props.authToken}`,
            },
            body: JSON.stringify(requestBody),
          },
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.message || 'Failed to launch SCORM content',
          );
        }

        const responseJson = await response.json();
        console.log('[SCORM] Launch response:', responseJson);
        
        // Backend returns wrapped response: { code, status, message, data }
        // Extract the actual SCORM data from the 'data' property
        const scormData: ScormLaunchResponse = responseJson.data || responseJson;
        
        console.log('[SCORM] Extracted SCORM data:', scormData);
        setSessionData(scormData);
        setError(null);
      } catch (err: any) {
        console.error('[SCORM] Failed to initialize session', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    initializeSession();
  }, [props.courseId, props.scoId, props.backendUrl, props.authToken, props.lessonSlug, props.moduleSlug]);

  return { sessionData, loading, error };
}

