import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { getApiErrorCode } from "@/store/api/getApiErrorMessage";

export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
export const API_PREFIX = "/api/v1";

const rawBaseQuery = fetchBaseQuery({ baseUrl: API_BASE_URL, credentials: "include" });

const AUTH_ROUTES = /\/auth\/(login|register|refresh|logout)$/;
const REFRESHABLE = new Set(["TOKEN_EXPIRED", "UNAUTHENTICATED"]);

let refreshing: Promise<boolean> | null = null;
let refreshGaveUp = false;

export function allowTokenRefresh() {
  refreshGaveUp = false;
}

const urlOf = (args: string | FetchArgs) => (typeof args === "string" ? args : args.url);

const baseQueryWithRefresh: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  if (refreshing) await refreshing;
  const result = await rawBaseQuery(args, api, extraOptions);

  const code = result.error?.status === 401 ? getApiErrorCode(result.error) : null;
  if (!code || !REFRESHABLE.has(code) || refreshGaveUp || AUTH_ROUTES.test(urlOf(args))) {
    return result;
  }

  if (!refreshing) {
    refreshing = Promise.resolve(
      rawBaseQuery({ url: `${API_PREFIX}/auth/refresh`, method: "POST" }, api, extraOptions),
    )
      .then((refresh) => {
        if (refresh.error) refreshGaveUp = true;
        return !refresh.error;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  const refreshed = await refreshing;
  return refreshed ? rawBaseQuery(args, api, extraOptions) : result;
};

export async function settled<T>(queryFulfilled: Promise<{ data: T }>): Promise<T | null> {
  try {
    return (await queryFulfilled).data;
  } catch (error) {
    if (process.env.NODE_ENV !== "production") console.debug("Request failed", error);
    return null;
  }
}

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithRefresh,
  tagTypes: [
    "Me",
    "Categories",
    "Products",
    "Cart",
    "Wishlist",
    "AdminCategories",
    "AdminProducts",
    "AdminProduct",
    "Orders",
    "AdminOrders",
  ],
  endpoints: () => ({}),
});
