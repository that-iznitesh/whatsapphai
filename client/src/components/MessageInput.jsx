import { useRef, useState } from "react";
import api from "../api";
import { formatRecordingDuration } from "../utils/time";

// Strips emoji characters from typed text (no emojis allowed in this app)
const stripEmojis = (str) =>
  str.replace(
    /([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF])/g,
    ""
  );

export default function MessageInput({ onSendText, onSendMedia }) {
  const [text, setText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const fileInputRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const cancelledRef = useRef(false);

  const send = () => {
    const clean = stripEmojis(text).trim();
    if (!clean) return;
    onSendText(clean);
    setText("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const handleFilePick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.post("/messages/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
       onSendMedia({ type: res.data.type, mediaUrl: res.data.url });
        } catch (err) {
      console.error(err);
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const startRecording = async () => {
    try {
      cancelledRef.current = false;
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        clearInterval(timerRef.current);
        const duration = recordSeconds;
        setRecordSeconds(0);

        if (cancelledRef.current || chunksRef.current.length === 0) return;

        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        if (blob.size < 500) return; // too short / accidental tap

        setUploading(true);
        try {
          const formData = new FormData();
          formData.append("file", blob, "voice-note.webm");
          const res = await api.post("/messages/upload", formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });
          onSendMedia({ type: "audio", mediaUrl: res.data.url, duration });
        } catch (err) {
          console.error(err);
          alert("Voice note upload failed");
        } finally {
          setUploading(false);
        }
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setRecording(true);
      setRecordSeconds(0);
      timerRef.current = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    } catch (err) {
      console.error(err);
      alert("Microphone access is required to record a voice note");
    }
  };

  const stopRecording = (cancel = false) => {
    cancelledRef.current = cancel;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  };

  return (
    <div className="bg-[#f0f2f5] px-3 py-2 flex items-center gap-2 border-t border-gray-200">
       <input
        type="file"
        accept="image/*,video/*"
        ref={fileInputRef}
        className="hidden"
        onChange={handleFilePick}
      />

      {recording ? (
        <div className="flex-1 flex items-center gap-2 bg-white rounded-full px-4 py-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
          <span className="text-sm text-gray-600">
            Recording... {formatRecordingDuration(recordSeconds)}
          </span>
          <span className="text-xs text-gray-400 ml-auto">Release to send</span>
        </div>
      ) : (
        <>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="text-gray-500 hover:text-gray-700 shrink-0"
            aria-label="Attach image"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6H10v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6h-1.5z" />
            </svg>
          </button>

<input
            className="flex-1 rounded-full px-4 py-2.5 bg-white outline-none text-[15px]"
            placeholder={uploading ? "Uploading..." : "Type a message"}
            value={text}
            disabled={uploading}
            onChange={(e) => setText(stripEmojis(e.target.value))}
            onKeyDown={handleKeyDown}
            onFocus={(e) => e.target.removeAttribute("readOnly")}
            onBlur={(e) => e.target.setAttribute("readOnly", "true")}
            readOnly
            type="text"
            name={`msg-${Date.now()}`}
            id={`msg-field-no-autofill`}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="sentences"
            spellCheck="false"
            data-lpignore="true"
            data-form-type="other"
          />
        </>
      )}

      {text.trim() && !recording ? (
        <button
          onClick={send}
          className="w-10 h-10 rounded-full bg-[#008069] text-white flex items-center justify-center shrink-0"
          aria-label="Send"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M2 21l21-9L2 3v7l15 2-15 2z" />
          </svg>
        </button>
      ) : (
        <button
          onMouseDown={startRecording}
          onMouseUp={() => stopRecording(false)}
          onMouseLeave={() => recording && stopRecording(true)}
          onTouchStart={(e) => {
            e.preventDefault();
            startRecording();
          }}
          onTouchEnd={(e) => {
            e.preventDefault();
            stopRecording(false);
          }}
          disabled={uploading}
          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 select-none transition ${
            recording ? "bg-red-500 text-white scale-110" : "bg-[#008069] text-white"
          }`}
          aria-label="Hold to record voice note"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z" />
          </svg>
        </button>
      )}
    </div>
  );
}
