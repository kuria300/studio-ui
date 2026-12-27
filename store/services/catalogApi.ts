import { API_PREFIX, apiSlice } from "@/store/api/apiSlice";
import type {
  Category,
  Page,
  ProductDetail,
  ProductListItem,
  ProductQuery,
  SizeGuide,
} from "@/lib/types";
import { toSearchParams } from "@/lib/query";

const MAX_LIMIT = 60;

export const catalogApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query<Category[], void>({
      query: () => `${API_PREFIX}/categories`,
      providesTags: ["Categories"],
    }),

    getProducts: builder.query<Page<ProductListItem>, ProductQuery>({
      query: (params) => `${API_PREFIX}/products${toSearchParams(params)}`,
      providesTags: ["Products"],
    }),

    getAllProducts: builder.query<ProductListItem[], void>({
      async queryFn(_arg, _api, _extraOptions, baseQuery) {
        const all: ProductListItem[] = [];
        for (let page = 1; ; page++) {
          const result = await baseQuery(
            `${API_PREFIX}/products${toSearchParams({ page, limit: MAX_LIMIT })}`,
          );
          if (result.error) return { error: result.error };
          const data = result.data as Page<ProductListItem>;
          all.push(...data.items);
          if (data.items.length === 0 || page * data.limit >= data.total) return { data: all };
        }
      },
      providesTags: ["Products"],
    }),

    getProduct: builder.query<ProductDetail, string>({
      query: (slug) => `${API_PREFIX}/products/${encodeURIComponent(slug)}`,
      providesTags: (_result, _error, slug) => [{ type: "Products", id: slug }, "Products"],
    }),

    getSizeGuide: builder.query<SizeGuide, string>({
      query: (categorySlug) => `${API_PREFIX}/size-guides/${encodeURIComponent(categorySlug)}`,
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetProductsQuery,
  useGetAllProductsQuery,
  useGetProductQuery,
  useLazyGetProductQuery,
  useGetSizeGuideQuery,
} = catalogApi;
