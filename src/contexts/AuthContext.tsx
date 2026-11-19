import { apiSafe } from "@/lib/api/axios";
import {
  AUTH_ME,
  LOGIN,
  LOGOUT,
  REGISTER,
  type AuthUserResponse,
  type SignOutResponse,
  type User,
} from "@/lib/types";
import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AuthContext } from "./auth-context";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();

  const { data: user, isLoading: loading } = useQuery({
    queryKey: ["auth_user"],
    queryFn: async (): Promise<User | null> => {
      const response = await apiSafe.get<AuthUserResponse>(AUTH_ME);
      const data = response.data?.data;
      if (!data) return null;
      return {
        id: data.id,
        username: data.username,
        fullname: data.fullname ?? null,
      };
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const signIn = React.useCallback(
    async (
      username: string,
      password: string,
    ): Promise<{ error: string | null }> => {
      const response = await apiSafe.post<AuthUserResponse>(LOGIN, {
        email: username,
        password,
      });

      if (response.error) {
        return {
          error: /401|unauthorized/i.test(response.error)
            ? "Email atau password salah."
            : response.error,
        };
      }

      const data = response.data?.data;
      if (!data) {
        return { error: "Tidak ada data yang diterima dari server." };
      }

      queryClient.setQueryData<User>(["auth_user"], {
        id: data.id,
        username: data.username,
        fullname: data.fullname ?? null,
        created_at: data.created_at ?? null,
      });
      return { error: null };
    },
    [queryClient],
  );

  const signUp = React.useCallback(
    async (
      username: string,
      password: string,
      fullname: string,
    ): Promise<{ error: string | null }> => {
      const response = await apiSafe.post<AuthUserResponse>(REGISTER, {
        email: username,
        password,
        fullname,
      });

      if (response.error) {
        return {
          error: /already|exist|conflict/i.test(response.error)
            ? "Email sudah terdaftar."
            : response.error,
        };
      }
      return { error: null };
    },
    [],
  );

  const signOut = React.useCallback(async (): Promise<{
    error: string | null;
  }> => {
    const response = await apiSafe.delete<SignOutResponse>(LOGOUT);

    if (response.error) {
      return { error: response.error };
    }

    if (!response.data?.data) {
      return { error: "Logout gagal" };
    }

    queryClient.setQueryData(["auth_user"], null);
    queryClient.clear();
    return { error: null };
  }, [queryClient]);

  const value = React.useMemo(
    () => ({ user: user ?? null, loading, signIn, signUp, signOut }),
    [user, loading, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
