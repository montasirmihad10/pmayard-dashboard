import { message as toast } from "antd";
import UserAvatar from "../../../components/UserAvatar";
import { useCallback, useEffect, useRef, useState } from "react";
import { FiArrowLeft } from "react-icons/fi";
import { useSelector } from "react-redux";

import {
  useGetAllConversationsQuery,
  useGetAllMessagesQuery,
  useSendFileMutation,
  useSendMessageMutation,
} from "../../../redux/features/messageApi/messageApi";

import { ChatInput } from "./ChatInput";
import ChatMessages from "./ChatMessages";
import MessageSidebar, { GroupAvatar } from "./MessageSidebar";
import { useAppContext } from "../../../lib/Providers/ContextProvider";

/* ---------- pure helpers ---------- */

const getSenderId = (sender) => {
  if (!sender) return null;
  if (typeof sender === "string") return sender;
  return (
    sender._id ||
    sender.id ||
    sender.userId ||
    sender.user?._id ||
    sender.user?.id ||
    null
  );
};

const sortByCreatedAt = (a, b) => a.createdAt - b.createdAt;

const normalizeAttachment = (raw) => {
  if (!raw) return null;
  const list = Array.isArray(raw) ? raw : [raw];
  return list.length ? list : null;
};

const normalizeMsg = (msg) => {
  const attachment = normalizeAttachment(
    msg.attachment_id ?? msg.attachment ?? msg.attachments ?? null,
  );

  return {
    _id: msg._id || msg.id || `tmp-${Date.now()}-${Math.random()}`,
    text: msg.message_text ?? msg.text ?? msg.lastMessage ?? "",
    sender: msg.sender_id ?? msg.sender ?? msg.user,
    attachment,
    time: new Date(msg.createdAt || Date.now()).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    createdAt: msg.createdAt ? new Date(msg.createdAt).getTime() : Date.now(),
    isOptimistic: false,
  };
};

const extractSentMessage = (response) => {
  if (!response) return null;
  return (
    response?.data?.message ||
    response?.data?.data ||
    response?.message ||
    (response?.data?._id ? response.data : null) ||
    (response?._id ? response : null)
  );
};

const hasAttachment = (msg) => {
  const a = msg?.attachment;
  if (!a) return false;
  if (Array.isArray(a)) return a.length > 0;
  return true;
};

// Only treat a server message as the twin of an optimistic send if it looks
// like the same payload AND is recent enough. Without the time check, a new
// empty-text voice/image optimistic matches an OLDER attachment and gets
// dropped — so nothing shows until the real one arrives.
const isOptimisticTwin = (opt, serverMsg) => {
  if ((opt.text || "") !== (serverMsg.text || "")) return false;
  if (hasAttachment(opt) !== hasAttachment(serverMsg)) return false;

  const optSender = getSenderId(opt.sender);
  const realSender = getSenderId(serverMsg.sender);
  if (optSender && realSender && String(optSender) !== String(realSender)) {
    return false;
  }

  // Allow modest clock skew between client optimistic time and server time.
  const delta = Math.abs((serverMsg.createdAt || 0) - (opt.createdAt || 0));
  if (delta > 120000) return false;

  return true;
};

// Build UI list from server messages + still-pending optimistic sends only.
const buildMessageList = (serverMsgs, pendingOptimistic) => {
  const byId = new Map();
  for (const m of serverMsgs) byId.set(m._id, m);

  const unusedServer = new Set(serverMsgs.map((m) => m._id));

  // Match newest server messages first so a fresh voice note pairs with the
  // newest empty-attachment twin, not an older one.
  const serverNewestFirst = [...serverMsgs].sort(
    (a, b) => b.createdAt - a.createdAt,
  );

  for (const opt of pendingOptimistic) {
    if (!opt?.isOptimistic) continue;

    const match = serverNewestFirst.find(
      (s) => unusedServer.has(s._id) && isOptimisticTwin(opt, s),
    );

    if (match) {
      unusedServer.delete(match._id);
      continue; // server twin won — drop optimistic
    }

    byId.set(opt._id, opt);
  }

  return Array.from(byId.values()).sort(sortByCreatedAt);
};

/* ---------------------------------- */

