import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { 
  resourcesApi, 
  categoriesApi,
  type Resource, 
  type Category, 
  type ResourceFormat,
  type CreateResourceRequest, 
  type UpdateResourceRequest,
  type ResourcesQueryParams,
  type CategoriesQueryParams
} from "@/services/resources-api";

// Query Keys
export const resourceKeys = {
  all: ['resources'] as const,
  lists: () => [...resourceKeys.all, 'list'] as const,
  list: (params: ResourcesQueryParams) => [...resourceKeys.lists(), params] as const,
  details: () => [...resourceKeys.all, 'detail'] as const,
  detail: (id: string) => [...resourceKeys.details(), id] as const,
  formats: () => [...resourceKeys.all, 'formats'] as const,
  categories: () => [...resourceKeys.all, 'categories'] as const,
};

export const categoryKeys = {
  all: ['categories'] as const,
  lists: () => [...categoryKeys.all, 'list'] as const,
  list: (params: CategoriesQueryParams) => [...categoryKeys.lists(), params] as const,
  resourceCategories: () => [...categoryKeys.all, 'resource'] as const,
};

// Resources Hooks
export function useResources(params: ResourcesQueryParams = {}) {
  return useQuery({
    queryKey: resourceKeys.list(params),
    queryFn: () => resourcesApi.getResources(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useResource(id: string) {
  return useQuery({
    queryKey: resourceKeys.detail(id),
    queryFn: () => resourcesApi.getResource(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useResourceFormats() {
  return useQuery({
    queryKey: resourceKeys.formats(),
    queryFn: () => resourcesApi.getFormats(),
    staleTime: 10 * 60 * 1000, // 10 minutes (formats don't change often)
  });
}

// Categories Hooks
export function useCategories(params: CategoriesQueryParams = {}) {
  return useQuery({
    queryKey: categoryKeys.list(params),
    queryFn: () => categoriesApi.getCategories(params),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useResourceCategories() {
  return useQuery({
    queryKey: categoryKeys.resourceCategories(),
    queryFn: () => categoriesApi.getResourceCategories(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

// Mutations
export function useCreateResource() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateResourceRequest) => resourcesApi.createResource(data),
    onSuccess: () => {
      toast.success("Resource created successfully!");
      queryClient.invalidateQueries({ queryKey: resourceKeys.lists() });
    },
    onError: (error: any) => {
      console.error("Failed to create resource:", error);
      toast.error(error?.response?.data?.message || "Failed to create resource");
    },
  });
}

export function useUpdateResource() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateResourceRequest }) => 
      resourcesApi.updateResource(id, data),
    onSuccess: (updatedResource, variables) => {
      const resourceId = variables.id; // Use the ID from the mutation variables
      toast.success("Resource updated successfully!");
      
      // Invalidate the resource lists to refresh any list views
      queryClient.invalidateQueries({ queryKey: resourceKeys.lists() });
      
      // Invalidate the specific resource detail to force a fresh fetch
      queryClient.invalidateQueries({ queryKey: resourceKeys.detail(resourceId) });
      
      // Also update the cache with the new data if available
      if (updatedResource && updatedResource.resourceId) {
        queryClient.setQueryData(resourceKeys.detail(updatedResource.resourceId), updatedResource);
      }
    },
    onError: (error: any) => {
      console.error("Failed to update resource:", error);
      toast.error(error?.response?.data?.message || "Failed to update resource");
    },
  });
}

export function useDeleteResource() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => resourcesApi.deleteResource(id),
    onSuccess: () => {
      toast.success("Resource deleted successfully!");
      queryClient.invalidateQueries({ queryKey: resourceKeys.lists() });
    },
    onError: (error: any) => {
      console.error("Failed to delete resource:", error);
      toast.error(error?.response?.data?.message || "Failed to delete resource");
    },
  });
}

export function useIncrementDownload() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => resourcesApi.incrementDownload(id),
    onSuccess: (_, resourceId) => {
      // Optimistically update the download count
      queryClient.setQueryData(
        resourceKeys.detail(resourceId),
        (oldData: Resource | undefined) => {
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
    mutationFn: (id: string) => resourcesApi.downloadPackage(id),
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

export function useDeleteAttachment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ resourceId, attachmentId }: { resourceId: string; attachmentId: string }) => 
      resourcesApi.deleteAttachment(resourceId, attachmentId),
    onSuccess: (_, { resourceId }) => {
      toast.success("Attachment deleted successfully!");
      queryClient.invalidateQueries({ queryKey: resourceKeys.detail(resourceId) });
    },
    onError: (error: any) => {
      console.error("Failed to delete attachment:", error);
      toast.error(error?.response?.data?.message || "Failed to delete attachment");
    },
  });
} 