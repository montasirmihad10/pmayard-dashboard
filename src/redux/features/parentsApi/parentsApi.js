import baseApi from "../../api/baseApi";

export const parentsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // get all parents
    getAllParents: builder.query({
      query: ({ page = 1, limit = 10, searchTerm }) => ({
        url: `admin/parents`,
        method: "GET",
        params: { searchTerm, page, limit },
      }),
      providesTags: ["parents"],
    }),

    // get parent professionals
    getParentProfessionals: builder.query({
      query: ({ page = 1, limit = 10, searchTerm, id }) => ({
        url: `admin/parent-assigned-professionals/${id}`,
        method: "GET",
        params: { searchTerm, page, limit },
      }),
      providesTags: ["parents", "professional"],
    }),

    // assign professional
    assignedProfessional: builder.mutation({
      query: ({ parentId, professionalId, data }) => ({
        url: `admin/${parentId}/${professionalId}/assign-professional`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["parents"],
    }),

    //  existing remove professional (unchanged)
    removeProfessional: builder.mutation({
      query: (id) => ({
        url: `admin/${id}/remove-professional`,
        method: "DELETE",
      }),
      invalidatesTags: ["professional", "parents"],
    }),

    // ✅ ADD THIS: remove parent
    removeParent: builder.mutation({
      query: (id) => ({
        url: `admin/${id}/remove-parent`,
        method: "DELETE",
      }),
      invalidatesTags: ["parents"],
    }),
  }),
});

export const {
  useGetAllParentsQuery,
  useGetParentProfessionalsQuery,
  useAssignedProfessionalMutation,
  useRemoveProfessionalMutation,
  useRemoveParentMutation, // ✅ export hook
} = parentsApi;
