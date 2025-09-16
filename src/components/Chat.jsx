import React, { useEffect, useState } from "react";

export default function Chat({ apiBase, sessionId }) {
  const [history, setHistory] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${apiBase}/api/session/${sessionId}/history`)
      .then(r => r.json())
      .then(d => setHistory(d.history || []));
  }, [sessionId]);

  async function send() {
    if (!input.trim()) return;
    const q = input; setInput("");
    // optimistic update
    setHistory(h => [...h, { role: "user", text: q }]);
    setLoading(true);
    try {
      const r = await fetch(`${apiBase}/api/query`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sessionId, question: q })
      });
      const j = await r.json();
      const answer = j.answer || "(no answer)";
      // typed-out effect
      let cur = "";
      setHistory(h => [...h, { role: "assistant", text: cur }]);
      for (let i = 0; i <= answer.length; i++) {
        cur = answer.slice(0, i);
        setHistory(h => {
          // replace last assistant message
          const copy = [...h];
          let lastIdx = -1;
          for (let idx = copy.length - 1; idx >= 0; idx--) {
            if (copy[idx].role === "assistant") { lastIdx = idx; break; }
          }
          if (lastIdx >= 0) copy[lastIdx] = { role: "assistant", text: cur };
          return copy;
        });
        await new Promise(r => setTimeout(r, 6)); // speed: 6ms per char
      }
    } catch (err) {
      console.error(err);
      setHistory(h => [...h, { role: "assistant", text: "Error: " + err.message }]);
    } finally {
      setLoading(false);
    }
  }

  async function clearSession() {
    await fetch(`${apiBase}/api/session/${sessionId}/clear`, { method: "POST" });
    setHistory([]);
    localStorage.removeItem("sessionId");
    window.location.reload();
  }

  return (
    <div className="chat-container">
      <div className="chat-window">
        {history.map((m, i) => (
          <div key={i} className={`message ${m.role}`}>
            <div className="role">{m.role === "user" ? "You" : "Bot"}</div>
            <div className="text">{m.text}</div>
          </div>
        ))}
        {loading && <div className="message assistant">Bot is typing...</div>}
      </div>

      <div className="controls">
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} placeholder="Ask about recent news..." />
        <button onClick={send} disabled={loading}>Send</button>
        <button onClick={clearSession}>Reset Session</button>
      </div>
    </div>
  );
}

