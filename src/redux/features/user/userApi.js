import baseApi from "../../api/baseApi";

export const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUserByToken: builder.query({
      query: () => {
        return {
          url: `users/me`,
          method: "GET",
        };
      },
      providesTags: ["user"],
    }),

    updateUser: builder.mutation({
      query: (data) => {
        return {
          url: `/users/edit-profile`,
          method: "PATCH",
          body: data,
        };
      },
      invalidatesTags: ["user"],
    }),

    getAllUser: builder.query({
      query: ({ page = 1, limit = 10, name }) => ({
        url: `/dashboard/user-list`,
        method: "GET",
        params: {
          page,
          limit,
          name,
        },
      }),
      providesTags: ["user"],
    }),

    updateFCMToken: builder.mutation({
      query: (fcmToken) => ({
        url: `/users/fcm-token`,
        method: "POST",
        body: { fcmToken },
      }),
    }),
  }),
});

export const {
  useGetUserByTokenQuery,
  useUpdateUserMutation,
  useGetAllUserQuery,
  useUpdateFCMTokenMutation,
} = userApi;
