import { API_PREFIX, apiSlice, settled } from "@/store/api/apiSlice";
import type { Cart } from "@/lib/types";

const CART = `${API_PREFIX}/cart`;

export interface CartLineInput {
  variantId: string;
  quantity: number;
}

export const cartApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCart: builder.query<Cart, void>({
      query: () => CART,
      providesTags: ["Cart"],
    }),

    addCartItem: builder.mutation<Cart, CartLineInput>({
      query: (body) => ({ url: `${CART}/items`, method: "POST", body }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const cart = await settled(queryFulfilled);
        if (cart) dispatch(cartApi.util.upsertQueryData("getCart", undefined, cart));
      },
    }),

    updateCartItem: builder.mutation<Cart, { id: string; quantity: number }>({
      query: ({ id, quantity }) => ({
        url: `${CART}/items/${id}`,
        method: "PATCH",
        body: { quantity },
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const cart = await settled(queryFulfilled);
        if (cart) dispatch(cartApi.util.upsertQueryData("getCart", undefined, cart));
      },
    }),

    removeCartItem: builder.mutation<void, string>({
      query: (id) => ({ url: `${CART}/items/${id}`, method: "DELETE" }),
      invalidatesTags: ["Cart"],
    }),

    mergeCart: builder.mutation<Cart, CartLineInput[]>({
      query: (items) => ({ url: `${CART}/merge`, method: "POST", body: { items } }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const cart = await settled(queryFulfilled);
        if (cart) dispatch(cartApi.util.upsertQueryData("getCart", undefined, cart));
      },
    }),
  }),
});

export const {
  useGetCartQuery,
  useAddCartItemMutation,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  useMergeCartMutation,
} = cartApi;
