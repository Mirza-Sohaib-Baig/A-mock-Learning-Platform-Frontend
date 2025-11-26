import {
  learnerResourcesApi,
  type LearnerResource,
  type LearnerResourcesQueryParams
} from "@/services/learner-resources-api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// Query Keys
export const learnerResourceKeys = {
  all: ['learner-resources'] as const,
  lists: () => [...learnerResourceKeys.all, 'list'] as const,
  list: (params: LearnerResourcesQueryParams) => [...learnerResourceKeys.lists(), params] as const,
  details: () => [...learnerResourceKeys.all, 'detail'] as const,
  detail: (id: string) => [...learnerResourceKeys.details(), id] as const,
  formats: () => [...learnerResourceKeys.all, 'formats'] as const,
  categories: () => [...learnerResourceKeys.all, 'categories'] as const,
  favorites: () => [...learnerResourceKeys.all, 'favorites'] as const,
  favoritesList: (params: { page?: number; limit?: number; format?: string; accessLevel?: string }) => [...learnerResourceKeys.favorites(), params] as const,
  courseResources: (courseId: string) => [...learnerResourceKeys.all, 'course', courseId] as const,
  courseResourcesList: (courseId: string, params: LearnerResourcesQueryParams) => [...learnerResourceKeys.courseResources(courseId), params] as const,
};

// Resources Hooks
export function useLearnerResources(params: LearnerResourcesQueryParams = {}) {
  return useQuery({
    queryKey: learnerResourceKeys.list(params),
    queryFn: () => learnerResourcesApi.getResources(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false, // Don't retry on 404
    refetchOnWindowFocus: false,
  });
}

export function useLearnerResource(id: string) {
  return useQuery({
    queryKey: learnerResourceKeys.detail(id),
    queryFn: () => learnerResourcesApi.getResource(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false, // Don't retry on 404
    refetchOnWindowFocus: false,
  });
}

export function useLearnerResourceFormats() {
  return useQuery({
    queryKey: learnerResourceKeys.formats(),
    queryFn: () => learnerResourcesApi.getFormats(),
    staleTime: 10 * 60 * 1000, // 10 minutes (formats don't change often)
    retry: false, // Don't retry on 404
    refetchOnWindowFocus: false,
  });
}

export function useLearnerResourceCategories() {
  return useQuery({
    queryKey: learnerResourceKeys.categories(),
    queryFn: () => learnerResourcesApi.getCategories(),
    staleTime: 10 * 60 * 1000, // 10 minutes
    retry: false, // Don't retry on 404
    refetchOnWindowFocus: false,
  });
}

export function useLearnerFavorites(params: { page?: number; limit?: number; format?: string; accessLevel?: string } = {}) {
  return useQuery({
    queryKey: learnerResourceKeys.favoritesList(params),
    queryFn: () => learnerResourcesApi.getFavorites(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false, // Don't retry on 404
    refetchOnWindowFocus: false,
  });
}

export function useCourseResources(courseId: string, params: LearnerResourcesQueryParams = {}) {
  return useQuery({
    queryKey: learnerResourceKeys.courseResourcesList(courseId, params),
    queryFn: () => learnerResourcesApi.getCourseResources(courseId, params),
    enabled: !!courseId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false, // Don't retry on 404
    refetchOnWindowFocus: false,
  });
}

// Mutations
export function useLikeResource() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => learnerResourcesApi.likeResource(id),
    onSuccess: (_, resourceId) => {
      // Helper function to update resource in any query data
      const updateResourceInQueryData = (oldData: any) => {
          if (!oldData) return oldData;
        
        // Handle single resource
        if (oldData.resourceId) {
          const wasLiked = oldData.userInteractions.isLiked;
          return {
            ...oldData,
            userInteractions: {
              ...oldData.userInteractions,
              isLiked: !wasLiked,
              isDisliked: false, // Remove dislike if it was set
            },
            statistics: {
              ...oldData.statistics,
              totalLikes: wasLiked ? oldData.statistics.totalLikes - 1 : oldData.statistics.totalLikes + 1,
              totalDislikes: oldData.userInteractions.isDisliked ? oldData.statistics.totalDislikes - 1 : oldData.statistics.totalDislikes,
            },
          };
        }
        
        // Handle list response
        if (oldData.items && Array.isArray(oldData.items)) {
          return {
            ...oldData,
            items: oldData.items.map((item: LearnerResource) => 
              item.resourceId === resourceId 
                ? {
                    ...item,
                    userInteractions: {
                      ...item.userInteractions,
                      isLiked: !item.userInteractions.isLiked,
                      isDisliked: false, // Remove dislike if it was set
                    },
                    statistics: {
                      ...item.statistics,
                      totalLikes: item.userInteractions.isLiked 
                        ? item.statistics.totalLikes - 1 
                        : item.statistics.totalLikes + 1,
                      totalDislikes: item.userInteractions.isDisliked 
                        ? item.statistics.totalDislikes - 1 
                        : item.statistics.totalDislikes,
                    },
                  }
                : item
            ),
          };
        }
        
        return oldData;
      };

      // Update all queries that might contain this resource
      queryClient.setQueriesData(
        { queryKey: learnerResourceKeys.all },
        updateResourceInQueryData
      );
      
      // Don't invalidate immediately - let the optimistic update persist
      // The server response will eventually sync the data
    },
    onError: (error: any) => {
      console.error("Failed to like resource:", error);
      toast.error(error?.response?.data?.message || "Failed to like resource");
      
      // Only invalidate on error to revert the optimistic update
      queryClient.invalidateQueries({ queryKey: learnerResourceKeys.lists() });
      queryClient.invalidateQueries({ queryKey: learnerResourceKeys.favorites() });
    },
  });
}

