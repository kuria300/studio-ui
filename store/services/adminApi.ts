import { API_PREFIX, apiSlice } from "@/store/api/apiSlice";
import { toSearchParams } from "@/lib/query";
import type {
  AdminOrder,
  AdminProductDetail,
  AdminProductListItem,
  Category,
  Color,
  DetailImage,
  OrderStatus,
  Page,
  ProductDetails,
  Silhouette,
  Variant,
} from "@/lib/types";

const ADMIN = `${API_PREFIX}/admin`;
const MAX_LIMIT = 60;

const SHOP_TAGS = ["Products", "Categories"] as const;

export interface CategoryInput {
  slug: string;
  name: string;
  position?: number;
}

export interface ProductInput {
  slug: string;
  name: string;
  description: string;
  categoryId: string;
  price: number;
  compareAtPrice: number | null;
  badge: string | null;
  badgeDark: boolean;
  silhouette: Silhouette;
  details: ProductDetails | null;
  isActive: boolean;
}

export interface AdminProductQuery {
  q?: string;
  category?: string;
  page?: number;
  limit?: number;
}

export type StockChange = { stock: number } | { delta: number };

export interface AdminOrderQuery {
  status?: OrderStatus;
  q?: string;
  page?: number;
  limit?: number;
}

export const adminApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    adminCategories: builder.query<Category[], void>({
      query: () => `${ADMIN}/categories`,
      providesTags: ["AdminCategories"],
    }),
    createCategory: builder.mutation<Category, CategoryInput>({
      query: (body) => ({ url: `${ADMIN}/categories`, method: "POST", body }),
      invalidatesTags: ["AdminCategories", ...SHOP_TAGS],
    }),
    updateCategory: builder.mutation<Category, Partial<CategoryInput> & { id: string }>({
      query: ({ id, ...body }) => ({ url: `${ADMIN}/categories/${id}`, method: "PATCH", body }),
      invalidatesTags: ["AdminCategories", "AdminProducts", ...SHOP_TAGS],
    }),
    deleteCategory: builder.mutation<void, string>({
      query: (id) => ({ url: `${ADMIN}/categories/${id}`, method: "DELETE" }),
      invalidatesTags: ["AdminCategories", ...SHOP_TAGS],
    }),

    adminProducts: builder.query<Page<AdminProductListItem>, AdminProductQuery>({
      query: (params) => `${ADMIN}/products${toSearchParams(params)}`,
      providesTags: ["AdminProducts"],
    }),
    adminAllProducts: builder.query<AdminProductListItem[], void>({
      async queryFn(_arg, _api, _extraOptions, baseQuery) {
        const all: AdminProductListItem[] = [];
        for (let page = 1; ; page++) {
          const result = await baseQuery(
            `${ADMIN}/products${toSearchParams({ page, limit: MAX_LIMIT })}`,
          );
          if (result.error) return { error: result.error };
          const data = result.data as Page<AdminProductListItem>;
          all.push(...data.items);
          if (data.items.length === 0 || page * data.limit >= data.total) return { data: all };
        }
      },
      providesTags: ["AdminProducts"],
    }),
    adminProduct: builder.query<AdminProductDetail, string>({
      query: (id) => `${ADMIN}/products/${id}`,
      providesTags: (_r, _e, id) => [{ type: "AdminProduct", id }],
    }),
    createProduct: builder.mutation<AdminProductDetail, ProductInput>({
      query: (body) => ({ url: `${ADMIN}/products`, method: "POST", body }),
      invalidatesTags: ["AdminProducts", "AdminCategories", ...SHOP_TAGS],
    }),
    updateProduct: builder.mutation<AdminProductDetail, Partial<ProductInput> & { id: string }>({
      query: ({ id, ...body }) => ({ url: `${ADMIN}/products/${id}`, method: "PATCH", body }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: "AdminProduct", id },
        "AdminProducts",
        "AdminCategories",
        ...SHOP_TAGS,
      ],
    }),
    deleteProduct: builder.mutation<void, string>({
      query: (id) => ({ url: `${ADMIN}/products/${id}`, method: "DELETE" }),
      invalidatesTags: ["AdminProducts", "AdminCategories", ...SHOP_TAGS],
    }),

    addColor: builder.mutation<Color, { productId: string; name: string; hex: string }>({
      query: ({ productId, ...body }) => ({
        url: `${ADMIN}/products/${productId}/colors`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_r, _e, { productId }) => productTags(productId),
    }),
    updateColor: builder.mutation<
      Color,
      { productId: string; colorId: string; name?: string; hex?: string }
    >({
      query: ({ colorId, name, hex }) => ({
        url: `${ADMIN}/colors/${colorId}`,
        method: "PATCH",
        body: { name, hex },
      }),
      invalidatesTags: (_r, _e, { productId }) => productTags(productId),
    }),
    deleteColor: builder.mutation<void, { productId: string; colorId: string }>({
      query: ({ colorId }) => ({ url: `${ADMIN}/colors/${colorId}`, method: "DELETE" }),
      invalidatesTags: (_r, _e, { productId }) => productTags(productId),
    }),

    addVariant: builder.mutation<Variant, { productId: string } & Omit<Variant, "id">>({
      query: ({ productId, ...body }) => ({
        url: `${ADMIN}/products/${productId}/variants`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_r, _e, { productId }) => productTags(productId),
    }),
    updateVariant: builder.mutation<
      Variant,
      { productId: string; variantId: string } & Partial<Omit<Variant, "id">>
    >({
      query: ({ variantId, colorId, size, sku, stock }) => ({
        url: `${ADMIN}/variants/${variantId}`,
        method: "PATCH",
        body: { colorId, size, sku, stock },
      }),
      invalidatesTags: (_r, _e, { productId }) => productTags(productId),
    }),
    deleteVariant: builder.mutation<void, { productId: string; variantId: string }>({
      query: ({ variantId }) => ({ url: `${ADMIN}/variants/${variantId}`, method: "DELETE" }),
      invalidatesTags: (_r, _e, { productId }) => productTags(productId),
    }),
    changeStock: builder.mutation<
      Variant,
      { productId: string; variantId: string; change: StockChange }
    >({
      query: ({ variantId, change }) => ({
        url: `${ADMIN}/variants/${variantId}/stock`,
        method: "PATCH",
        body: change,
      }),
      invalidatesTags: (_r, _e, { productId }) => productTags(productId),
    }),

    addImage: builder.mutation<
      DetailImage,
      { productId: string; url: string; alt: string; colorId?: string }
    >({
      query: ({ productId, ...body }) => ({
        url: `${ADMIN}/products/${productId}/images`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_r, _e, { productId }) => productTags(productId),
    }),
    uploadImage: builder.mutation<
      DetailImage,
      { productId: string; file: File; alt?: string; colorId?: string }
    >({
      query: ({ productId, file, alt, colorId }) => ({
        url: `${ADMIN}/products/${productId}/images/upload${toSearchParams({ alt, colorId })}`,
        method: "POST",
        body: file,
        headers: { "Content-Type": file.type },
      }),
      invalidatesTags: (_r, _e, { productId }) => productTags(productId),
    }),
    replaceImageFile: builder.mutation<
      DetailImage,
      { productId: string; imageId: string; file: File }
    >({
      query: ({ imageId, file }) => ({
        url: `${ADMIN}/images/${imageId}/file`,
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      }),
      invalidatesTags: (_r, _e, { productId }) => productTags(productId),
    }),
    updateImage: builder.mutation<
      DetailImage,
      { productId: string; imageId: string; alt?: string; colorId?: string | null }
    >({
      query: ({ imageId, alt, colorId }) => ({
        url: `${ADMIN}/images/${imageId}`,
        method: "PATCH",
        body: { alt, colorId },
      }),
      invalidatesTags: (_r, _e, { productId }) => productTags(productId),
    }),
    deleteImage: builder.mutation<void, { productId: string; imageId: string }>({
      query: ({ imageId }) => ({ url: `${ADMIN}/images/${imageId}`, method: "DELETE" }),
      invalidatesTags: (_r, _e, { productId }) => productTags(productId),
    }),

    adminOrders: builder.query<Page<AdminOrder>, AdminOrderQuery>({
      query: (params) => `${ADMIN}/orders${toSearchParams(params)}`,
      providesTags: ["AdminOrders"],
    }),
    adminOrder: builder.query<AdminOrder, string>({
      query: (id) => `${ADMIN}/orders/${id}`,
      providesTags: (_r, _e, id) => [{ type: "AdminOrders", id }],
    }),
    updateOrderStatus: builder.mutation<
      AdminOrder,
      { id: string; status: "SHIPPED" | "DELIVERED" }
    >({
      query: ({ id, status }) => ({
        url: `${ADMIN}/orders/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "AdminOrders", id }, "AdminOrders"],
    }),
  }),
});

function productTags(productId: string) {
  return [{ type: "AdminProduct" as const, id: productId }, "AdminProducts" as const, ...SHOP_TAGS];
}

export const {
  useAdminCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useAdminProductsQuery,
  useAdminAllProductsQuery,
  useAdminProductQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useAddColorMutation,
  useUpdateColorMutation,
  useDeleteColorMutation,
  useAddVariantMutation,
  useUpdateVariantMutation,
  useDeleteVariantMutation,
  useChangeStockMutation,
  useAddImageMutation,
  useDeleteImageMutation,
  useUploadImageMutation,
  useReplaceImageFileMutation,
  useUpdateImageMutation,
  useAdminOrdersQuery,
  useAdminOrderQuery,
  useUpdateOrderStatusMutation,
} = adminApi;
