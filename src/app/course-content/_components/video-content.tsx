"use client";

import { Button } from "@/components/ui/button";
import { FocusModeButton } from "@/components/ui/focus-mode-button";
import {
  MuxTranscript,
  muxTranscriptService,
} from "@/services/mux-transcript-api";
import {
  TranscriptionResult,
  videoTranscriptionService,
} from "@/services/video-transcription-service";
import { Clock, Eye, Globe, Loader2, Play } from "lucide-react";
import { useParams } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { useFocusMode } from "../_contexts/focus-mode-context";
import {
  useLessonProgressTracking,
  useUnifiedProgress,
  useVideoProgressTracking,
} from "../_contexts/unified-progress-context";

// TypeScript declaration for mux-video custom element
declare global {
  namespace JSX {
    interface IntrinsicElements {
      "mux-video": {
        "playback-id"?: string;
        controls?: boolean;
        autoplay?: boolean;
        muted?: boolean;
        className?: string;
        title?: string;
        style?: React.CSSProperties;
      };
    }
  }
}

interface VideoContentProps {
  title: string;
  duration: string;
  viewCount: string;
  onNext?: () => void;
  onPrevious?: () => void;
  canGoNext?: boolean;
  canGoPrevious?: boolean;
  contentData?: any; // Add contentData prop to receive video data
  lessonSlug?: string; // Add lesson slug for progress tracking
  moduleSlug?: string; // Add module slug for SCORM tracking
  contentId?: string; // Add content ID for progress tracking
}

