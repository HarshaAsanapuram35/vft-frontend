import React, { useEffect, useState } from "react";
import Chat from "./components/Chat";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export default function App(){
  const [sessionId, setSessionId] = useState(localStorage.getItem("sessionId") || null);

  useEffect(() => {
    if (!sessionId) {
      fetch(`${API_BASE}/api/session`, { method: "POST" })
        .then(r => r.json())
        .then(d => {
          setSessionId(d.sessionId);
          localStorage.setItem("sessionId", d.sessionId);
        });
    }
  }, []);

  if (!sessionId) return <div>Creating session...</div>;
  return <div className="app">
    <h1>Voosh News Chat (RAG demo)</h1>
    <Chat apiBase={API_BASE} sessionId={sessionId} />
  </div>;
}

