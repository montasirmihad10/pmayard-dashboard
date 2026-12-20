import { useEffect, useRef, useState } from "react";
import UserAvatar from "../../../components/UserAvatar";
import {
  FiArrowLeft,
  FiDownload,
  FiExternalLink,
  FiMic,
  FiPause,
  FiPlay,
  FiX,
  FiZoomIn,
  FiZoomOut,
} from "react-icons/fi";
import { useSelector } from "react-redux";

// Match http(s) links and bare www. domains inside message text.
const URL_REGEX =
  /((?:https?:\/\/|www\.)[^\s<>"'`]+[^\s<>"'`.,;:!?)\]}])/gi;

const normalizeHref = (raw) => {
  const trimmed = raw.replace(/[),.]+$/g, "");
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^www\./i.test(trimmed)) return `https://${trimmed}`;
  return trimmed;
};

const formatAudioTime = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
};

/**
 * Fullscreen / Lightbox Modal that opens in the same tab.
 * Includes Back button, Close cross, Open in new tab, and Download options.
 */
const ImageLightboxModal = ({ isOpen, onClose, src, alt, fileName }) => {
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!isOpen) {
      setZoom(1);
      return;
    }
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !src) return null;

  const handleZoomIn = (e) => {
    e.stopPropagation();
    setZoom((z) => Math.min(Number((z + 0.25).toFixed(2)), 3));
  };

  const handleZoomOut = (e) => {
    e.stopPropagation();
    setZoom((z) => Math.max(Number((z - 0.25).toFixed(2)), 0.5));
  };

  const handleResetZoom = (e) => {
    e.stopPropagation();
    setZoom(1);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/92 backdrop-blur-md select-none animate-fadeIn"
      onClick={onClose}
    >
      {/* Top bar with Back, Filename, and Actions */}
      <div
        className="w-full flex items-center justify-between px-3 sm:px-6 py-3 bg-gradient-to-b from-black/80 to-transparent text-white z-10 gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Back button & Title */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-sm font-medium cursor-pointer"
            aria-label="Back to chat"
          >
            <FiArrowLeft size={18} />
            <span className="hidden sm:inline">Back</span>
          </button>
          <span className="text-xs sm:text-sm font-medium text-gray-200 truncate max-w-[140px] sm:max-w-xs md:max-w-md">
            {fileName || alt || "Image"}
          </span>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          {/* Zoom controls (desktop/tablet) */}
          <div className="hidden sm:flex items-center gap-1 bg-white/10 rounded-lg p-0.5">
            <button
              onClick={handleZoomOut}
              className="p-1.5 hover:bg-white/20 rounded text-gray-200 hover:text-white cursor-pointer"
              title="Zoom out"
            >
              <FiZoomOut size={16} />
            </button>
            <button
              onClick={handleResetZoom}
              className="px-2 text-xs text-gray-200 hover:text-white cursor-pointer tabular-nums"
              title="Reset zoom"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              onClick={handleZoomIn}
              className="p-1.5 hover:bg-white/20 rounded text-gray-200 hover:text-white cursor-pointer"
              title="Zoom in"
            >
              <FiZoomIn size={16} />
            </button>
          </div>

          {/* Open in a new tab */}
          <a
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-xs sm:text-sm font-medium text-white cursor-pointer"
            title="Open in a new tab"
          >
            <FiExternalLink size={16} />
            <span className="hidden sm:inline">Open in tab</span>
          </a>

          {/* Download */}
          <a
            href={src}
            download={fileName || "image"}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-white cursor-pointer"
            title="Download image"
          >
            <FiDownload size={17} />
          </a>

          {/* Close Cross button */}
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-white/10 hover:bg-red-600/80 active:scale-95 transition-all text-white cursor-pointer ml-1"
            aria-label="Close image preview"
            title="Close"
          >
            <FiX size={19} />
          </button>
        </div>
      </div>

      {/* Main Image View Area */}
      <div className="flex-1 flex items-center justify-center p-2 sm:p-6 overflow-hidden">
        <img
          src={src}
          alt={alt || "Full view"}
          onClick={(e) => e.stopPropagation()}
          style={{
            transform: `scale(${zoom})`,
            transition: "transform 0.15s ease-out",
          }}
          className="max-h-[82vh] max-w-[92vw] object-contain rounded-lg shadow-2xl cursor-default"
        />
      </div>
    </div>
  );
};

