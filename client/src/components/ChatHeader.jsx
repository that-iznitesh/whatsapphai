import { useState, useRef, useEffect } from "react";
import { formatLastSeen } from "../utils/time";

export default function ChatHeader({
  otherUser,
  presence,
  onLogout,
  onDeleteAll,
  selectMode,
  onEnterSelectMode,
  onExitSelectMode,
  selectedCount,
  onDeleteSelected,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (selectMode) {
    return (
      <div className="flex items-center justify-between bg-[#008069] text-white px-4 py-3 shadow-md z-20">
        <div className="flex items-center gap-4">
          <button onClick={onExitSelectMode} aria-label="Cancel selection">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
            </svg>
          </button>
          <span className="font-medium">{selectedCount} selected</span>
        </div>
        <button
          onClick={onDeleteSelected}
          disabled={selectedCount === 0}
          aria-label="Delete selected"
          className="disabled:opacity-40"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between bg-[#008069] text-white px-3 py-2.5 shadow-md z-20 relative">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-semibold uppercase">
          {otherUser?.name?.[0] || "?"}
        </div>
        <div>
          <p className="font-medium leading-tight">{otherUser?.name}</p>
          <p className="text-xs text-white/80 leading-tight">
            {formatLastSeen(presence?.isOnline, presence?.lastSeen)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-5 relative" ref={menuRef}>
        <button onClick={onLogout} aria-label="Logout" title="Logout">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17 7l-1.41 1.41L17.17 10H9v2h8.17l-1.58 1.59L17 15l4-4zM5 5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7v-2H5V5z" />
          </svg>
        </button>

        <button onClick={() => setMenuOpen((v) => !v)} aria-label="More options">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" />
          </svg>
        </button>

        {/* {menuOpen && (
          <div className="absolute right-0 top-9 bg-white text-gray-800 rounded-lg shadow-xl w-52 py-1 text-sm">
            <button
              className="w-full text-left px-4 py-2.5 hover:bg-gray-100"
              onClick={() => {
                setMenuOpen(false);
                onEnterSelectMode();
              }}
            >
              Select chats to delete
            </button>
            <button
              className="w-full text-left px-4 py-2.5 hover:bg-gray-100 text-red-600"
              onClick={() => {
                setMenuOpen(false);
                onDeleteAll();
              }}
            >
              Delete all chats
            </button>
          </div>
        )} */}
        {menuOpen && (
          <div className="absolute right-0 top-9 bg-white text-gray-800 rounded-lg shadow-xl w-52 py-1 text-sm">
            <button
              className="w-full text-left px-4 py-2.5 hover:bg-gray-100 text-red-600"
              onClick={() => {
                setMenuOpen(false);
                onDeleteAll();
              }}
            >
              Delete all chats
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
