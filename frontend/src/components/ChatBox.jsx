import { useState, useRef, useEffect } from "react";
import { Button, TextField } from "@mui/material";
import { askQuestion } from "../api";

export default function ChatBox() {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);

  const handleAsk = async () => {
    if (!query) return;

    // Add user message
    setMessages((prev) => [...prev, { type: "user", text: query }]);
    setQuery("");

    // Get AI answer
    const res = await askQuestion(query);

    // Add AI message
    setMessages((prev) => [...prev, { type: "ai", text: res }]);
  };

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Messages container */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "10px",
        }}
      >
        {messages.map((msg, index) => (
          <div
            key={index}
            style={{
              marginBottom: "10px",
              alignSelf: msg.type === "user" ? "flex-end" : "flex-start",
              backgroundColor: msg.type === "user" ? "#007bff" : "#333",
              color: "#fff",
              padding: "10px",
              borderRadius: "10px",
              maxWidth: "70%",
              wordBreak: "break-word",
            }}
          >
            {msg.text}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input bar */}
      <div style={{ display: "flex", padding: "10px", borderTop: "1px solid #555" }}>
        <TextField
          placeholder="Ask a question..."
          variant="outlined"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          fullWidth
          size="small"
          sx={{
            "& .MuiInputBase-root": {
              color: "#fff",
              backgroundColor: "#2a2a2a",
            },
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "#555",
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: "#777",
            },
          }}
        />
        <Button
          variant="contained"
          onClick={handleAsk}
          sx={{ marginLeft: "10px" }}
        >
          Ask
        </Button>
      </div>
    </div>
  );
}