export default function Message({ type }) {
  const [selectedUser, setSelectedUser] = useState(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [fileToUpload, setFileToUpload] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);

  const { user } = useSelector((state) => state.auth);
  const currentUserId = user?._id || user?.id || user?.userId;

  const { socket } = useAppContext();

  const sidebarRef = useRef(null);
  const inputRef = useRef(null);
  const bottomRef = useRef(null);
  const fileInputRef = useRef(null);
  const loadedMessageIds = useRef(new Set());
  const activeConversationRef = useRef(null); // which conversation `messages` belongs to
  // Optimistic messages still waiting for a server twin (keyed by temp id).
  const pendingOptimisticRef = useRef(new Map());

  // Voice recording refs
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const mediaStreamRef = useRef(null);
  const recordingTimerRef = useRef(null);
  const recordingCancelledRef = useRef(false);
  // When true, finishing a recording immediately uploads it (WhatsApp-style).
  const sendAfterStopRef = useRef(false);
  const sendChatPayloadRef = useRef(null);

  const conversationId = selectedUser?._id;

  const { data: conversationsData, isLoading: isConversationsLoading } = useGetAllConversationsQuery({ type });

  const {
    currentData: messagesData, // currentData => never leaks the previous chat's data
    isLoading: isMessagesLoading,
    isFetching: isMessagesFetching,
    isError: isMessagesError,
    refetch: refetchMessages,
  } = useGetAllMessagesQuery(
    { conversationId, page: 1, limit: 50 },
    { skip: !conversationId },
  );

  const [sendMessage] = useSendMessageMutation();
  const [sendFile] = useSendFileMutation();

  const syncMessagesFromServer = useCallback((serverRaw) => {
    const mapped = (serverRaw || []).map(normalizeMsg).sort(sortByCreatedAt);
    mapped.forEach((m) => loadedMessageIds.current.add(m._id));

    const pending = Array.from(pendingOptimisticRef.current.values());
    const unusedServer = new Set(mapped.map((m) => m._id));

    // Drop each pending optimistic that already has exactly one server twin.
    const newestFirst = [...mapped].sort((a, b) => b.createdAt - a.createdAt);
    for (const opt of pending) {
      const match = newestFirst.find(
        (s) => unusedServer.has(s._id) && isOptimisticTwin(opt, s),
      );

      if (match) {
        unusedServer.delete(match._id);
        pendingOptimisticRef.current.delete(opt._id);
      }
    }

    setMessages(
      buildMessageList(
        mapped,
        Array.from(pendingOptimisticRef.current.values()),
      ),
    );
  }, []);

  /* ============ RESET + LOAD (single effect, no race) ============ */
  useEffect(() => {
    const isNewConversation = activeConversationRef.current !== conversationId;

    if (isNewConversation) {
      activeConversationRef.current = conversationId;
      loadedMessageIds.current.clear();
      pendingOptimisticRef.current.clear();
    }

    const serverMsgs = messagesData?.data?.messages;

    if (!serverMsgs) {
      if (isNewConversation) setMessages([]);
      return;
    }

    syncMessagesFromServer(serverMsgs);
  }, [messagesData, conversationId, syncMessagesFromServer]);

  /* ===================== SOCKET REAL-TIME ===================== */
  useEffect(() => {
    if (!conversationId || !socket) return;

    const eventName = `new_message-${conversationId}`;
    const joinRoom = () => socket.emit("join-conversation", conversationId);

    const handleNewMessage = (payload) => {
      const msg = payload?.message || payload;
      if (!msg) return;

      const messageId = msg._id || msg.id;
      const senderId = getSenderId(msg.sender_id ?? msg.sender ?? msg.user);

      // Own messages are already shown via optimistic + send response / refetch.
      // Accepting the socket echo is the main source of duplicates.
      if (senderId && currentUserId && String(senderId) === String(currentUserId)) {
        if (messageId) loadedMessageIds.current.add(messageId);
        return;
      }

      if (messageId && loadedMessageIds.current.has(messageId)) return;
      if (messageId) loadedMessageIds.current.add(messageId);

      const normalized = normalizeMsg(msg);
      setMessages((prev) => {
        if (prev.some((m) => m._id === normalized._id)) return prev;
        return [...prev, normalized].sort(sortByCreatedAt);
      });
    };

    joinRoom();
    socket.on("connect", joinRoom);
    socket.on(eventName, handleNewMessage);

    return () => {
      socket.emit("leave-conversation", conversationId);
      socket.off("connect", joinRoom);
      socket.off(eventName, handleNewMessage);
    };
  }, [conversationId, socket, currentUserId]);

  /* ===================== SEND MESSAGE ===================== */
  // Accept optional overrides so voice can auto-send right after recording stops
  // (before React state for fileToUpload has updated).
  const sendChatPayload = useCallback(
    async ({ text, file } = {}) => {
      const trimmed = (text ?? message).trim();
      const fileToSend = file ?? fileToUpload;
      if (!conversationId || (!trimmed && !fileToSend)) return;

      const optimisticId = `optimistic-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}`;

      const isAudio =
        fileToSend?.type?.startsWith("audio/") ||
        /\.(webm|m4a|ogg|mp3|wav)$/i.test(fileToSend?.name || "");
      const isImage = fileToSend?.type?.startsWith("image/");

      let previewUrl = null;
      if (fileToSend && (isAudio || isImage)) {
        previewUrl = URL.createObjectURL(fileToSend);
      }

      const optimisticMessage = {
        _id: optimisticId,
        text: trimmed,
        sender: currentUserId,
        attachment: fileToSend
          ? [
              {
                name: fileToSend.name,
                mimeType:
                  fileToSend.type ||
                  (isAudio ? "audio/webm" : isImage ? "image/*" : undefined),
                isOptimistic: true,
                previewUrl,
              },
            ]
          : null,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        createdAt: Date.now(),
        isOptimistic: true,
      };

      pendingOptimisticRef.current.set(optimisticId, optimisticMessage);
      // Append directly so voice/image "Sending..." is visible immediately.
      // (Do not rebuild against the full server list here — empty-text
      // attachments used to match older messages and get dropped.)
      setMessages((prev) => [...prev, optimisticMessage]);

      const textToSend = trimmed;
      setMessage("");
      setFileToUpload(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

      try {
        let response;
        if (fileToSend) {
          const formData = new FormData();
          formData.append("images", fileToSend);
          formData.append(
            "data",
            JSON.stringify({
              msgType: "attachments",
              message_text: textToSend || undefined,
            }),
          );
          response = await sendFile({ conversationId, formData }).unwrap();
        } else {
          response = await sendMessage({
            conversationId,
            data: { message_text: textToSend, msgType: "text" },
          }).unwrap();
        }

        const sent = extractSentMessage(response);

        if (sent?._id || sent?.id) {
          const real = normalizeMsg(sent);
          pendingOptimisticRef.current.delete(optimisticId);
          loadedMessageIds.current.add(real._id);
          if (previewUrl) URL.revokeObjectURL(previewUrl);
          setMessages((prev) => {
            const withoutOpt = prev.filter((m) => m._id !== optimisticId);
            if (withoutOpt.some((m) => m._id === real._id)) return withoutOpt;
            return [...withoutOpt, real].sort(sortByCreatedAt);
          });
        }

        refetchMessages();
        inputRef.current?.focus();
      } catch (err) {
        console.error("Send failed:", err);
        pendingOptimisticRef.current.delete(optimisticId);
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setMessages((prev) => prev.filter((m) => m._id !== optimisticId));
        setMessage(textToSend);
        if (fileToSend) setFileToUpload(fileToSend);
        toast.error("Failed to send message. Please try again.");
      }
    },
    [
      message,
      fileToUpload,
      conversationId,
      currentUserId,
      sendMessage,
      sendFile,
      refetchMessages,
    ],
  );

  sendChatPayloadRef.current = sendChatPayload;

  const handleSend = useCallback(() => {
    return sendChatPayload({ text: message, file: fileToUpload });
  }, [sendChatPayload, message, fileToUpload]);

  /* ===================== VOICE RECORDING ===================== */
  const clearRecordingTimer = useCallback(() => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
  }, []);

  const stopMediaStream = useCallback(() => {
    mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
    mediaStreamRef.current = null;
  }, []);

  const handleStartRecording = useCallback(async () => {
    if (isRecording) return;

    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      toast.error("Voice recording is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      recordingCancelledRef.current = false;

      const preferredType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : MediaRecorder.isTypeSupported("audio/mp4")
          ? "audio/mp4"
          : "";

      const recorder = new MediaRecorder(
        stream,
        preferredType ? { mimeType: preferredType } : undefined,
      );
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        clearRecordingTimer();
        stopMediaStream();

        const wasCancelled = recordingCancelledRef.current;
        const shouldAutoSend = sendAfterStopRef.current;
        sendAfterStopRef.current = false;
        const chunks = audioChunksRef.current;
        audioChunksRef.current = [];

        setIsRecording(false);
        setRecordingTime(0);

        if (wasCancelled || chunks.length === 0) return;

        const type = recorder.mimeType || preferredType || "audio/webm";
        const ext = type.includes("mp4")
          ? "m4a"
          : type.includes("ogg")
            ? "ogg"
            : "webm";
        const blob = new Blob(chunks, { type });
        const file = new File([blob], `voice-message-${Date.now()}.${ext}`, {
          type: type || "audio/webm",
        });

        if (shouldAutoSend && sendChatPayloadRef.current) {
          // Finish recording button = send immediately (shows Sending... bubble).
          void sendChatPayloadRef.current({ text: "", file });
        } else {
          setFileToUpload(file);
        }
      };

      recorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingTime((t) => t + 1);
      }, 1000);
    } catch (err) {
      console.error("Microphone access failed:", err);
      toast.error(
        "Could not access the microphone. Please allow microphone permission and try again.",
      );
    }
  }, [isRecording, clearRecordingTimer, stopMediaStream]);

  const handleStopRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recordingCancelledRef.current = false;
      sendAfterStopRef.current = true; // stop + send
      recorder.stop();
    }
  }, []);

  const handleCancelRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    sendAfterStopRef.current = false;
    if (recorder && recorder.state !== "inactive") {
      recordingCancelledRef.current = true;
      recorder.stop();
    } else {
      clearRecordingTimer();
      stopMediaStream();
      setIsRecording(false);
      setRecordingTime(0);
    }
  }, [clearRecordingTimer, stopMediaStream]);

  // Clean up an in-progress recording on unmount.
  useEffect(() => {
    return () => {
      clearRecordingTimer();
      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recordingCancelledRef.current = true;
        recorder.stop();
      }
      stopMediaStream();
    };
  }, [clearRecordingTimer, stopMediaStream]);

  /* ===================== INPUT HANDLERS ===================== */
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileToUpload(file);
      inputRef.current?.focus();
    }
  };
  const handleAttachClick = () => fileInputRef.current?.click();
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };
  const handleInputChange = (e) => {
    setMessage(e.target.value);
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "40px";
    el.style.height = `${Math.min(el.scrollHeight, 150)}px`;
  };

  const handleSelectUser = (user) => {
    if (isRecording) handleCancelRecording();
    setSelectedUser(user);
    setMessages([]);
    loadedMessageIds.current.clear();
    pendingOptimisticRef.current.clear();
    setFileToUpload(null);
  };

  /* ===================== AUTO SCROLL ===================== */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const conversationList = conversationsData?.data || [];

  /* ===================== CHAT HEADER DATA ===================== */
  const isGroupChat = selectedUser?.type === "group";
  const displayUser = isGroupChat
    ? {
        userName: selectedUser?.conversationName || "Unnamed Group",
      }
    : messagesData?.data?.oppositeUser || null;

  const showLoader =
    (isMessagesLoading || isMessagesFetching) && messages.length === 0;

  return (
    /* Standard responsive chat: On mobile shows conversation list first, opens chat with back button on select */
    <div className="relative flex bg-white shadow-xl rounded-xl overflow-hidden h-[calc(100dvh-170px)] sm:h-[80vh] min-h-[380px]">
      <MessageSidebar
        type={type}
        list={conversationList}
        selectedUser={selectedUser}
        handleSelectUser={handleSelectUser}
        isLoading={isConversationsLoading}
      />

      <div
        className={`flex-1 flex flex-col bg-gray-50 min-w-0 ${
          selectedUser ? "flex" : "hidden sm:flex"
        }`}
      >
        {selectedUser ? (
          <>
            {/* Chat header */}
            <div className="px-3 sm:px-4 py-3 bg-white border-b flex items-center gap-2.5 sm:gap-3 shadow-sm">
              {/* Back button on mobile to return to conversations list */}
              <button
                onClick={() => setSelectedUser(null)}
                className="sm:hidden p-1.5 -ml-1 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer flex-shrink-0"
                aria-label="Back to conversations"
                title="Back to conversations"
              >
                <FiArrowLeft size={20} />
              </button>

              {type === "individual" ? (
                <UserAvatar
                  image={displayUser?.userImage}
                  name={displayUser?.userName}
                  size={40}
                  className="ring-2 ring-gray-100"
                />
              ) : (
                <GroupAvatar
                  item={selectedUser}
                  name={displayUser?.userName}
                  size={40}
                />
              )}
              <div className="min-w-0 flex-1">
                <h4 className="font-semibold text-gray-900 truncate text-sm sm:text-base">
                  {displayUser?.userName || "N/A"}
                </h4>
                <p className="text-xs text-gray-500 truncate">
                  {isGroupChat
                    ? `${selectedUser.users?.length || 0} members`
                    : "Online"}
                </p>
              </div>
            </div>

            {isMessagesError ? (
              <div className="flex-1 flex items-center justify-center text-red-500">
                Failed to load messages
              </div>
            ) : (
              <ChatMessages
                messages={messages}
                bottomRef={bottomRef}
                isLoading={showLoader}
                selectedUser={selectedUser}
                oppositeUser={isGroupChat ? null : messagesData?.data?.oppositeUser}
              />
            )}

            <ChatInput
              message={message}
              handleInputChange={handleInputChange}
              handleKeyDown={handleKeyDown}
              handleSend={handleSend}
              inputRef={inputRef}
              handleAttachClick={handleAttachClick}
              fileInputRef={fileInputRef}
              handleFileSelect={handleFileSelect}
              fileToUpload={fileToUpload}
              onRemoveFile={() => setFileToUpload(null)}
              isRecording={isRecording}
              recordingTime={recordingTime}
              onStartRecording={handleStartRecording}
              onStopRecording={handleStopRecording}
              onCancelRecording={handleCancelRecording}
            />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 text-gray-400 select-none p-6">
            <span className="text-4xl">💬</span>
            <p className="text-sm font-medium">Select a chat to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
}