export function useDislikeResource() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => learnerResourcesApi.dislikeResource(id),
    onSuccess: (_, resourceId) => {
      // Helper function to update resource in any query data
      const updateResourceInQueryData = (oldData: any) => {
          if (!oldData) return oldData;
        
        // Handle single resource
        if (oldData.resourceId) {
          const wasDisliked = oldData.userInteractions.isDisliked;
          return {
            ...oldData,
            userInteractions: {
              ...oldData.userInteractions,
              isDisliked: !wasDisliked,
              isLiked: false, // Remove like if it was set
            },
            statistics: {
              ...oldData.statistics,
              totalDislikes: wasDisliked ? oldData.statistics.totalDislikes - 1 : oldData.statistics.totalDislikes + 1,
              totalLikes: oldData.userInteractions.isLiked ? oldData.statistics.totalLikes - 1 : oldData.statistics.totalLikes,
            },
          };
        }
        
        // Handle list response
        if (oldData.items && Array.isArray(oldData.items)) {
          return {
            ...oldData,
            items: oldData.items.map((item: LearnerResource) => 
              item.resourceId === resourceId 
                ? {
                    ...item,
                    userInteractions: {
                      ...item.userInteractions,
                      isDisliked: !item.userInteractions.isDisliked,
                      isLiked: false, // Remove like if it was set
                    },
                    statistics: {
                      ...item.statistics,
                      totalDislikes: item.userInteractions.isDisliked 
                        ? item.statistics.totalDislikes - 1 
                        : item.statistics.totalDislikes + 1,
                      totalLikes: item.userInteractions.isLiked 
                        ? item.statistics.totalLikes - 1 
                        : item.statistics.totalLikes,
                    },
                  }
                : item
            ),
          };
        }
        
        return oldData;
      };

      // Update all queries that might contain this resource
      queryClient.setQueriesData(
        { queryKey: learnerResourceKeys.all },
        updateResourceInQueryData
      );
      
      // Don't invalidate immediately - let the optimistic update persist
      // The server response will eventually sync the data
    },
    onError: (error: any) => {
      console.error("Failed to dislike resource:", error);
      toast.error(error?.response?.data?.message || "Failed to dislike resource");
      
      // Only invalidate on error to revert the optimistic update
      queryClient.invalidateQueries({ queryKey: learnerResourceKeys.lists() });
      queryClient.invalidateQueries({ queryKey: learnerResourceKeys.favorites() });
    },
  });
}

