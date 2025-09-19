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

  // Debug logging to understand the data mismatch
  console.log('Resource data for', resource.resourceId, ':', {
    isFavorited: resource.userInteractions.isFavorited,
    totalFavorites: resource.statistics.totalFavorites,
    isActuallyFavorited,
    userInteractions: resource.userInteractions
  });

  const handleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    console.log('🔥 HEART CLICKED! 🔥 Resource:', resource.resourceId);
    console.log('Current isFavorited state:', resource.userInteractions.isFavorited);
    console.log('Mutation pending state:', favoriteResource.isPending);
    
    try {
      console.log('About to call mutateAsync...');
      await favoriteResource.mutateAsync(resource.resourceId);
      console.log('✅ Favorite mutation completed successfully');
    } catch (error) {
      console.error('❌ Favorite mutation failed:', error);
      // Error is handled in the mutation
    }
  };

  const handleView = () => {
    router.push(`/resources/${resource.resourceId}`);
  };

     // Get the main image attachment
   const mainImage = resource.attachments?.find(att => att.field === 'image' && att.type === 'image');
   const imageUrl = mainImage?.directUrl || mainImage?.staticUrl || null;

  // Check if resource is premium/featured (you can add logic here)
  const isPremium = false; // This can be determined by resource properties

  return (
    <Card 
      className={`hover:shadow-md transition-shadow cursor-pointer overflow-hidden ${className}`}
      onClick={handleView}
    >
             {/* Image Section */}
       <div className="relative h-32 bg-gray-100">
         {imageUrl ? (
           <img 
             src={imageUrl} 
             alt={resource.title}
             className="w-full h-full object-cover"
             onError={(e) => {
               // Fallback to placeholder if image fails to load
               e.currentTarget.style.display = 'none';
               e.currentTarget.nextElementSibling?.classList.remove('hidden');
             }}
           />
         ) : null}
         <div className={`w-full h-full flex items-center justify-center bg-gray-100 ${imageUrl ? 'hidden' : ''}`}>
           <div className="text-gray-400 text-sm">No Image</div>
         </div>
        
                 {/* Heart Icon - Bottom Right */}
         <Button
           variant="ghost"
           size="sm"
           className={`absolute bottom-2 right-2 h-8 w-8 p-0 rounded-full bg-gray-800/80 hover:bg-gray-800 ${
             isActuallyFavorited 
               ? 'text-red-500' 
               : 'text-white'
           }`}
           onClick={handleFavorite}
           disabled={favoriteResource.isPending}
         >
           <Heart className={`h-4 w-4 ${isActuallyFavorited ? 'fill-current' : ''}`} />
         </Button>

        {/* Premium/Featured Icon - Top Right (if applicable) */}
        {isPremium && (
          <div className="absolute top-2 left-2 h-6 w-6 bg-gray-800/80 rounded flex items-center justify-center">
            <Crown className="h-3 w-3 text-yellow-400" />
          </div>
        )}
      </div>

             {/* Content Section */}
       <CardContent className="p-3">
         {/* Resource Type */}
         <div className="text-xs text-gray-500 mb-1">
           External Reading
         </div>

         {/* Title */}
         <h3 className="font-semibold text-sm text-gray-900 mb-2 line-clamp-2">
           {resource.title}
         </h3>

         {/* Badges */}
         <div className="flex flex-wrap gap-1">
           <Badge variant="secondary" className="text-xs bg-purple-100 text-purple-800 hover:bg-purple-200">
             {resource.format}
           </Badge>
           <Badge variant="secondary" className="text-xs bg-purple-100 text-purple-800 hover:bg-purple-200">
             {resource.category.name}
           </Badge>
         </div>
       </CardContent>
    </Card>
  );
} 