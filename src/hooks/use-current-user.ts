import { ProfileAPI } from '@/services/profile-api';
import { UserProfile } from '@/types/profile';
import { useQuery } from '@tanstack/react-query';

export function useCurrentUser() {
  return useQuery({
    queryKey: ['currentUser'],
    queryFn: async (): Promise<{ userId: string; email: string }> => {
      const response = await ProfileAPI.getProfile();
      const profile: UserProfile = response.data;
      return {
        userId: profile.user.userId,
        email: profile.user.email
      };
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false, // Don't retry on auth errors
  });
}
