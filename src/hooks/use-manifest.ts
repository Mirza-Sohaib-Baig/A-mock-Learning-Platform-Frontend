import { getCourseById } from "@/services/courses-api";
import { useQuery } from "@tanstack/react-query";

export function useManifest(courseId: string) {
  return useQuery({
    queryKey: ["course", courseId],
    queryFn: () => getCourseById(courseId),
    enabled: !!courseId,
    select: (data) => {
      const manifest = data.data.manifest || null;
      const courseTitle = data.data.title || null;
      
      // If manifest exists, add the course title as a fallback
      if (manifest) {
        return {
          ...manifest,
          // Use manifest title if it exists and is not "Untitled Course", otherwise use course title
          title: (manifest.title && manifest.title !== "Untitled Course") ? manifest.title : (courseTitle || manifest.title || "Course Content")
        };
      }
      
      return manifest;
    }
  });
} 