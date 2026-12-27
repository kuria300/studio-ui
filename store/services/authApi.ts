import { allowTokenRefresh, API_PREFIX, apiSlice, settled } from "@/store/api/apiSlice";
import type { User } from "@/lib/types";

const AUTH = `${API_PREFIX}/auth`;

interface UserEnvelope {
  user: User;
}

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

const unwrapUser = (response: UserEnvelope) => response.user;

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    me: builder.query<User | null, void>({
      async queryFn(_arg, _api, _extraOptions, baseQuery) {
        const result = await baseQuery(`${AUTH}/me`);
        if (result.error?.status === 401) return { data: null };
        if (result.error) return { error: result.error };
        return { data: (result.data as UserEnvelope).user };
      },
      providesTags: ["Me"],
    }),

    register: builder.mutation<User, RegisterInput>({
      query: (body) => ({ url: `${AUTH}/register`, method: "POST", body }),
      transformResponse: unwrapUser,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const user = await settled(queryFulfilled);
        if (!user) return;
        allowTokenRefresh();
        dispatch(authApi.util.upsertQueryData("me", undefined, user));
        dispatch(apiSlice.util.invalidateTags(["Cart", "Wishlist"]));
      },
    }),

    login: builder.mutation<User, LoginInput>({
      query: (body) => ({ url: `${AUTH}/login`, method: "POST", body }),
      transformResponse: unwrapUser,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const user = await settled(queryFulfilled);
        if (!user) return;
        allowTokenRefresh();
        dispatch(authApi.util.upsertQueryData("me", undefined, user));
        dispatch(apiSlice.util.invalidateTags(["Cart", "Wishlist"]));
      },
    }),

    logout: builder.mutation<void, void>({
      query: () => ({ url: `${AUTH}/logout`, method: "POST" }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const loggedOut = await queryFulfilled.then(
          () => true,
          () => false,
        );
        if (!loggedOut) return;
        dispatch(authApi.util.upsertQueryData("me", undefined, null));
        dispatch(apiSlice.util.invalidateTags(["Cart", "Wishlist"]));
      },
    }),
  }),
});

export const { useMeQuery, useRegisterMutation, useLoginMutation, useLogoutMutation } = authApi;

export function useCurrentUser() {
  const { data, isLoading, isUninitialized } = useMeQuery();
  const user = data ?? null;
  return {
    user,
    isLoading: isLoading || isUninitialized,
    isAdmin: user?.role === "ADMIN",
  };
}