/**
 * Skeleton shimmer for image while loading.
 */
const ImageSkeleton = ({ className }) => (
  <div
    className={`animate-pulse bg-gray-200 rounded-lg ${className}`}
    aria-hidden
  />
);

/**
 * Image with skeleton while loading, fallback on error.
 */
const LazyImage = ({ src, alt, className, isSending }) => {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div className="flex items-center justify-center h-32 w-full bg-gray-100 rounded-lg text-xs text-gray-400">
        Image unavailable
      </div>
    );
  }

  return (
    <div className="relative">
      {!loaded && <ImageSkeleton className="absolute inset-0 h-full w-full" />}
      <img
        src={src}
        alt={alt}
        className={`${className} ${isSending ? "opacity-70" : ""} ${
          loaded ? "opacity-100" : "opacity-0"
        } transition-opacity duration-200`}
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
      />
    </div>
  );
};

/**
 * Custom voice player.
 * Supports exact duration resolution for WebM/MediaRecorder files via AudioContext
 * decodeAudioData, buffered stream inspection, and dynamic playback tracking.
 */
const VoiceMessagePlayer = ({ src, isMe }) => {
  const audioRef = useRef(null);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !src) return;

    let cancelled = false;
    setDuration(0);
    setCurrentTime(0);
    setIsPlaying(false);
    setReady(false);

    const applyDuration = (value) => {
      if (cancelled) return;
      if (Number.isFinite(value) && value > 0) {
        setDuration(value);
        setReady(true);
      }
    };

    // 1. Fetch & decode via AudioContext for exact duration even on WebM without container headers
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        fetch(src)
          .then((r) => r.arrayBuffer())
          .then((buf) => {
            if (cancelled) return;
            const ctx = new AudioCtx();
            return ctx
              .decodeAudioData(buf)
              .then((decoded) => {
                try {
                  ctx.close();
                } catch {}
                if (
                  decoded &&
                  Number.isFinite(decoded.duration) &&
                  decoded.duration > 0
                ) {
                  applyDuration(decoded.duration);
                }
              })
              .catch(() => {
                try {
                  ctx.close();
                } catch {}
              });
          })
          .catch(() => {});
      }
    } catch {}

    // 2. Standard HTML5 Audio metadata check + buffered range inspection
    const resolveFromAudio = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        applyDuration(audio.duration);
        return;
      }
      if (audio.buffered && audio.buffered.length > 0) {
        const buffEnd = audio.buffered.end(audio.buffered.length - 1);
        if (Number.isFinite(buffEnd) && buffEnd > 0) {
          applyDuration(buffEnd);
        }
      }
    };

    const onLoadedMetadata = () => resolveFromAudio();
    const onDurationChange = () => resolveFromAudio();

    const onTimeUpdatePlay = () => {
      if (cancelled) return;
      const curr = audio.currentTime || 0;
      setCurrentTime(curr);
      setDuration((prev) => {
        if (!prev || prev < curr) {
          setReady(true);
          return curr;
        }
        return prev;
      });
    };

    const onPlay = () => !cancelled && setIsPlaying(true);
    const onPause = () => !cancelled && setIsPlaying(false);
    const onEnded = () => {
      if (cancelled) return;
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration((prev) => Math.max(prev || 0, audio.currentTime || 0));
    };

    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("durationchange", onDurationChange);
    audio.addEventListener("timeupdate", onTimeUpdatePlay);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);

    audio.preload = "auto";
    audio.load();

    return () => {
      cancelled = true;
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("durationchange", onDurationChange);
      audio.removeEventListener("timeupdate", onTimeUpdatePlay);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
    };
  }, [src]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      if (audio.paused) {
        await audio.play();
      } else {
        audio.pause();
      }
    } catch (err) {
      console.error("Voice playback failed:", err);
    }
  };

  const onSeek = (e) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const next = Number(e.target.value);
    audio.currentTime = next;
    setCurrentTime(next);
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      className={`flex items-center gap-2 w-[240px] max-w-full rounded-full px-2 py-1.5 ${
        isMe ? "bg-white/95" : "bg-white border border-gray-200"
      }`}
    >
      <audio ref={audioRef} src={src} preload="auto" className="hidden" />

      <button
        type="button"
        onClick={togglePlay}
        className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
        aria-label={isPlaying ? "Pause voice message" : "Play voice message"}
      >
        {isPlaying ? (
          <FiPause size={14} />
        ) : (
          <FiPlay size={14} className="ml-0.5" />
        )}
      </button>

      <div className="flex-1 min-w-0 flex flex-col gap-0.5">
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.01}
          value={Math.min(currentTime, duration || 0)}
          onChange={onSeek}
          disabled={!duration}
          className="w-full h-1.5 accent-blue-600 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Seek voice message"
          style={{
            background: `linear-gradient(to right, #2563eb ${progress}%, #e5e7eb ${progress}%)`,
          }}
        />
        <div className="flex justify-between text-[10px] tabular-nums text-gray-600 px-0.5">
          <span>{formatAudioTime(currentTime)}</span>
          <span>
            {ready && duration > 0
              ? formatAudioTime(duration)
              : currentTime > 0
              ? formatAudioTime(currentTime)
              : "--:--"}
          </span>
        </div>
      </div>
    </div>
  );
};

