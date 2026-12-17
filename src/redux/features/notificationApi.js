import baseApi from "../api/baseApi";

export const notificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllNotifications: builder.query({
      query: ({ page = 1, limit = 10 } = {}) => ({
        url: `notifications`,
        method: "GET",
        params: {
          page,
          limit,
        },
      }),
      providesTags: ["notification"],
    }),

    readNotification: builder.mutation({
      query: (id) => ({
        url: `notifications/${id}`,
        method: "PUT",
      }),
      invalidatesTags: ["notification"],
    }),

    readAllNotifications: builder.mutation({
      query: () => ({
        url: `notifications/read-all`,
        method: "PUT",
      }),
      invalidatesTags: ["notification"],
    }),
  }),
});

export const {
  useGetAllNotificationsQuery,
  useReadNotificationMutation,
  useReadAllNotificationsMutation,
} = notificationApi;
