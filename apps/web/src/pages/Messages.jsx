import { Send } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../services/api.js";
import { initials } from "../utils/format.js";

export function Messages() {
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState("");

  async function load() {
    try {
      const { data } = await api.get("/messages");
      setMessages(data.messages || []);
    } catch (err) {
      console.error("Load messages failed:", err);
      setMessages([]);
    }
  }

  async function send(e) {
    e.preventDefault();
    if (!body.trim()) return;

    try {
      await api.post("/messages", {
        body,
        context: "internal",
        channel: "chat",
      });
      setBody("");
      load();
    } catch (err) {
      console.error("Send message failed:", err);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div
      className="card"
      style={{ height: "100vh", maxHeight: "calc(100vh - 120px)" }}
    >
      <div className="card-head">
        <div>
          <h2>Team chat</h2>
          <p>Internal team collaboration</p>
        </div>
      </div>
      <div className="chat">
        <div className="message-list">
          {messages.length > 0 ? (
            messages.map((msg) => (
              <div className="message" key={msg.id}>
                <div className="msg-avatar">{initials(msg.sender?.name)}</div>
                <div className="msg-body">
                  <div className="msg-head">{msg.sender?.name || "Team"}</div>
                  <p>{msg.body}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="empty">
              <p>No messages yet. Start the conversation!</p>
            </div>
          )}
        </div>
        <form onSubmit={send} className="message-box">
          <input
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Message the team..."
          />
          <button className="btn-primary" type="submit" title="Send">
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}
