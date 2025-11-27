"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useFavoriteResource } from "@/hooks/use-learner-resources";
import { LearnerResource } from "@/services/learner-resources-api";
import { Crown, Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";

interface LearnerResourceCardProps {
  resource: LearnerResource;
  className?: string;
}

export function LearnerResourceCard({ 
  resource, 
  className = "" 
}: LearnerResourceCardProps) {
  const router = useRouter();
  const favoriteResource = useFavoriteResource();

  // Workaround for backend data inconsistency
  // If totalFavorites > 0, consider it favorited regardless of isFavorited flag
  const isActuallyFavorited = resource.userInteractions.isFavorited || resource.statistics.totalFavorites > 0;

  const handleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    try {
      await favoriteResource.mutateAsync(resource.resourceId);
    } catch (error) {
      console.error('❌ Favorite mutation failed:', error);
    }
  };

  const handleView = () => {
    router.push(`/resources/${resource.resourceId}`);
  };

  // Temporarily disable all image loading to prevent 404 errors
  // TODO: Fix attachment URLs or implement proper resource image handling
  const imageUrl = null;

  // Check if resource is premium/featured
  const isPremium = (resource as any)?.accessLevel === 'premium' || (resource as any)?.accessLevel === 'business';

  return (
    <div
      onClick={handleView}
      className={`relative w-full h-full bg-white border border-gray-200 shadow-sm hover:shadow-md transition flex flex-col rounded-xl p-2 cursor-pointer ${className} max-w-[370px]`}
    >
      {/* Resource Image and overlays */}
      <div className="relative">
        <div className="w-full aspect-[16/9] bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center rounded-md mb-1 overflow-hidden">
          {imageUrl ? (
            <img 
              src={imageUrl} 
              alt={resource.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.nextElementSibling?.classList.remove('hidden');
              }}
            />
          ) : null}
          <div className={`text-4xl ${imageUrl ? 'hidden' : ''}`}>📄</div>
        </div>
        
        {/* Crown Icon - Top Right like course cards */}
        {isPremium && (
          <div className="absolute top-2 right-2 group">
            <div
              className="rounded-xl bg-[#333333] w-8 h-8 flex items-center justify-center"
              style={{ boxShadow: "none" }}
            >
              <Crown className="text-[#FEA348] text-xl" />
            </div>
          </div>
        )}

        {/* Heart Icon - Overlapping like course cards */}
        <button
          className={`absolute z-10 shadow-lg bg-white rounded-full p-2 border border-gray-200 transition-colors bottom-[-6px] right-[-5px] flex items-center justify-center ${
            isActuallyFavorited 
              ? 'text-red-500' 
              : 'text-black hover:text-red-400'
          }`}
          style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.10)" }}
          onClick={handleFavorite}
          disabled={favoriteResource.isPending}
        >
          <Heart className={`h-5 w-5 ${isActuallyFavorited ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Resource Type Label */}
      <div className="text-[11px] text-gray-500 mb-1 mt-1">
        External Reading
      </div>

      {/* Title */}
      <div className="font-bold text-sm text-gray-900 mb-2 line-clamp-2 leading-tight">
        {resource.title}
      </div>

      {/* Blue badges - Resource type and category */}
      <div className="flex flex-wrap gap-1 mt-auto">
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {resource.format}
        </span>
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {resource.category.name}
        </span>
      </div>
    </div>
  );
} 