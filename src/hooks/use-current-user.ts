import { httpClient } from '@/config/http-client';
import { useQuery } from '@tanstack/react-query';

interface CurrentUser {
  userId: string;
  email: string;
  roles: string[];
  timestamp: string;
}

interface WhoAmIResponse {
  code: number;
  status: string;
  message: string;
  data: CurrentUser;
}

export function useCurrentUser() {
  return useQuery({
    queryKey: ['currentUser'],
    queryFn: async (): Promise<CurrentUser> => {
      const response = await httpClient.get<WhoAmIResponse>('/auth/whoami');
      return response.data.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false, // Don't retry on auth errors
  });
}
