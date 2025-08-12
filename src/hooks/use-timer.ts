import { useCallback, useEffect, useRef, useState } from "react";

interface TimerOptions {
  time: number; // time in minutes
  onTimeEnd?: () => void;
  onTimeStart?: () => void;
  autoStart?: boolean;
}

interface TimerState {
  isRunning: boolean;
  timeLeft: number; // time left in seconds
  formattedTime: string;
}

export function useTimer({
  time,
  onTimeEnd,
  onTimeStart,
  autoStart = false
}: TimerOptions) {
  const [timerState, setTimerState] = useState<TimerState>({
    isRunning: false,
    timeLeft: time * 60, // convert minutes to seconds
    formattedTime: formatTime(time * 60)
  });

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const onTimeEndRef = useRef(onTimeEnd);
  const onTimeStartRef = useRef(onTimeStart);

  // Format time helper function
  function formatTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  // Update refs when callbacks change
  useEffect(() => {
    onTimeEndRef.current = onTimeEnd;
    onTimeStartRef.current = onTimeStart;
  }, [onTimeEnd, onTimeStart]);

  // Start timer
  const startTimer = useCallback(() => {
    if (timerState.isRunning || timerState.timeLeft <= 0) return;

    setTimerState(prev => ({ ...prev, isRunning: true }));
    onTimeStartRef.current?.();

    intervalRef.current = setInterval(() => {
      setTimerState(prev => {
        const newTimeLeft = prev.timeLeft - 1;

        if (newTimeLeft <= 0) {
          // Timer ended
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
          onTimeEndRef.current?.();
          return {
            isRunning: false,
            timeLeft: 0,
            formattedTime: formatTime(0)
          };
        }

        return {
          ...prev,
          timeLeft: newTimeLeft,
          formattedTime: formatTime(newTimeLeft)
        };
      });
    }, 1000);
  }, [timerState.isRunning, timerState.timeLeft]);

  // Pause timer
  const pauseTimer = useCallback(() => {
    if (!timerState.isRunning) return;

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    setTimerState(prev => ({ ...prev, isRunning: false }));
  }, [timerState.isRunning]);

  // Reset timer
  const resetTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    const initialTime = time * 60;
    setTimerState({
      isRunning: false,
      timeLeft: initialTime,
      formattedTime: formatTime(initialTime)
    });
  }, [time]);

  // Restart timer
  const restartTimer = useCallback(() => {
    resetTimer();
    startTimer();
  }, [resetTimer, startTimer]);

  // Auto-start timer if enabled
  useEffect(() => {
    if (autoStart && time > 0) {
      // Use setTimeout to avoid immediate execution during render
      const timer = setTimeout(() => {
        startTimer();
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [autoStart, time, startTimer]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Reset timer when time prop changes
  useEffect(() => {
    resetTimer();
  }, [time, resetTimer]);

  return {
    ...timerState,
    startTimer,
    pauseTimer,
    resetTimer,
    restartTimer,
    // Convenience getters
    minutes: Math.floor(timerState.timeLeft / 60),
    seconds: timerState.timeLeft % 60,
    percentage: time > 0 ? ((time * 60 - timerState.timeLeft) / (time * 60)) * 100 : 0,
    nearEnd: timerState.timeLeft <= 5 * 60,
  };
}