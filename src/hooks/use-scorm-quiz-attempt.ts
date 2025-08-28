import {
    CompleteScormQuizRequest,
    ScormQuizAttempt,
    scormQuizAttemptsService,
    StartScormQuizRequest
} from '@/services/scorm-quiz-attempts-api';
import { useCallback, useState } from 'react';

export interface UseScormQuizAttemptReturn {
  attempt: ScormQuizAttempt | null;
  loading: boolean;
  error: string | null;
  startQuiz: (request: StartScormQuizRequest) => Promise<void>;
  completeQuiz: (request: CompleteScormQuizRequest) => Promise<ScormQuizAttempt | void>;
  resetAttempt: () => void;
}

export function useScormQuizAttempt(): UseScormQuizAttemptReturn {
  const [attempt, setAttempt] = useState<ScormQuizAttempt | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startQuiz = useCallback(async (request: StartScormQuizRequest) => {
    setLoading(true);
    setError(null);
    
    try {
      // Call the real API
      const response = await scormQuizAttemptsService.startQuiz(request);
      console.log('SCORM quiz API response:', response);
      
      // Extract the actual attempt data from the response
      const newAttempt = (response as any).data || response;
      setAttempt(newAttempt);
      console.log('SCORM quiz started successfully:', newAttempt);
      
      // Store attemptId in localStorage for persistence
      if (newAttempt.attemptId) {
        localStorage.setItem('currentQuizAttemptId', newAttempt.attemptId);
        console.log('Attempt ID saved to localStorage:', newAttempt.attemptId);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to start SCORM quiz');
      console.error('Failed to start SCORM quiz:', err);
      throw err; // Re-throw to let the component handle it
    } finally {
      setLoading(false);
    }
  }, []);

  const completeQuiz = useCallback(async (request: CompleteScormQuizRequest) => {
    setLoading(true);
    setError(null);
    
    // Get attemptId from current attempt or localStorage
    let attemptId = request.attemptId;
    if (!attemptId && attempt) {
      attemptId = attempt.attemptId;
    }
    if (!attemptId) {
      const storedAttemptId = localStorage.getItem('currentQuizAttemptId');
      if (storedAttemptId) {
        attemptId = storedAttemptId;
      }
    }
    
    if (!attemptId) {
      const errorMsg = 'No attempt ID found. Please start the quiz again.';
      setError(errorMsg);
      console.error(errorMsg);
      throw new Error(errorMsg);
    }
    
    // Create the complete request with the correct attemptId
    const completeRequest = {
      ...request,
      attemptId: attemptId
    };
    
    console.log('Completing quiz with attemptId:', attemptId);
    console.log('Complete request payload:', completeRequest);
    
    try {
      // Call the real API
      const response = await scormQuizAttemptsService.completeQuiz(completeRequest);
      console.log('SCORM quiz complete API response:', response);
      
      // Extract the actual attempt data from the response
      const result = (response as any).data || response;
      setAttempt(result);
      console.log('SCORM quiz completed successfully:', result);
      
      // Clear the attemptId from localStorage after successful completion
      localStorage.removeItem('currentQuizAttemptId');
      
      return result;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to complete SCORM quiz');
      console.error('Failed to complete SCORM quiz:', err);
      throw err; // Re-throw to let the component handle it
    } finally {
      setLoading(false);
    }
  }, [attempt]);

  const resetAttempt = useCallback(() => {
    setAttempt(null);
    setError(null);
    // Clear attemptId from localStorage
    localStorage.removeItem('currentQuizAttemptId');
  }, []);

  return {
    attempt,
    loading,
    error,
    startQuiz,
    completeQuiz,
    resetAttempt,
  };
} 