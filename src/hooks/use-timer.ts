import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface TimerOptions {
  time: number; // time in minutes
  onTimeEnd?: () => void;
  onTimeStart?: () => void;
  autoStart?: boolean;
  updateInterval?: number; // How often to update (default: 1000ms)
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
  autoStart = false,
  updateInterval = 1000,
}: TimerOptions) {
  // Memoized format time helper function - defined before useState
  const formatTime = useCallback((seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  }, []);

  const [timerState, setTimerState] = useState<TimerState>(() => ({
    isRunning: false,
    timeLeft: time * 60, // convert minutes to seconds
    formattedTime: formatTime(time * 60),
  }));

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const onTimeEndRef = useRef(onTimeEnd);
  const onTimeStartRef = useRef(onTimeStart);
  const lastUpdateRef = useRef(Date.now());

  // Memoized computed values to prevent unnecessary recalculations
  const computedValues = useMemo(() => {
    const minutes = Math.floor(timerState.timeLeft / 60);
    const seconds = timerState.timeLeft % 60;
    const percentage =
      time > 0 ? ((time * 60 - timerState.timeLeft) / (time * 60)) * 100 : 0;
    const nearEnd = timerState.timeLeft <= 5 * 60;

    return { minutes, seconds, percentage, nearEnd };
  }, [timerState.timeLeft, time]);

  // Update refs when callbacks change
  useEffect(() => {
    onTimeEndRef.current = onTimeEnd;
    onTimeStartRef.current = onTimeStart;
  }, [onTimeEnd, onTimeStart]);

  // Start timer with optimized update logic
  const startTimer = useCallback(() => {
    if (timerState.isRunning || timerState.timeLeft <= 0) return;

    setTimerState((prev) => ({ ...prev, isRunning: true }));
    onTimeStartRef.current?.();
    lastUpdateRef.current = Date.now();

    intervalRef.current = setInterval(() => {
      const now = Date.now();
      const timeDiff = Math.floor((now - lastUpdateRef.current) / 1000);

      if (timeDiff >= 1) {
        setTimerState((prev) => {
          const newTimeLeft = Math.max(0, prev.timeLeft - timeDiff);
          lastUpdateRef.current = now;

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
              formattedTime: formatTime(0),
            };
          }

          return {
            ...prev,
            timeLeft: newTimeLeft,
            formattedTime: formatTime(newTimeLeft),
          };
        });
      }
    }, updateInterval);
  }, [timerState.isRunning, timerState.timeLeft, updateInterval, formatTime]);

  // Pause timer
  const pauseTimer = useCallback(() => {
    if (!timerState.isRunning) return;

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    setTimerState((prev) => ({ ...prev, isRunning: false }));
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
      formattedTime: formatTime(initialTime),
    });
    lastUpdateRef.current = Date.now();
  }, [time, formatTime]);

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
    ...computedValues,
    startTimer,
    pauseTimer,
    resetTimer,
    restartTimer,
  };
}