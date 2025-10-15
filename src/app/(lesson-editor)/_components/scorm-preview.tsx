'use client';

import ScormPlayer from '@/components/scorm/ScormPlayer';
import { useScormSession } from '@/hooks/scorm/useScormSession';
import { useAuth } from '@/hooks/use-auth';
import { useEffect, useState } from 'react';

interface ScormPreviewProps {
  courseId: string;
  scoId: string;
}

export function ScormPreview({ courseId, scoId }: ScormPreviewProps) {
  const { user } = useAuth();
  const [authToken, setAuthToken] = useState<string | null>(null);

  // Get auth token from localStorage
  useEffect(() => {
    const token = localStorage.getItem('access_token'); // Fixed: use 'access_token' instead of 'auth_token'
    console.log('[SCORM Preview] Auth token check:', token ? 'Found' : 'Not found');
    if (token) {
      setAuthToken(token);
    }
  }, []);

  const backendUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:4000';
  
  console.log('[SCORM Preview] State:', { 
    authToken: authToken ? 'Present' : 'None', 
    courseId, 
    scoId,
    backendUrl 
  });
  
  const { sessionData, loading, error } = useScormSession({
    courseId,
    scoId,
    backendUrl,
    authToken: authToken || '',
  });

  console.log('[SCORM Preview] Session state:', { sessionData: !!sessionData, loading, error });

  if (loading || !authToken) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <div>
            <p className="text-gray-900 font-medium">
              {!authToken ? 'Getting authentication...' : 'Loading SCORM content...'}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {!authToken ? 'Please wait...' : `Course ID: ${courseId.slice(0, 8)}...`}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="text-center max-w-md">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Failed to Load SCORM Content
          </h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <div className="text-xs text-left bg-red-50 p-4 rounded-lg border border-red-200">
            <p className="font-mono text-gray-700">
              <strong>Debug Info:</strong><br/>
              Course ID: {courseId}<br/>
              SCO ID: {scoId}<br/>
              Backend: {backendUrl}<br/>
              Auth Token: {authToken ? 'Present' : 'Missing'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!sessionData) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Initializing session...</p>
        </div>
      </div>
    );
  }

  return <ScormPlayer sessionData={sessionData} authToken={authToken!} debugMode={false} />;
}

