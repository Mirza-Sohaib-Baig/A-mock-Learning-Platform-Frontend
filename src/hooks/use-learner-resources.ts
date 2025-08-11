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
  favoritesList: (params: { page?: number; limit?: number }) => [...learnerResourceKeys.favorites(), params] as const,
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

export function useLearnerFavorites(params: { page?: number; limit?: number } = {}) {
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
      // Optimistically update the resource
      queryClient.setQueryData(
        learnerResourceKeys.detail(resourceId),
        (oldData: LearnerResource | undefined) => {
          if (!oldData) return oldData;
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
      );
      
      // Invalidate lists to refresh them
      queryClient.invalidateQueries({ queryKey: learnerResourceKeys.lists() });
      queryClient.invalidateQueries({ queryKey: learnerResourceKeys.favorites() });
    },
    onError: (error: any) => {
      console.error("Failed to like resource:", error);
      toast.error(error?.response?.data?.message || "Failed to like resource");
    },
  });
}

export function useDislikeResource() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => learnerResourcesApi.dislikeResource(id),
    onSuccess: (_, resourceId) => {
      // Optimistically update the resource
      queryClient.setQueryData(
        learnerResourceKeys.detail(resourceId),
        (oldData: LearnerResource | undefined) => {
          if (!oldData) return oldData;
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
      );
      
      // Invalidate lists to refresh them
      queryClient.invalidateQueries({ queryKey: learnerResourceKeys.lists() });
      queryClient.invalidateQueries({ queryKey: learnerResourceKeys.favorites() });
    },
    onError: (error: any) => {
      console.error("Failed to dislike resource:", error);
      toast.error(error?.response?.data?.message || "Failed to dislike resource");
    },
  });
}

export function useFavoriteResource() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => learnerResourcesApi.favoriteResource(id),
    onSuccess: (_, resourceId) => {
      // Optimistically update the resource
      queryClient.setQueryData(
        learnerResourceKeys.detail(resourceId),
        (oldData: LearnerResource | undefined) => {
          if (!oldData) return oldData;
          const wasFavorited = oldData.userInteractions.isFavorited;
          return {
            ...oldData,
            userInteractions: {
              ...oldData.userInteractions,
              isFavorited: !wasFavorited,
            },
            statistics: {
              ...oldData.statistics,
              totalFavorites: wasFavorited ? oldData.statistics.totalFavorites - 1 : oldData.statistics.totalFavorites + 1,
            },
          };
        }
      );
      
      // Invalidate lists to refresh them
      queryClient.invalidateQueries({ queryKey: learnerResourceKeys.lists() });
      queryClient.invalidateQueries({ queryKey: learnerResourceKeys.favorites() });
    },
    onError: (error: any) => {
      console.error("Failed to favorite resource:", error);
      toast.error(error?.response?.data?.message || "Failed to favorite resource");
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