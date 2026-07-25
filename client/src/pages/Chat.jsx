import { useEffect, useRef, useState, useCallback } from "react";
import api from "../api";
import { connectSocket, getSocket, disconnectSocket } from "../socket";
import ChatHeader from "../components/ChatHeader";
import MessageBubble from "../components/MessageBubble";
import MessageInput from "../components/MessageInput";

export default function Chat({ user, otherUser, token, onLogout }) {
  const [messages, setMessages] = useState([]);
  const [presence, setPresence] = useState({ isOnline: false, lastSeen: null });
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());
const bottomRef = useRef(null);
  const socketRef = useRef(null);
  const scrollContainerRef = useRef(null);
  // ---- initial load: history + other user's presence ----
  useEffect(() => {
    (async () => {
      try {
        const [historyRes, statusRes] = await Promise.all([
          api.get("/messages"),
          api.get("/messages/other-status"),
        ]);
        setMessages(historyRes.data);
        setPresence({ isOnline: statusRes.data.isOnline, lastSeen: statusRes.data.lastSeen });
      } catch (err) {
        console.error(err);
      }
    })();
  }, []);

  // ---- socket connection + listeners ----
  useEffect(() => {
    const socket = connectSocket(token);
    socketRef.current = socket;

    socket.on("receive-message", (message) => {
      setMessages((prev) => [...prev, message]);
    });

    socket.on("messages-seen", ({ messageIds }) => {
      setMessages((prev) =>
        prev.map((m) => (messageIds.includes(m._id) ? { ...m, status: "seen" } : m))
      );
    });

    socket.on("all-deleted", () => {
      setMessages([]);
    });

    socket.on("messages-deleted", ({ ids }) => {
      setMessages((prev) => prev.filter((m) => !ids.includes(m._id)));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        ids.forEach((id) => next.delete(id));
        return next;
      });
    });

    socket.on("presence-update", (data) => {
      if (data.username === otherUser.username) {
        setPresence({ isOnline: data.isOnline, lastSeen: data.lastSeen });
      }
    });

    return () => {
      socket.off("receive-message");
      socket.off("messages-seen");
      socket.off("all-deleted");
      socket.off("messages-deleted");
      socket.off("presence-update");
    };
  }, [token, otherUser.username]);

// ---- auto-scroll to bottom on new messages ----
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  // ---- keep input above the mobile keyboard when it opens ----
  useEffect(() => {
    if (!window.visualViewport) return;
    const vv = window.visualViewport;
    const onResize = () => {
      // when the keyboard opens, visualViewport height shrinks —
      // scroll the chat to bottom so the input + latest message stay visible above it
      requestAnimationFrame(() => {
        bottomRef.current?.scrollIntoView({ behavior: "auto", block: "end" });
      });
    };
    vv.addEventListener("resize", onResize);
    return () => vv.removeEventListener("resize", onResize);
  }, []);

  // ---- mark incoming messages as seen while the chat is open/focused ----
  useEffect(() => {
    const unseenFromOther = messages.filter(
      (m) => m.sender === otherUser.username && m.status !== "seen"
    );
    if (unseenFromOther.length > 0 && document.hasFocus()) {
      getSocket()?.emit("mark-seen", { messageIds: unseenFromOther.map((m) => m._id) });
    }
  }, [messages, otherUser.username]);

  useEffect(() => {
    const onFocus = () => {
      const unseen = messages.filter(
        (m) => m.sender === otherUser.username && m.status !== "seen"
      );
      if (unseen.length > 0) {
        getSocket()?.emit("mark-seen", { messageIds: unseen.map((m) => m._id) });
      }
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [messages, otherUser.username]);

  const sendText = useCallback((text) => {
    getSocket()?.emit("send-message", { type: "text", text });
  }, []);

  const sendMedia = useCallback(({ type, mediaUrl, duration }) => {
    getSocket()?.emit("send-message", { type, mediaUrl, duration });
  }, []);

  const handleLogout = () => {
    disconnectSocket();
    localStorage.removeItem("chat_token");
    localStorage.removeItem("chat_user");
    localStorage.removeItem("chat_other_user");
    onLogout();
  };

  const handleDeleteAll = () => {
    if (window.confirm("Delete all chats? This can't be undone for either of you.")) {
      getSocket()?.emit("delete-all");
    }
  };

const handleLongPressMessage = (id) => {
    setSelectMode(true);
    setSelectedIds(new Set([id]));
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDeleteSelected = () => {
    if (selectedIds.size === 0) return;
    getSocket()?.emit("delete-messages", { ids: Array.from(selectedIds) });
    setSelectedIds(new Set());
    setSelectMode(false);
  };

return (
    <div className="h-dvh w-full flex flex-col bg-[#efeae2] overflow-hidden">
      <ChatHeader
        otherUser={otherUser}
        presence={presence}
        onLogout={handleLogout}
        onDeleteAll={handleDeleteAll}
        selectMode={selectMode}
        onEnterSelectMode={() => setSelectMode(true)}
        onExitSelectMode={() => {
          setSelectMode(false);
          setSelectedIds(new Set());
        }}
        selectedCount={selectedIds.size}
        onDeleteSelected={handleDeleteSelected}
      />

<div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar py-3 min-w-0"
      >
        {messages.length === 0 && (
          <p className="text-center text-gray-400 text-sm mt-10">No messages yet. Say hi!</p>
        )}
        {messages.map((m) => (
          <MessageBubble
            key={m._id}
            message={m}
            isOwn={m.sender === user.username}
            selectMode={selectMode}
            selected={selectedIds.has(m._id)}
            onToggleSelect={toggleSelect}
            onLongPress={handleLongPressMessage}
          />
        ))}
        <div ref={bottomRef} />
      </div>

      <MessageInput onSendText={sendText} onSendMedia={sendMedia} />
    </div>
  );
}
