import baseApi from "../../api/baseApi";

export const globalClassesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getGlobalClasses: builder.query({
      query: () => ({
        url: "/global-classes/admin",
        method: "GET",
      }),
      providesTags: ["globalClasses"],
    }),
    addGlobalClass: builder.mutation({
      query: (data) => ({
        url: "/global-classes",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["globalClasses"],
    }),
    updateGlobalClass: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/global-classes/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["globalClasses"],
    }),
    deleteGlobalClass: builder.mutation({
      query: (id) => ({
        url: `/global-classes/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["globalClasses"],
    }),
  }),
});

export const {
  useGetGlobalClassesQuery,
  useAddGlobalClassMutation,
  useUpdateGlobalClassMutation,
  useDeleteGlobalClassMutation,
} = globalClassesApi;
