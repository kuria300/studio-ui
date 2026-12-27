import { API_PREFIX, apiSlice } from "@/store/api/apiSlice";
import { toSearchParams } from "@/lib/query";
import type { Order, Page } from "@/lib/types";

const ORDERS = `${API_PREFIX}/orders`;

export const ordersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    myOrders: builder.query<Page<Order>, { page?: number; limit?: number }>({
      query: (params) => `${ORDERS}${toSearchParams(params)}`,
      providesTags: ["Orders"],
    }),
    order: builder.query<Order, string>({
      query: (number) => `${ORDERS}/${encodeURIComponent(number)}`,
      providesTags: (_result, _error, number) => [{ type: "Orders", id: number }],
    }),
  }),
});

export const { useMyOrdersQuery, useOrderQuery } = ordersApi;
