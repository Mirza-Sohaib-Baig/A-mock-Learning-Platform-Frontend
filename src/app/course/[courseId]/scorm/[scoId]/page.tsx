'use client';

import ScormPlayer from '@/components/scorm/ScormPlayer';
import { useScormSession } from '@/hooks/scorm/useScormSession';
import { useParams, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function ScormPlayerPage() {
  const params = useParams();
  const searchParams = useSearchParams();

  const courseId = params.courseId as string;
  const scoId = params.scoId as string;
  const debug = searchParams.get('debug') === 'true';
  const lessonSlug = searchParams.get('lessonSlug') || undefined;
  const moduleSlug = searchParams.get('moduleSlug') || undefined;

  // Get auth token from localStorage (matches the key used in http-client.ts)
  const [authToken, setAuthToken] = useState<string>('');

  useEffect(() => {
    // Retrieve auth token from localStorage using the correct key
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token') || '';
      setAuthToken(token);
      console.log('🔑 SCORM Player - Auth token retrieved:', token ? 'Token present' : 'No token found');
    }
  }, []);

  const { sessionData, loading, error } = useScormSession({
    courseId,
    scoId,
    backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000',
    authToken,
    lessonSlug,
    moduleSlug,
  });

  if (loading || !authToken) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="spinner" />
          <p className="mt-4">Initializing SCORM session...</p>
        </div>
      </div>
    );
  }

  if (error || !sessionData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center text-red-600">
          <h2 className="text-xl font-bold">Error</h2>
          <p className="mt-2">{error || 'Failed to load SCORM content'}</p>
        </div>
      </div>
    );
  }

  return <ScormPlayer sessionData={sessionData} authToken={authToken} debugMode={debug} />;
}

