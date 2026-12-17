import baseApi from "../../api/baseApi";

export const messageApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // get all conmversations
    getAllConversations: builder.query({
      query: ({ page = 1, limit = 500, type } = {}) => {
        return {
          url: `conversations`,
          method: "GET",
          params: {
            type,
            page,
            limit,
          },
        };
      },
      providesTags: ["message"],
    }),

    //  get conversation by id
    getConversationById: builder.query({
      query: (id) => {
        return {
          url: `conversations/${id}`,
          method: "GET",
        };
      },
      providesTags: ["message"],
    }),

    // get all messages
    getAllMessages: builder.query({
      query: ({ page = 1, limit = 10, conversationId }) => {
        return {
          url: `messages/${conversationId}`,
          method: "GET",
          params: {
            page,
            limit,
          },
        };
      },
      providesTags: ["message"],
    }),

    //  send message
    sendMessage: builder.mutation({
      query: ({ conversationId, data }) => {
        return {
          url: `messages/${conversationId}/send-message`,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: ["message"],
    }),

    // send file
    sendFile: builder.mutation({
      query: ({ conversationId, formData }) => {
        return {
          url: `attachments/${conversationId}/send-attachment`,
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: ["message"],
    }),
  }),
});

export const {
  useGetAllConversationsQuery,
  useGetConversationByIdQuery,
  useGetAllMessagesQuery,
  useSendMessageMutation,
  useSendFileMutation,
} = messageApi;
