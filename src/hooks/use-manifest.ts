import { useQuery } from "@tanstack/react-query";
import { getCourseById } from "@/services/courses-api";

export function useManifest(courseId: string) {
  return useQuery({
    queryKey: ["course", courseId],
    queryFn: () => getCourseById(courseId),
    enabled: !!courseId,
    select: (data) => data.data.manifest || null
  });
} 