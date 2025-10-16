import { httpClient } from '@/config/http-client';
import { useParams } from 'next/navigation';
import { useEffect, useRef } from 'react';

export function useCourseTimeTracking() {
  const { courseId } = useParams();
  const startTimeRef = useRef<number>(Date.now());
  const intervalRef = useRef<NodeJS.Timeout>();
  const totalTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!courseId || typeof courseId !== 'string') return;

    console.log('🕐 Starting time tracking for course:', courseId);

    // Reset start time when course changes
    startTimeRef.current = Date.now();
    totalTimeRef.current = 0;

    // Send time every 30 seconds
    intervalRef.current = setInterval(async () => {
      const timeSpentSeconds = 30; // 30 seconds each interval
      totalTimeRef.current += timeSpentSeconds;

      console.log('⏱️ Time tracked:', totalTimeRef.current, 'seconds total for course:', courseId);

      try {
        const requestData = {
          courseId,
          timeSpent: Math.round(timeSpentSeconds), // Send seconds as integer
          timestamp: new Date().toISOString()
        };

        console.log('📤 Sending time tracking data:', requestData);

        const response = await httpClient.post('/learner/dashboard/track-time', requestData);

        console.log('✅ Time tracking sent successfully:', response.data);
      } catch (error) {
        console.error('❌ Failed to send time tracking:', error);
      }
    }, 30000); // 30 seconds

    // Cleanup on unmount or course change
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        console.log('🛑 Stopped time tracking for course:', courseId, 'Total time:', totalTimeRef.current, 'seconds');
      }
    };
  }, [courseId]);

  // Also track time when user leaves the page
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        console.log('🛑 Page unload - stopped time tracking for course:', courseId);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [courseId]);
}
