import baseApi from "../../api/baseApi";

export const sessionApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // session get all api endpoint - defaults to newest sessions first
    getAllSession: builder.query({
      query: ({ page = 1, limit = 10, searchTerm, sort = "-createdAt" }) => {
        return {
          url: `admin/sessions`,
          method: "GET",
          params: {
            searchTerm,
            page,
            limit,
            sort,
          },
        };
      },
      providesTags: ["sessions", "parents"],
    }),
  }),
});

export const { useGetAllSessionQuery } = sessionApi;
