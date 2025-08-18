"use client";

import { Play, Clock, Globe, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";

interface VideoContentProps {
  title: string;
  duration: string;
  viewCount: string;
  onNext?: () => void;
  onPrevious?: () => void;
  canGoNext?: boolean;
  canGoPrevious?: boolean;
}

export function VideoContent({
  title,
  duration,
  viewCount,
  onNext,
  onPrevious,
  canGoNext = false,
  canGoPrevious = false,
}: VideoContentProps) {
  return (
    <div className="flex-1 bg-white flex flex-col">
      {/* Main Video Content */}
      <div className="px-6 pt-6 pb-0">
        {/* Video Title */}
        <h1 className="text-[22px] font-bold text-black leading-normal mb-6">
          {title}
        </h1>

        {/* Video Metadata */}
        <div className="flex items-center gap-8 mb-6">
          <div className="flex flex-col">
            <div className="flex items-center gap-1">
              <Clock className="w-[13px] h-[13px] text-[#666666]" />
              <span className="text-xs font-medium text-black ml-2">{duration}</span>
            </div>
            <span className="text-[11px] font-medium text-[#666666] mt-1">Total Duration</span>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-1">
              <Globe className="w-[13px] h-[13px] text-[#666666]" />
              <span className="text-xs font-medium text-black ml-2">7+</span>
            </div>
            <span className="text-[11px] font-medium text-[#666666] mt-1">Languages</span>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-1">
              <Eye className="w-[17px] h-[11px] text-[#666666]" />
              <span className="text-xs font-medium text-black ml-2">{viewCount}</span>
            </div>
            <span className="text-[11px] font-medium text-[#666666] mt-1">Learner Viewed</span>
          </div>
        </div>

        {/* Video Player */}
        <div className="relative w-[750px] h-[348px] rounded-[10px] overflow-hidden mb-6">
          <Image
            src="https://api.builder.io/api/v1/image/assets/TEMP/0f2afa96c16c0f4e2e7a759df02ef69401476292?width=1500"
            alt="Video thumbnail"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-[58px] h-[58px] bg-white/78 rounded-full flex items-center justify-center cursor-pointer hover:bg-white/90 transition-colors">
              <Play className="w-6 h-6 text-white fill-white ml-1" />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="w-[750px] h-[45px] bg-[#F2F4F5] rounded-[5px] p-[3px] flex items-center gap-[3px] mb-6">
          <div className="flex h-[37px] px-[30px] items-center justify-center bg-white rounded-[5px]">
            <span className="text-[11px] font-bold text-[#333333]">Overview</span>
          </div>
          <div className="flex h-[37px] px-[30px] items-center justify-center bg-[#F2F4F5] rounded-[5px]">
            <span className="text-[11px] font-medium text-[#666666]">Video Transcript</span>
          </div>
        </div>

        {/* Video Details */}
        <div className="flex gap-[60px] mb-8">
          <div className="w-[185px] space-y-[10px]">
            <div className="flex justify-between">
              <span className="text-xs font-medium text-[#666666] leading-[19px]">Skill Level:</span>
              <span className="text-xs font-medium text-[#666666] leading-[19px]">All Levels</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs font-medium text-[#666666] leading-[19px]">learner Viewed:</span>
              <span className="text-xs font-medium text-[#666666] leading-[19px]">{viewCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs font-medium text-[#666666] leading-[19px]">Languages:</span>
              <span className="text-xs font-medium text-[#666666] leading-[19px]">EN, JP</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs font-medium text-[#666666] leading-[19px]">Captions:</span>
              <span className="text-xs font-medium text-[#666666] leading-[19px]">Yes</span>
            </div>
          </div>

          <div className="w-[155px] space-y-[10px]">
            <div className="flex justify-between">
              <span className="text-xs font-medium text-[#666666] leading-[19px]">Lecture:</span>
              <span className="text-xs font-medium text-[#666666] leading-[19px]">26</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs font-medium text-[#666666] leading-[19px]">Duration:</span>
              <span className="text-xs font-medium text-[#666666] leading-[19px]">{duration}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs font-medium text-[#666666] leading-[19px]">Certification:</span>
              <span className="text-xs font-medium text-[#666666] leading-[19px]">Yes</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between px-6 py-6 mt-auto">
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
  );
}
