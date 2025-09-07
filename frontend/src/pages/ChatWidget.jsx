
import React, { useMemo, useRef, useState, useEffect } from "react";
import { Box, IconButton, Paper, TextField, Typography, Chip, Divider, CircularProgress, Alert, Button } from "@mui/material";
import ChatIcon from "@mui/icons-material/Chat";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import { v4 as uuidv4 } from "uuid";
import { sendChat } from "../utils/chatApi";
import { useNavigate } from "react-router-dom";

export default function ChatWidget() {
  const navigate = useNavigate();

  const uid = useMemo(() => localStorage.getItem("uid") || "", []);
  const authed = !!localStorage.getItem("idToken");

  // Per-user storage key so histories don't mix
  const storageKey = useMemo(() => (uid ? `gl_chat_msgs_${uid}` : `gl_chat_msgs_guest`), [uid]);

  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const [msgs, setMsgs] = useState(() => {
    const saved = localStorage.getItem(storageKey);
    return saved ? JSON.parse(saved) : [];
  });

  const sessionId = useMemo(() => {
    let sid = localStorage.getItem("gl_chat_sid");
    if (!sid) { sid = uuidv4(); localStorage.setItem("gl_chat_sid", sid); }
    return sid;
  }, []);

  const bottomRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(msgs));
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, open, storageKey]);

  const ask = async (message) => {
    if (!message?.trim() || !authed) return;
    const userBubble = { role: "user", text: message, ts: Date.now() };
    setMsgs((m) => [...m, userBubble]);
    setText("");
    setBusy(true);
    try {
      const data = await sendChat(message, sessionId);
      const assistantBubble = { role: "assistant", text: data.reply, suggestions: data.suggestions || [], ts: Date.now() };
      setMsgs((m) => [...m, assistantBubble]);
    } catch (e) {
      setMsgs((m) => [...m, { role: "assistant", text: "Sorry, I couldn’t reach the server.", ts: Date.now(), error: true }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {/* Floating launcher */}
      <Box sx={{ position: "fixed", bottom: 24, right: 24, zIndex: 2000 }}>
        {!open ? (
          <IconButton
            size="large"
            onClick={() => setOpen(true)}
            sx={{ bgcolor: "primary.main", color: "primary.contrastText", "&:hover": { bgcolor: "primary.dark" }, boxShadow: 3 }}
          >
            <ChatIcon />
          </IconButton>
        ) : null}
      </Box>

      {/* Panel */}
      {open && (
        <Paper elevation={6}
          sx={{
            position: "fixed", bottom: 24, right: 24, width: 360, height: 520, p: 1.5, display: "flex", flexDirection: "column",
            borderRadius: 3, zIndex: 2100
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
            <Typography variant="subtitle1" fontWeight={700}>GreenLens Assistant</Typography>
            <IconButton onClick={() => setOpen(false)}><CloseIcon /></IconButton>
          </Box>
          <Divider />

          {/* Gate: show login prompt if not authenticated */}
          {!authed ? (
            <Box sx={{ p: 2, display: "grid", gap: 1 }}>
              <Alert severity="info">Please log in to use the chat assistant.</Alert>
              <Button variant="contained" onClick={() => navigate("/login")}>Go to Login</Button>
            </Box>
          ) : (
            <>
              {/* Messages */}
              <Box sx={{ flex: 1, overflowY: "auto", mt: 1.5, pr: 0.5 }}>
                {msgs.map((m, i) => (
                  <Box key={i} sx={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", mb: 1 }}>
                    <Box sx={{
                      maxWidth: "80%",
                      px: 1.25, py: 1,
                      borderRadius: 2,
                      bgcolor: m.role === "user" ? "primary.main" : (m.error ? "error.light" : "grey.100"),
                      color: m.role === "user" ? "primary.contrastText" : "text.primary",
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word"
                    }}>
                      <Typography variant="body2">{m.text}</Typography>
                      {m.suggestions?.length ? (
                        <Box sx={{ mt: 1, display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                          {m.suggestions.map((s, idx) => (
                            <Chip key={idx} size="small" label={s} variant="outlined" onClick={() => ask(s)} />
                          ))}
                        </Box>
                      ) : null}
                    </Box>
                  </Box>
                ))}
                {busy && (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                    <CircularProgress size={18} />
                    <Typography variant="caption">Thinking…</Typography>
                  </Box>
                )}
                <div ref={bottomRef} />
              </Box>

              {/* Input */}
              <Box sx={{ mt: 1, display: "flex", gap: 1 }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Type a message…"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(text); } }}
                />
                <IconButton disabled={busy || !text.trim()} onClick={() => ask(text)}>
                  <SendIcon />
                </IconButton>
              </Box>
            </>
          )}
        </Paper>
      )}
    </>
  );
}
