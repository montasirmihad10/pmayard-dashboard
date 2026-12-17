import baseApi from "../../api/baseApi";

export const globalSubjectsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getGlobalSubjects: builder.query({
      query: () => ({
        url: "/global-subjects/admin",
        method: "GET",
      }),
      providesTags: ["globalSubjects"],
    }),
    addGlobalSubject: builder.mutation({
      query: (data) => ({
        url: "/global-subjects",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["globalSubjects"],
    }),
    updateGlobalSubject: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/global-subjects/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["globalSubjects"],
    }),
    deleteGlobalSubject: builder.mutation({
      query: (id) => ({
        url: `/global-subjects/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["globalSubjects"],
    }),
  }),
});

export const {
  useGetGlobalSubjectsQuery,
  useAddGlobalSubjectMutation,
  useUpdateGlobalSubjectMutation,
  useDeleteGlobalSubjectMutation,
} = globalSubjectsApi;
