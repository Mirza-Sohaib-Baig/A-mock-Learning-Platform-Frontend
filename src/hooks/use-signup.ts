import { httpClient } from "@/config/http-client";
import { AuthUser } from "@/types/auth";
import { useMutation } from "@tanstack/react-query";

interface CreateStudent {
  username: string;
  email: string;
  password: string;
  fullName: string;
  firstName: string;
  lastName: string;
}

export function useSignup() {
  return useMutation({
    mutationKey: ["student-signup"],
    mutationFn: async (data: CreateStudent) => {
      const res = await httpClient.post<{ data: AuthUser }>("/auth/student-signup", data);
      return res.data;
    },
  })
}