export function VideoContent({
  title,
  duration,
  viewCount,
  onNext,
  onPrevious,
  canGoNext = false,
  canGoPrevious = false,
  contentData,
  lessonSlug,
  moduleSlug,
  contentId,
}: VideoContentProps) {
  const { isFocusMode, setIsFocusMode } = useFocusMode();
  const params = useParams();
  const courseId = params.courseId as string;
  const [videoData, setVideoData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "transcript">(
    "overview"
  );
  const [transcript, setTranscript] = useState<MuxTranscript | null>(null);
  const [transcriptLoading, setTranscriptLoading] = useState(false);
  const [enhancedTranscription, setEnhancedTranscription] =
    useState<TranscriptionResult | null>(null);

  // Unified progress tracking
  const {
    setCurrentLesson,
    refreshDetailedProgress,
    courseProgress,
    detailedProgress,
    trackFileCompletion,
  } = useUnifiedProgress();
  const { trackProgress, getBookmark, setBookmark } = useVideoProgressTracking(
    courseId,
    lessonSlug || "",
    moduleSlug
  );
  const { markAsStarted, updateProgress, markAsCompleted } =
    useLessonProgressTracking(
      courseId,
      lessonSlug || "",
      moduleSlug || "default-module" // Fallback to default-module if not provided
    );

  // Video element refs for progress tracking
  const videoRef = useRef<HTMLVideoElement>(null);
  const muxVideoRef = useRef<any>(null);
  const progressTrackingRef = useRef<{
    lastUpdate: number;
    startTime: number;
    totalWatchTime: number;
    sessionStarted: boolean;
  }>({
    lastUpdate: 0,
    startTime: 0,
    totalWatchTime: 0,
    sessionStarted: false,
  });

  // Generate content ID if not provided
  const effectiveContentId =
    contentId ||
    `video_${lessonSlug || "unknown"}_${title
      .replace(/\s+/g, "_")
      .toLowerCase()}`;

  // Initialize lesson tracking when component mounts
  useEffect(() => {
    if (courseId && lessonSlug) {
      console.log(
        "Lesson navigation detected, initializing progress tracking for:",
        lessonSlug
      );
      setCurrentLesson(lessonSlug);

      // Check completion status from summary API (courseProgress) first, as it's the source of truth
      let completionStatus:
        | "not_started"
        | "in_progress"
        | "completed"
        | undefined = undefined;

      if (courseProgress?.lessonProgress?.[lessonSlug]) {
        completionStatus =
          courseProgress.lessonProgress[lessonSlug].completionStatus;
        console.log("📊 Video lesson status from summary API:", {
          lessonSlug,
          completionStatus,
          lastAccessed: courseProgress.lessonProgress[lessonSlug].lastAccessed,
          progressPercentage:
            courseProgress.lessonProgress[lessonSlug].progressPercentage,
        });
      } else {
        console.log(
          "📊 Video lesson not found in summary API, checking detailed progress"
        );
        // Fallback to detailed progress if not in summary
        const lessonProgress = detailedProgress?.unifiedLessons?.find(
          (l: any) => l.lessonSlug === lessonSlug
        );
        completionStatus = lessonProgress?.completionStatus;
      }

      const shouldMarkAsStarted =
        !completionStatus || completionStatus === "not_started";

      console.log("📊 Final video lesson status check:", {
        lessonSlug,
        completionStatus,
        shouldMarkAsStarted,
      });

      // Only initialize session tracking if lesson is not completed
      if (completionStatus !== "completed") {
        progressTrackingRef.current.sessionStarted = true;
        progressTrackingRef.current.startTime = Date.now();

        // Only call update API if lesson hasn't been started yet
        if (shouldMarkAsStarted) {
          console.log("📤 Marking video lesson as started:", lessonSlug);
          markAsStarted();
        } else {
          console.log(
            "⏭️  Video lesson already " +
              completionStatus +
              ", skipping update API call"
          );
        }
      } else {
        console.log(
          "✅ Video lesson already completed - NO progress tracking will be initialized"
        );
        progressTrackingRef.current.sessionStarted = false; // Explicitly disable tracking
      }
    }
  }, [
    courseId,
    lessonSlug,
    setCurrentLesson,
    markAsStarted,
    courseProgress,
    detailedProgress,
  ]);

  // Start initial progress tracking for video content
  useEffect(() => {
    if (progressTrackingRef.current.sessionStarted && effectiveContentId) {
      // Start tracking immediately when lesson loads
      setTimeout(() => {
        console.log(
          "Starting initial progress tracking for video content:",
          effectiveContentId
        );
        trackProgress(effectiveContentId, 0, 1, "start"); // 0 progress initially

        // Also send an immediate progress update to ensure database logging
        setTimeout(() => {
          console.log(
            "Sending immediate progress update to database for video"
          );
          const timeSpent = Math.floor(
            (Date.now() - progressTrackingRef.current.startTime) / 1000
          );
          trackProgress(effectiveContentId, 5, 100, "progress"); // 5% progress with actual time spent
        }, 3000); // 3s after initial tracking
      }, 2000); // 2s delay to ensure progress tracking is initialized
    }
  }, [
    progressTrackingRef.current.sessionStarted,
    effectiveContentId,
    trackProgress,
  ]);

  // Use contentData if provided, otherwise fetch it
  useEffect(() => {
    if (contentData) {
      console.log("VideoContent - Received contentData:", contentData);
      setVideoData(contentData);
      return;
    }

    // If no contentData provided, we can't fetch video
    console.log("VideoContent - No contentData provided");
    setError("No video data available");
  }, [contentData]);

  // Debug: Log video data changes
  useEffect(() => {
    console.log("VideoContent - videoData changed:", videoData);
    console.log("VideoContent - videoData structure:", {
      playbackId: videoData?.playbackId,
      url: videoData?.url,
      fileUrl: videoData?.fileUrl,
      fileName: videoData?.fileName,
      duration: videoData?.duration,
      type: typeof videoData,
    });
  }, [videoData]);

  // Fetch enhanced transcript when video data is available
  useEffect(() => {
    const fetchEnhancedTranscription = async () => {
      if (!videoData?.playbackId) return;

      setTranscriptLoading(true);
      try {
        console.log(
          "Fetching enhanced transcription for playback ID:",
          videoData.playbackId
        );

        // Try enhanced transcription service first
        const enhancedResult =
          await videoTranscriptionService.getMuxTranscription(
            videoData.playbackId
          );
        setEnhancedTranscription(enhancedResult);
        console.log(
          "Enhanced transcription fetched successfully:",
          enhancedResult
        );

        // Also fetch basic MUX transcript as fallback
        const transcripts =
          await muxTranscriptService.getTranscriptByPlaybackId(
            videoData.playbackId
          );
        if (transcripts && transcripts.length > 0) {
          setTranscript(transcripts[0]);
        }
      } catch (err) {
        console.error("Error fetching enhanced transcription:", err);
        // Fallback to basic MUX transcript
        try {
          const transcripts =
            await muxTranscriptService.getTranscriptByPlaybackId(
              videoData.playbackId
            );
          if (transcripts && transcripts.length > 0) {
            setTranscript(transcripts[0]);
          }
        } catch (fallbackErr) {
          console.error("Fallback transcript also failed:", fallbackErr);
        }
      } finally {
        setTranscriptLoading(false);
      }
    };

    fetchEnhancedTranscription();
  }, [videoData?.playbackId]);

  // Progress tracking functions
  const handleVideoProgress = (currentTime: number, duration: number) => {
    // CRITICAL: Don't track progress if session is not started (completed lessons)
    if (
      !progressTrackingRef.current.sessionStarted ||
      !duration ||
      duration === 0
    )
      return;

    // Additional safety check: verify lesson is not completed
    const completionStatus =
      courseProgress?.lessonProgress?.[lessonSlug || ""]?.completionStatus;
    if (completionStatus === "completed") {
      console.log(
        "🛡️  Video lesson already completed - stopping all progress tracking"
      );
      progressTrackingRef.current.sessionStarted = false; // Disable tracking completely
      return;
    }

    const now = Date.now();
    const timeSinceLastUpdate = now - progressTrackingRef.current.lastUpdate;

    // Update progress every 10 seconds or on significant milestones
    if (
      timeSinceLastUpdate >= 10000 ||
      currentTime === 0 ||
      currentTime >= duration * 0.95
    ) {
      trackProgress(effectiveContentId, currentTime, duration, "progress");
      progressTrackingRef.current.lastUpdate = now;
      progressTrackingRef.current.totalWatchTime += timeSinceLastUpdate / 1000;

      // Only update lesson progress if not already completed (double-check)
      if (completionStatus !== "completed") {
        const progressPercentage = (currentTime / duration) * 100;
        const timeSpent = Math.floor(
          (now - progressTrackingRef.current.startTime) / 1000
        );
        updateProgress(progressPercentage, timeSpent);

        console.log("Video progress updated:", {
          currentTime,
          duration,
          progress: progressPercentage,
          totalWatchTime: progressTrackingRef.current.totalWatchTime,
        });
      } else {
        console.log(
          "⏭️  Video lesson already completed, skipping progress update"
        );
      }
    }
  };

  const handleVideoStart = () => {
    // Don't start tracking if lesson is already completed
    const completionStatus =
      courseProgress?.lessonProgress?.[lessonSlug || ""]?.completionStatus;
    if (completionStatus === "completed") {
      console.log(
        "🛡️  Video lesson already completed - not starting progress tracking"
      );
      return;
    }

    const now = Date.now();
    progressTrackingRef.current.startTime = now;
    progressTrackingRef.current.lastUpdate = now;

    console.log("Video playback started");
  };

  const handleVideoEnd = async () => {
    const videoElement = videoRef.current;
    if (videoElement && progressTrackingRef.current.sessionStarted) {
      // Track individual file completion when video naturally ends
      const timeSpent = Math.floor(
        (Date.now() - progressTrackingRef.current.startTime) / 1000
      );

      console.log("📹 Video completed naturally - tracking file completion:", {
        fileId: effectiveContentId,
        duration: videoElement.duration,
        timeSpent,
      });

      // Track video progress for analytics
      trackProgress(
        effectiveContentId,
        videoElement.duration,
        videoElement.duration,
        "complete"
      );

      // Track individual file completion with natural completion flag
      await trackFileCompletion(effectiveContentId, "video", {
        timeSpent,
        duration: videoElement.duration,
        playbackId: effectiveContentId,
        completedNaturally: true,
      });

      // Note: Progress refresh is now handled by trackFileCompletion function
      console.log(
        "✅ Video file completion tracked successfully (natural completion)"
      );
    }
  };

  const handleVideoPause = () => {
    const now = Date.now();
    const sessionTime = (now - progressTrackingRef.current.startTime) / 1000;
    progressTrackingRef.current.totalWatchTime +=
      (now - progressTrackingRef.current.lastUpdate) / 1000;

    console.log("Video paused, session time:", sessionTime);
  };

  // Setup video event listeners
  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    const handleTimeUpdate = () => {
      handleVideoProgress(videoElement.currentTime, videoElement.duration);
    };

    const handlePlay = () => {
      handleVideoStart();
    };

    const handleEnded = () => {
      handleVideoEnd();
    };

    const handlePause = () => {
      handleVideoPause();
    };

    // Add event listeners
    videoElement.addEventListener("timeupdate", handleTimeUpdate);
    videoElement.addEventListener("play", handlePlay);
    videoElement.addEventListener("ended", handleEnded);
    videoElement.addEventListener("pause", handlePause);

    return () => {
      // Cleanup event listeners
      videoElement.removeEventListener("timeupdate", handleTimeUpdate);
      videoElement.removeEventListener("play", handlePlay);
      videoElement.removeEventListener("ended", handleEnded);
      videoElement.removeEventListener("pause", handlePause);
    };
  }, [videoData, effectiveContentId]);

  // Setup MUX video event listeners
  useEffect(() => {
    const muxVideoElement = muxVideoRef.current;
    if (!muxVideoElement || !videoData?.playbackId) return;

    const handleMuxTimeUpdate = () => {
      const currentTime = muxVideoElement.currentTime || 0;
      const duration = muxVideoElement.duration || 0;
      handleVideoProgress(currentTime, duration);
    };

    const handleMuxPlay = () => {
      handleVideoStart();
    };

    const handleMuxEnded = async () => {
      // Don't track completion if lesson is already completed
      const completionStatus =
        courseProgress?.lessonProgress?.[lessonSlug || ""]?.completionStatus;
      if (completionStatus === "completed") {
        console.log(
          "🛡️  MUX Video lesson already completed - not tracking completion"
        );
        return;
      }

      const duration = muxVideoElement.duration || 0;
      if (duration > 0) {
        trackProgress(effectiveContentId, duration, duration, "complete");
      }

      // Also mark lesson as completed if not already
      if (completionStatus !== "completed") {
        await markAsCompleted();

        // Explicitly refresh detailed progress to ensure sidebar updates
        console.log(
          "🔄 Explicitly refreshing detailed progress after MUX video completion"
        );
        await refreshDetailedProgress();
      }

      console.log("MUX Video playback completed");
    };

    const handleMuxPause = () => {
      handleVideoPause();
    };

    // Add event listeners
    muxVideoElement.addEventListener("timeupdate", handleMuxTimeUpdate);
    muxVideoElement.addEventListener("play", handleMuxPlay);
    muxVideoElement.addEventListener("ended", handleMuxEnded);
    muxVideoElement.addEventListener("pause", handleMuxPause);

    return () => {
      // Cleanup event listeners
      muxVideoElement.removeEventListener("timeupdate", handleMuxTimeUpdate);
      muxVideoElement.removeEventListener("play", handleMuxPlay);
      muxVideoElement.removeEventListener("ended", handleMuxEnded);
      muxVideoElement.removeEventListener("pause", handleMuxPause);
    };
  }, [videoData?.playbackId, effectiveContentId]);

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
  };

  return (
    <div className="flex-1 bg-white flex flex-col overflow-auto h-full pb-0">
      {/* Main Video Content */}
      <div className="px-6 pt-6 pb-0">
        {/* Video Title and Focus Mode Button */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-[22px] font-bold text-black leading-normal">
            {title}
          </h1>
          <FocusModeButton />
        </div>

        {/* Video Metadata */}
        <div className="flex items-center gap-8 mb-6">
          <div className="flex flex-col">
            <div className="flex items-center gap-1">
              <Clock className="w-[13px] h-[13px] text-[#666666]" />
              <span className="text-xs font-medium text-black ml-2">
                {videoData?.duration
                  ? formatDuration(videoData.duration)
                  : duration}
              </span>
            </div>
            <span className="text-[11px] font-medium text-[#666666] mt-1">
              Total Duration
            </span>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-1">
              <Globe className="w-[13px] h-[13px] text-[#666666]" />
              <span className="text-xs font-medium text-black ml-2">7+</span>
            </div>
            <span className="text-[11px] font-medium text-[#666666] mt-1">
              Languages
            </span>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-1">
              <Eye className="w-[17px] h-[11px] text-[#666666]" />
              <span className="text-xs font-medium text-black ml-2">
                {viewCount}
              </span>
            </div>
            <span className="text-[11px] font-medium text-[#666666] mt-1">
              Learner Viewed
            </span>
          </div>
        </div>

        {/* Video Player */}
        <div className="rounded-[10px] w-full aspect-video overflow-hidden mb-6">
          {loading ? (
            <div className="w-full h-full bg-gray-100 flex items-center justify-center">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-blue-600" />
                <p className="text-sm text-gray-600">Loading video...</p>
              </div>
            </div>
          ) : error ? (
            <div className="w-full h-full bg-gray-100 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <p className="text-sm">{error}</p>
              </div>
            </div>
          ) : videoData?.playbackId ? (
            // MUX Video Player
            <div className="w-full h-full">
              {React.createElement("mux-video", {
                "playback-id": videoData.playbackId,
                controls: true,
                className: "w-full h-full rounded-[10px]",
                title: videoData.fileName || title,
                style: { width: "100%", height: "100%" },
                ref: muxVideoRef,
              })}
            </div>
          ) : videoData?.url ? (
            // Direct video URL
            <div className="w-full h-full">
              <video
                ref={videoRef}
                src={videoData.url}
                className="w-full h-full rounded-[10px]"
                controls
                title={videoData.fileName || title}
              >
                Your browser does not support the video tag.
              </video>
            </div>
          ) : videoData?.fileUrl ? (
            // File URL from DigitalOcean
            <div className="w-full h-full">
              <video
                ref={videoRef}
                src={videoData.fileUrl}
                className="w-full h-full rounded-[10px]"
                controls
                title={videoData.fileName || title}
              >
                Your browser does not support the video tag.
              </video>
            </div>
          ) : videoData?.content ? (
            // Video content as string (might be a URL)
            <div className="w-full h-full">
              <video
                ref={videoRef}
                src={videoData.content}
                className="w-full h-full rounded-[10px]"
                controls
                title={videoData.fileName || title}
              >
                Your browser does not support the video tag.
              </video>
            </div>
          ) : (
            // Fallback placeholder with debug info
            <div className="w-full h-full bg-gray-100 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <Play className="h-12 w-12 mx-auto mb-2" />
                <p className="text-sm">Video not available</p>
                <p className="text-xs mt-2">
                  Debug: {JSON.stringify(videoData)}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="w-[750px] h-[45px] bg-[#F2F4F5] rounded-[5px] p-[3px] flex items-center gap-[3px] mb-6">
          <button
            onClick={() => setActiveTab("overview")}
            className={`flex h-[37px] px-[30px] items-center justify-center rounded-[5px] transition-colors ${
              activeTab === "overview" ? "bg-white" : "bg-[#F2F4F5]"
            }`}
          >
            <span
              className={`text-[11px] font-medium ${
                activeTab === "overview"
                  ? "text-[#333333] font-bold"
                  : "text-[#666666]"
              }`}
            >
              Overview
            </span>
          </button>
          <button
            onClick={() => setActiveTab("transcript")}
            className={`flex h-[37px] px-[30px] items-center justify-center rounded-[5px] transition-colors ${
              activeTab === "transcript" ? "bg-white" : "bg-[#F2F4F5]"
            }`}
          >
            <span
              className={`text-[11px] font-medium ${
                activeTab === "transcript"
                  ? "text-[#333333] font-bold"
                  : "text-[#666666]"
              }`}
            >
              Video Transcript
            </span>
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === "overview" ? (
          <>
            {/* Video Details */}
            <div className="flex gap-[60px] mb-8">
              <div className="w-[185px] space-y-[10px]">
                <div className="flex justify-between">
                  <span className="text-xs font-medium text-[#666666] leading-[19px]">
                    Skill Level:
                  </span>
                  <span className="text-xs font-medium text-[#666666] leading-[19px]">
                    {videoData?.difficultyLevel || "All Levels"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs font-medium text-[#666666] leading-[19px]">
                    learner Viewed:
                  </span>
                  <span className="text-xs font-medium text-[#666666] leading-[19px]">
                    {viewCount}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs font-medium text-[#666666] leading-[19px]">
                    Languages:
                  </span>
                  <span className="text-xs font-medium text-[#666666] leading-[19px]">
                    {videoData?.language || "EN, JP"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs font-medium text-[#666666] leading-[19px]">
                    Captions:
                  </span>
                  <span className="text-xs font-medium text-[#666666] leading-[19px]">
                    {videoData?.captions ? "Yes" : "No"}
                  </span>
                </div>
              </div>

              <div className="w-[155px] space-y-[10px]">
                <div className="flex justify-between">
                  <span className="text-xs font-medium text-[#666666] leading-[19px]">
                    Lecture:
                  </span>
                  <span className="text-xs font-medium text-[#666666] leading-[19px]">
                    {videoData?.lectureNumber || "1"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs font-medium text-[#666666] leading-[19px]">
                    Duration:
                  </span>
                  <span className="text-xs font-medium text-[#666666] leading-[19px]">
                    {videoData?.duration
                      ? formatDuration(videoData.duration)
                      : duration}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs font-medium text-[#666666] leading-[19px]">
                    Certification:
                  </span>
                  <span className="text-xs font-medium text-[#666666] leading-[19px]">
                    {videoData?.certification ? "Yes" : "No"}
                  </span>
                </div>
              </div>
            </div>

            {/* Video Description */}
            {videoData?.description && (
              <div className="mb-8">
                <h3 className="text-sm font-semibold text-black mb-3">
                  Description
                </h3>
                <p className="text-xs font-medium text-[#666666] leading-[19px] whitespace-pre-line">
                  {videoData.description}
                </p>
              </div>
            )}
          </>
        ) : (
          /* Video Transcript Tab */
          <div className="mb-8">
            {transcriptLoading ? (
              <div className="text-center py-8">
                <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-blue-600" />
                <p className="text-sm text-gray-600">Loading transcript...</p>
              </div>
            ) : enhancedTranscription ? (
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-black">
                    Video Transcript
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>
                      Language: {enhancedTranscription.language.toUpperCase()}
                    </span>
                    <span>•</span>
                    <span>
                      Confidence:{" "}
                      {Math.round(enhancedTranscription.confidence * 100)}%
                    </span>
                  </div>
                </div>

                {/* Note about placeholder data */}
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-xs text-blue-700">
                    <strong>Note:</strong> This is placeholder transcript data.
                    To get real video transcription, you need to:
                  </p>
                  <ul className="text-xs text-blue-600 mt-1 ml-4 list-disc">
                    <li>Enable MUX transcription when uploading video</li>
                    <li>Use OpenAI Whisper API for better accuracy</li>
                    <li>Or integrate Google Speech-to-Text services</li>
                  </ul>
                </div>

                <div className="space-y-4">
                  <p className="text-xs font-medium text-[#666666] leading-[19px] whitespace-pre-line">
                    {enhancedTranscription.text}
                  </p>

                  {/* Detailed Transcript - Complete Conversation */}
                  <div className="mt-6">
                    <h4 className="text-sm font-semibold text-black mb-3">
                      Detailed Transcript
                    </h4>
                    <div className="bg-white rounded-lg border border-gray-200 p-4 max-h-96 overflow-y-auto">
                      <div className="space-y-3">
                        {enhancedTranscription.segments &&
                        enhancedTranscription.segments.length > 0 ? (
                          enhancedTranscription.segments.map(
                            (segment: any, index: number) => (
                              <div key={index} className="mb-2">
                                <span className="text-xs text-gray-500">
                                  [{Math.floor(segment.start / 60)}:
                                  {(segment.start % 60)
                                    .toString()
                                    .padStart(2, "0")}
                                  ]
                                </span>
                                <span className="text-sm text-gray-700 ml-2">
                                  {segment.text}
                                </span>
                              </div>
                            )
                          )
                        ) : (
                          <div className="text-sm text-gray-700 leading-relaxed">
                            {enhancedTranscription.text
                              .split(".")
                              .map((sentence: string, index: number) => (
                                <p key={index} className="mb-2">
                                  {sentence.trim()}
                                  {sentence.trim() && "."}
                                </p>
                              ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : transcript ? (
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-black mb-3">
                  Video Transcript
                </h3>
                <p className="text-xs font-medium text-[#666666] leading-[19px] whitespace-pre-line">
                  {transcript.text}
                </p>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p className="text-sm">
                  No transcript available for this video.
                </p>
                <p className="text-xs mt-1">
                  Transcript will be automatically generated when available.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="bg-white border-t border-gray-100 px-6 py-6">
        <div className="flex justify-between">
          <Button
            variant="outline"
            className="w-[100px] h-[30px] bg-white border border-[#EAECEF] rounded-[5px] text-xs font-medium text-[#6B7987] disabled:opacity-50"
            onClick={onPrevious}
            disabled={!canGoPrevious}
          >
            Back
          </Button>
          <Button
            className="w-[100px] h-[30px] bg-[#0C5FED] rounded-[5px] text-xs font-medium text-white disabled:opacity-50 disabled:bg-gray-400"
            onClick={onNext}
            disabled={!canGoNext}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
