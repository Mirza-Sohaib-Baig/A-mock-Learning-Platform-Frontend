'use client';

import { ScormProgress } from '@/lib/scorm/scorm-types';
import { useEffect, useState } from 'react';

interface UseScormProgressProps {
  sessionId: string;
  backendUrl: string;
  authToken: string;
  pollingInterval?: number; // In milliseconds
}

export function useScormProgress(props: UseScormProgressProps) {
  const [progress, setProgress] = useState<ScormProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Don't run if authToken is not yet available
    if (!props.authToken) {
      console.log('[SCORM Progress] Waiting for auth token...');
      return;
    }

    let intervalId: NodeJS.Timeout | null = null;

    async function fetchProgress() {
      try {
        const response = await fetch(
          `${props.backendUrl}/api/scorm-progress/sessions/${props.sessionId}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${props.authToken}`,
            },
          },
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.message || 'Failed to fetch SCORM progress',
          );
        }

        const responseJson = await response.json();
        // Backend returns wrapped response: { code, status, message, data }
        // Extract the actual progress data from the 'data' property
        const progressData: ScormProgress = responseJson.data || responseJson;
        
        setProgress(progressData);
        setError(null);
        setLoading(false);
      } catch (err: any) {
        console.error('[SCORM] Failed to fetch progress', err);
        setError(err.message);
        setLoading(false);
      }
    }

    // Initial fetch
    fetchProgress();

    // Set up polling if interval is provided
    if (props.pollingInterval && props.pollingInterval > 0) {
      intervalId = setInterval(fetchProgress, props.pollingInterval);
    }

    // Cleanup
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [props.sessionId, props.backendUrl, props.authToken, props.pollingInterval]);

  return { progress, loading, error };
}