const LinkifiedText = ({ text, isMe }) => {
  if (!text) return null;

  const parts = [];
  let lastIndex = 0;
  let match;
  const regex = new RegExp(URL_REGEX);

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: "text", value: text.slice(lastIndex, match.index) });
    }
    parts.push({ type: "link", value: match[0] });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push({ type: "text", value: text.slice(lastIndex) });
  }

  if (parts.length === 0) {
    return <>{text}</>;
  }

  return (
    <>
      {parts.map((part, index) => {
        if (part.type !== "link") {
          return <span key={index}>{part.value}</span>;
        }

        const href = normalizeHref(part.value);

        return (
          <a
            key={index}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className={`inline-flex items-center gap-1.5 max-w-full break-all rounded-md px-1.5 py-0.5 font-medium underline underline-offset-2 decoration-1 transition-colors cursor-pointer ${
              isMe
                ? "!text-white !decoration-white/80 bg-white/15 hover:bg-white/25 hover:!decoration-white"
                : "!text-blue-600 !decoration-blue-500 bg-blue-50 hover:bg-blue-100 hover:!decoration-blue-700"
            }`}
            title={href}
            style={isMe ? { color: "#ffffff" } : undefined}
          >
            <span className="min-w-0 break-all">{part.value}</span>
            <FiExternalLink
              size={12}
              className={`flex-shrink-0 ${isMe ? "text-white" : "text-blue-600"}`}
              aria-hidden
            />
          </a>
        );
      })}
    </>
  );
};

