import { useEffect, useMemo } from "react";
import { FiMic, FiPaperclip, FiSend, FiTrash2, FiX } from "react-icons/fi";

const formatDuration = (totalSeconds) => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
};

export const ChatInput = ({
  message,
  handleInputChange,
  handleKeyDown,
  handleSend,
  inputRef,
  handleAttachClick,
  fileInputRef,
  handleFileSelect,
  fileToUpload,
  onRemoveFile,
  isRecording,
  recordingTime,
  onStartRecording,
  onStopRecording,
  onCancelRecording,
}) => {
  const hasContent = Boolean(message.trim() || fileToUpload);
  const isAudioFile = fileToUpload?.type?.startsWith("audio/");

  // Object URL for previewing a recorded voice message before sending.
  const audioPreviewUrl = useMemo(
    () =>
      isAudioFile && fileToUpload ? URL.createObjectURL(fileToUpload) : null,
    [fileToUpload, isAudioFile],
  );

  useEffect(() => {
    return () => {
      if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
    };
  }, [audioPreviewUrl]);

  return (
    <div className="border-t bg-white flex-shrink-0">
      {/* File Preview Banner */}
      {fileToUpload && (
        <div className="px-3 py-2 border-b bg-blue-50 flex items-center justify-between">
          {isAudioFile ? (
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <FiMic size={16} className="text-blue-600 flex-shrink-0" />
              <span className="text-sm text-gray-700 flex-shrink-0">
                Voice message
              </span>
              {audioPreviewUrl && (
                <audio
                  controls
                  src={audioPreviewUrl}
                  className="h-8 max-w-[220px]"
                />
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <FiPaperclip size={16} className="text-blue-600 flex-shrink-0" />
              <span className="text-sm text-gray-700 truncate">
                {fileToUpload.name}
              </span>
              <span className="text-xs text-gray-500 flex-shrink-0">
                ({(fileToUpload.size / 1024).toFixed(1)} KB)
              </span>
            </div>
          )}
          <button
            onClick={onRemoveFile}
            className="p-1 hover:bg-blue-100 rounded-full transition-colors ml-2"
            aria-label="Remove file"
          >
            <FiX size={16} className="text-gray-600" />
          </button>
        </div>
      )}

      {/* Input Area */}
      <div className="p-3 flex items-end gap-2">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          className="hidden"
          aria-label="File attachment input"
        />

        {isRecording ? (
          /* Recording bar */
          <div className="flex-1 flex items-center justify-between gap-3 border rounded-2xl px-4 py-2 bg-red-50 min-h-[40px]">
            <div className="flex items-center gap-2 text-red-600">
              <span className="w-3 h-3 rounded-full bg-red-600 animate-pulse" />
              <span className="font-medium tabular-nums">
                {formatDuration(recordingTime)}
              </span>
              <span className="text-sm text-red-500">Recording...</span>
            </div>
            <button
              onClick={onCancelRecording}
              className="p-1.5 text-red-600 hover:bg-red-100 rounded-full transition-colors"
              aria-label="Cancel recording"
            >
              <FiTrash2 size={18} />
            </button>
          </div>
        ) : (
          <>
            {/* Attach Button */}
            <button
              onClick={handleAttachClick}
              className="p-2 text-gray-500 hover:text-blue-600 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0"
              aria-label="Attach file"
            >
              <FiPaperclip size={20} />
            </button>

            {/* Textarea Input — explicit text/bg/caret and 16px font so mobile Chrome never hides typed text or auto-zooms */}
            <textarea
              ref={inputRef}
              rows={1}
              placeholder="Type a message..."
              value={message}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              className="flex-1 border border-gray-200 rounded-2xl px-4 py-2 resize-none outline-none focus:ring-2 focus:ring-blue-400 min-h-[40px] max-h-[150px] overflow-y-auto transition-shadow bg-white placeholder:text-gray-400 leading-relaxed text-base"
              aria-label="Message input"
              style={{
                color: "#111827",
                WebkitTextFillColor: "#111827",
                caretColor: "#111827",
                fontSize: "16px",
              }}
            />
          </>
        )}

        {/* Right-side action button */}
        {isRecording ? (
          <button
            onClick={onStopRecording}
            className="p-3 rounded-full bg-red-600 text-white hover:bg-red-700 active:scale-95 transition-all flex-shrink-0"
            aria-label="Finish recording"
          >
            <FiSend size={18} />
          </button>
        ) : hasContent ? (
          <button
            onClick={handleSend}
            className="p-3 rounded-full bg-blue-600 text-white hover:bg-blue-700 active:scale-95 transition-all flex-shrink-0"
            aria-label="Send message"
          >
            <FiSend size={18} />
          </button>
        ) : (
          <button
            onClick={onStartRecording}
            className="p-3 rounded-full bg-blue-600 text-white hover:bg-blue-700 active:scale-95 transition-all flex-shrink-0"
            aria-label="Record voice message"
          >
            <FiMic size={18} />
          </button>
        )}
      </div>
    </div>
  );
};
