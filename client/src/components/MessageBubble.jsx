import { useRef } from "react";
import { formatMessageTime, formatRecordingDuration } from "../utils/time";

function Ticks({ status }) {
  const isSeen = status === "seen";
  return (
    <svg
      width="16"
      height="11"
      viewBox="0 0 16 11"
      className={isSeen ? "text-[#53bdeb]" : "text-white/70"}
      fill="none"
    >
      <path
        d="M1 5.5 4 8.5 9.5 1.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 5.5 9.5 8.5 15 1.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// export default function MessageBubble({ message, isOwn, selectMode, selected, onToggleSelect }) {
//   const bubbleColor = isOwn ? "bg-[#d9fdd3]" : "bg-white";
export default function MessageBubble({ message, isOwn, selectMode, selected, onToggleSelect, onLongPress }) {
  const bubbleColor = isOwn ? "bg-[#d9fdd3]" : "bg-white";
  const pressTimer = useRef(null);

  const handlePressStart = () => {
    if (selectMode) return;
    pressTimer.current = setTimeout(() => onLongPress(message._id), 500);
  };
  const handlePressEnd = () => {
    if (pressTimer.current) {
      clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
  };


  return (
    // <div
    //   className={`flex ${isOwn ? "justify-end" : "justify-start"} px-3 mb-1.5`}
    //   onClick={() => selectMode && onToggleSelect(message._id)}
    // >
    <div
      className={`flex ${isOwn ? "justify-end" : "justify-start"} px-3 mb-1.5`}
      onClick={() => selectMode && onToggleSelect(message._id)}
      onMouseDown={handlePressStart}
      onMouseUp={handlePressEnd}
      onMouseLeave={handlePressEnd}
      onTouchStart={handlePressStart}
      onTouchEnd={handlePressEnd}
    >
<div className={`flex items-center gap-2 max-w-[88%] sm:max-w-[78%] min-w-0 ${isOwn ? "flex-row-reverse" : ""}`}>
        {selectMode && (
          <input
            type="checkbox"
            readOnly
            checked={!!selected}
            className="w-4 h-4 accent-[#008069] cursor-pointer"
          />
        )}

<div
          className={`${bubbleColor} rounded-lg px-2.5 py-1.5 shadow-sm relative min-w-0 max-w-full ${
            selectMode ? "cursor-pointer" : ""
          }`}
        >
{message.type === "text" && (
            <p className="text-[15px] text-gray-800 whitespace-pre-wrap break-all pr-12 pb-3">
              {message.text}
            </p>
          )}

          {/* {message.type === "image" && (
            <img
              src={message.mediaUrl}
              alt="attachment"
              className="rounded-md max-w-[240px] max-h-[300px] object-cover mb-1"
            />
          )} */}
    {message.type === "image" && (
            <img
              src={message.mediaUrl}
              alt="attachment"
              className="rounded-md w-full max-w-[65vw] sm:max-w-[240px] max-h-[300px] object-cover mb-1"
            />
          )}

          {message.type === "video" && (
            <video
              src={message.mediaUrl}
              controls
              className="rounded-md w-full max-w-[65vw] sm:max-w-[260px] max-h-[320px] mb-1"
            />
          )}

          {message.type === "audio" && (
            <div className="flex items-center gap-2 py-1 pr-10 w-[60vw] max-w-[220px] sm:w-[200px]">
              <audio controls src={message.mediaUrl} className="h-9 w-full" />
              {message.duration ? (
                <span className="text-xs text-gray-500">
                  {formatRecordingDuration(message.duration)}
                </span>
              ) : null}
            </div>
          )}

          <span className="absolute bottom-1 right-2 flex items-center gap-1 text-[11px] text-gray-500">
            {formatMessageTime(message.createdAt)}
            {isOwn && <Ticks status={message.status} />}
          </span>
        </div>
      </div>
    </div>
  );
}