const MessageBubble = ({
  message,
  isMe,
  displayUserImage,
  displayName,
  onPreviewImage,
}) => {
  const attachment = message?.attachment?.[0];

  const fileName =
    attachment?.fileUrl?.path?.split("/").pop() ||
    attachment?.name ||
    "File Download";
  const fileExtension = fileName.split(".").pop()?.toLowerCase();

  const isImage =
    attachment?.mimeType?.startsWith("image/") ||
    ["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(fileExtension);
  const isAudio =
    attachment?.mimeType?.startsWith("audio/") ||
    ["webm", "m4a", "ogg", "mp3", "wav", "aac"].includes(fileExtension) ||
    Boolean(attachment?.name?.startsWith("voice-message"));

  const rawUrl = attachment?.fileUrl?.url;
  const fullUrl = attachment?.previewUrl
    ? attachment.previewUrl
    : rawUrl
      ? import.meta.env.VITE_IMAGE_URL + rawUrl
      : null;

  const isSending = Boolean(attachment?.isOptimistic || message?.isOptimistic);

  return (
    <div className={`flex ${isMe ? "justify-end" : "justify-start"} mb-4`}>
      {!isMe && (
        <UserAvatar
          image={displayUserImage}
          name={displayName}
          size={32}
          className="mr-2 mt-auto"
        />
      )}

      <div
        className={`flex flex-col max-w-[75vw] sm:max-w-xs md:max-w-sm lg:max-w-md ${
          isMe ? "items-end" : "items-start"
        }`}
      >
        <div
          className={`px-4 py-2 rounded-xl text-sm shadow-sm break-words transition-colors ${
            isMe
              ? "bg-blue-600 text-white rounded-br-none"
              : "bg-white text-gray-800 rounded-tl-none border border-gray-100"
          }`}
        >
          {attachment && (
            <div
              className={`
                ${
                  isImage
                    ? "p-0 mb-2 rounded-lg overflow-hidden"
                    : isAudio
                      ? "p-1 mb-2 rounded-lg"
                      : "p-2 mb-2 border border-dashed rounded"
                }
                ${isMe ? "bg-blue-700/20 text-white" : "bg-gray-50 text-gray-700"}
              `}
            >
              {isImage && fullUrl ? (
                <div
                  onClick={() =>
                    onPreviewImage &&
                    onPreviewImage({ src: fullUrl, alt: fileName, fileName })
                  }
                  className="block cursor-pointer group relative overflow-hidden rounded-lg"
                  title="Click to view full image"
                >
                  <LazyImage
                    src={fullUrl}
                    alt={fileName}
                    className="max-h-48 w-full object-cover rounded-lg group-hover:scale-[1.02] transition-transform duration-200"
                    isSending={isSending}
                  />
                  {/* Subtle view hover overlay */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <span className="bg-black/60 text-white text-xs px-2.5 py-1 rounded-full backdrop-blur-xs flex items-center gap-1 shadow-sm font-medium">
                      <FiExternalLink size={12} /> View
                    </span>
                  </div>
                </div>
              ) : isAudio ? (
                <div className="flex flex-col gap-1 min-w-[200px]">
                  <div className="flex items-center gap-2 px-1">
                    <FiMic
                      size={16}
                      className={isMe ? "text-white" : "text-blue-600"}
                    />
                    <span
                      className={`text-xs font-medium ${
                        isMe ? "text-white/90" : "text-gray-700"
                      }`}
                    >
                      Voice message
                    </span>
                  </div>
                  {fullUrl ? (
                    <VoiceMessagePlayer src={fullUrl} isMe={isMe} />
                  ) : (
                    <div
                      className={`h-10 w-[240px] max-w-full rounded-full flex items-center px-3 text-xs italic ${
                        isMe
                          ? "bg-blue-700/40 text-white/90"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      Preparing audio...
                    </div>
                  )}
                </div>
              ) : (
                <a
                  href={fullUrl || undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-2 p-2 rounded transition-colors cursor-pointer ${
                    isMe ? "hover:bg-blue-700" : "hover:bg-gray-100"
                  }`}
                  download
                >
                  <FiDownload
                    size={18}
                    className={`flex-shrink-0 ${
                      isMe ? "text-white" : "text-gray-600"
                    }`}
                  />
                  <div className="min-w-0">
                    <p
                      className={`font-medium truncate ${
                        isMe ? "text-white" : "text-gray-800"
                      }`}
                    >
                      {fileName.length > 25
                        ? `${fileName.substring(0, 22)}...${fileExtension}`
                        : fileName}
                    </p>
                    <p
                      className={`text-xs capitalize ${
                        isMe ? "text-blue-200" : "text-gray-500"
                      }`}
                    >
                      {fileExtension} File
                    </p>
                  </div>
                </a>
              )}

              {isSending && (
                <p
                  className={`text-xs mt-1 italic ${
                    isMe ? "text-white/80" : "text-gray-500"
                  }`}
                >
                  Sending...
                </p>
              )}
            </div>
          )}

          {message.text && (
            <p className={`whitespace-pre-wrap ${attachment ? "mt-1" : ""}`}>
              <LinkifiedText text={message.text} isMe={isMe} />
            </p>
          )}
        </div>

        <p className={`mt-1 text-xs text-gray-400 ${isMe ? "mr-1" : "ml-1"}`}>
          {message.time}
        </p>
      </div>
    </div>
  );
};

const ChatSkeleton = () => (
  <div className="flex-1 p-4 space-y-4 overflow-y-auto animate-pulse">
    {/* Incoming message */}
    <div className="flex items-start gap-2.5 max-w-sm">
      <div className="w-8 h-8 rounded-full bg-gray-200 flex-shrink-0" />
      <div className="space-y-1.5 flex-1">
        <div className="h-9 bg-gray-200 rounded-2xl rounded-tl-none w-48" />
        <div className="h-2 bg-gray-200 rounded w-12 ml-1" />
      </div>
    </div>

    {/* Outgoing message */}
    <div className="flex items-end justify-end flex-col ml-auto max-w-xs space-y-1.5">
      <div className="h-9 bg-blue-100 rounded-2xl rounded-br-none w-56" />
      <div className="h-2 bg-gray-200 rounded w-10 mr-1" />
    </div>

    {/* Incoming image attachment skeleton */}
    <div className="flex items-start gap-2.5 max-w-sm">
      <div className="w-8 h-8 rounded-full bg-gray-200 flex-shrink-0" />
      <div className="space-y-1.5">
        <div className="h-36 w-52 bg-gray-200 rounded-2xl rounded-tl-none" />
        <div className="h-2 bg-gray-200 rounded w-12 ml-1" />
      </div>
    </div>

    {/* Outgoing short message */}
    <div className="flex items-end justify-end flex-col ml-auto max-w-xs space-y-1.5">
      <div className="h-9 bg-blue-100 rounded-2xl rounded-br-none w-36" />
      <div className="h-2 bg-gray-200 rounded w-10 mr-1" />
    </div>
  </div>
);

export default function ChatMessages({
  messages,
  bottomRef,
  isLoading,
  selectedUser,
  oppositeUser,
}) {
  const { user } = useSelector((state) => state.auth);
  const currentUserId = user?._id;
  const [previewImage, setPreviewImage] = useState(null);

  // Prefer the opposite user resolved by the backend (messages API), which is
  // always the real other participant. Fall back to the conversation object.
  const fallbackUser =
    selectedUser?.otherUser?.roleId ||
    selectedUser?.otherUser ||
    selectedUser?.users?.[0]?.roleId ||
    null;

  // UserAvatar resolves relative paths/{ url } objects and ignores the default
  // placeholder image, showing initials instead.
  const displayUserImage =
    oppositeUser?.userImage || fallbackUser?.profileImage || null;

  const displayName =
    oppositeUser?.userName || fallbackUser?.name || fallbackUser?.userName || "";

  if (isLoading) {
    return <ChatSkeleton />;
  }

  if (!messages || messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-4 gap-2 text-gray-400/80 select-none">
        <span className="text-3xl">💬</span>
        <p className="text-sm">No messages yet. Say hello!</p>
      </div>
    );
  }

  return (
    <>
      <div className="flex-1 overflow-y-auto p-4 space-y-1 bg-gray-50">
        {messages?.map((message) => {
          const senderId =
            typeof message.sender === "string"
              ? message.sender
              : message?.sender?._id ||
                message?.sender?.id ||
                message?.sender?.userId;
          const isMe = Boolean(
            message?.isOptimistic ||
              (currentUserId &&
                senderId &&
                String(senderId) === String(currentUserId)),
          );

          return (
            <MessageBubble
              key={message._id}
              message={message}
              isMe={isMe}
              displayUserImage={displayUserImage}
              displayName={displayName}
              onPreviewImage={setPreviewImage}
            />
          );
        })}
        <div ref={bottomRef} className="pt-1" />
      </div>

      {/* Lightbox Modal: Same-tab full view with Back, Cross, Open-in-new-tab, Download */}
      <ImageLightboxModal
        isOpen={Boolean(previewImage)}
        onClose={() => setPreviewImage(null)}
        src={previewImage?.src}
        alt={previewImage?.alt}
        fileName={previewImage?.fileName}
      />
    </>
  );
}
