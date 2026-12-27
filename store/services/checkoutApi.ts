import { API_PREFIX, apiSlice } from "@/store/api/apiSlice";
import type { CheckoutOptions, CheckoutResult, DeliveryOptionId, PaymentMethod } from "@/lib/types";

export interface CheckoutInput {
  paymentMethod: PaymentMethod;
  deliveryOption: DeliveryOptionId;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  town: string;
  county: string;
  notes?: string;
}

export const checkoutApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    checkoutOptions: builder.query<CheckoutOptions, void>({
      query: () => `${API_PREFIX}/checkout/options`,
      keepUnusedDataFor: 600,
    }),
    startCheckout: builder.mutation<CheckoutResult, CheckoutInput>({
      query: (body) => ({ url: `${API_PREFIX}/checkout`, method: "POST", body }),
      invalidatesTags: ["Orders", "Products"],
    }),
  }),
});

export const { useCheckoutOptionsQuery, useStartCheckoutMutation } = checkoutApi;