export function useFavoriteResource() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => {
      console.log('Favoriting resource:', id);
      return learnerResourcesApi.favoriteResource(id);
    },
    onSuccess: (response, resourceId) => {
      console.log('Favorite success response:', response);
      console.log('Resource ID:', resourceId);
      
      // Simple optimistic update - toggle the current state
      queryClient.setQueriesData(
        { queryKey: learnerResourceKeys.all },
        (oldData: any) => {
          if (!oldData) return oldData;
          
          // Handle single resource
          if (oldData.resourceId === resourceId) {
            // Use the actual favorited state (considering totalFavorites as fallback)
            const wasActuallyFavorited = oldData.userInteractions.isFavorited || oldData.statistics.totalFavorites > 0;
            console.log('Updating single resource - wasActuallyFavorited:', wasActuallyFavorited);
            return {
              ...oldData,
              userInteractions: {
                ...oldData.userInteractions,
                isFavorited: !wasActuallyFavorited,
              },
              statistics: {
                ...oldData.statistics,
                totalFavorites: wasActuallyFavorited ? oldData.statistics.totalFavorites - 1 : oldData.statistics.totalFavorites + 1,
              },
            };
          }
          
          // Handle list response
          if (oldData.items && Array.isArray(oldData.items)) {
            console.log('Updating list response for resource:', resourceId);
            return {
              ...oldData,
              items: oldData.items.map((item: LearnerResource) => {
                if (item.resourceId === resourceId) {
                  // Use the actual favorited state (considering totalFavorites as fallback)
                  const wasActuallyFavorited = item.userInteractions.isFavorited || item.statistics.totalFavorites > 0;
                  console.log('Found resource in list - wasActuallyFavorited:', wasActuallyFavorited);
                  return {
                    ...item,
                    userInteractions: {
                      ...item.userInteractions,
                      isFavorited: !wasActuallyFavorited,
                    },
                    statistics: {
                      ...item.statistics,
                      totalFavorites: wasActuallyFavorited 
                        ? item.statistics.totalFavorites - 1 
                        : item.statistics.totalFavorites + 1,
                    },
                  };
                }
                return item;
              }),
            };
          }
          
          return oldData;
        }
      );
      
      // Invalidate favorites queries to refresh the favorites tab immediately
      queryClient.invalidateQueries({ queryKey: learnerResourceKeys.favorites() });
      queryClient.invalidateQueries({ queryKey: learnerResourceKeys.lists() });
    },
    onError: (error: any) => {
      console.error("Failed to favorite resource:", error);
      toast.error(error?.response?.data?.message || "Failed to favorite resource");
      
      // Only invalidate on error to revert the optimistic update
      queryClient.invalidateQueries({ queryKey: learnerResourceKeys.lists() });
      queryClient.invalidateQueries({ queryKey: learnerResourceKeys.favorites() });
    },
  });
}

export function useIncrementDownload() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => learnerResourcesApi.incrementDownload(id),
    onSuccess: (_, resourceId) => {
      // Optimistically update the download count
      queryClient.setQueryData(
        learnerResourceKeys.detail(resourceId),
        (oldData: LearnerResource | undefined) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            downloadCount: oldData.downloadCount + 1,
          };
        }
      );
    },
    onError: (error: any) => {
      console.error("Failed to increment download count:", error);
      // Don't show error toast for download tracking failures
    },
  });
}

export function useDownloadPackage() {
  return useMutation({
    mutationFn: (id: string) => learnerResourcesApi.downloadPackage(id),
    onSuccess: (blob, resourceId) => {
      // Create download link and trigger download
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `resource-${resourceId}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success("Resource package downloaded successfully!");
    },
    onError: (error: any) => {
      console.error("Failed to download resource package:", error);
      toast.error(error?.response?.data?.message || "Failed to download resource package");
    },
  });
} 