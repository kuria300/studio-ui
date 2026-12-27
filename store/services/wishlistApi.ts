import { API_PREFIX, apiSlice } from "@/store/api/apiSlice";
import type { ProductListItem } from "@/lib/types";

const WISHLIST = `${API_PREFIX}/wishlist`;

export const wishlistApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getWishlist: builder.query<ProductListItem[], void>({
      query: () => WISHLIST,
      providesTags: ["Wishlist"],
    }),

    addToWishlist: builder.mutation<ProductListItem, string>({
      query: (productId) => ({ url: `${WISHLIST}/${productId}`, method: "POST" }),
      invalidatesTags: ["Wishlist"],
    }),

    removeFromWishlist: builder.mutation<void, string>({
      query: (productId) => ({ url: `${WISHLIST}/${productId}`, method: "DELETE" }),
      invalidatesTags: ["Wishlist"],
    }),
  }),
});

export const { useGetWishlistQuery, useAddToWishlistMutation, useRemoveFromWishlistMutation } =
  wishlistApi;
