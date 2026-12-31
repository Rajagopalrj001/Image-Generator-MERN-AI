import React, { useState, useRef, useEffect } from "react";
import styled from "styled-components";
import SendRounded from "@mui/icons-material/SendRounded";
import AddRounded from "@mui/icons-material/AddRounded";
import ContentCopyRounded from "@mui/icons-material/ContentCopyRounded";
import CheckRounded from "@mui/icons-material/CheckRounded";
import RefreshRounded from "@mui/icons-material/RefreshRounded";
import { CircularProgress } from "@mui/material";
import { SendChatMessage } from "../api";

const QUICK_PROMPTS = [
  { label: "Summarize", text: "Summarize how diffusion models generate images in 4 bullet points." },
  { label: "Write Code", text: "Write a Python function to find the top 3 most frequent elements in a list, with a brief explanation." },
  { label: "Explain", text: "Explain REST APIs vs Serverless Functions in simple terms." },
  { label: "Rewrite text", text: "Rewrite this to sound crisp and professional: hey check out my free ai tool website." },
  { label: "Debug", text: "Why does CORS fail when calling localhost:9000 from localhost:3000, and how do I fix it?" },
];

const Wrap = styled.div`
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 100dvh;

  @media (max-width: 768px) {
    min-height: calc(100dvh - 122px);
  }
`;

const TopBar = styled.div`
  width: 100%;
  height: 60px;
  padding: 0 28px;
  border-bottom: 1px solid #e2e8f0;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(12px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  @media (max-width: 768px) {
    padding: 0 14px;
    height: 54px;
  }
`;

const LeftMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13.5px;
  color: #64748b;

  strong {
    color: #0f172a;
    font-weight: 700;
  }

  @media (max-width: 680px) {
    display: none;
  }
`;

const ModelBadge = styled.div`
  display: inline-flex;
  align-items: center;
  padding: 6px 14px;
  border-radius: 999px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  font-size: 12.5px;
  font-weight: 600;
  color: #0f172a;
`;

const NewChatBtn = styled.button`
  height: 34px;
  padding: 0 13px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #0f172a;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;

  &:hover {
    background: #f8fafc;
    border-color: #cbd5e1;
  }
`;

const Stream = styled.div`
  flex: 1;
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
  padding: clamp(16px, 3vw, 28px) clamp(12px, 3vw, 20px) 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const EmptyHero = styled.div`
  margin: auto 0;
  text-align: center;
  padding: 32px 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;

  h2 {
    margin: 0;
    font-size: 24px;
    font-weight: 800;
    color: #0f172a;
  }

  p {
    margin: 0;
    font-size: 14px;
    color: #64748b;
    max-width: 440px;
  }
`;

const UserBubble = styled.div`
  align-self: flex-end;
  max-width: 78%;
  background: #eef2f7;
  border: 1px solid #e2e8f0;
  border-radius: 16px 16px 4px 16px;
  padding: 12px 15px;
  color: #0f172a;
  font-size: 14px;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-word;
  overflow-wrap: anywhere;

  @media (max-width: 640px) {
    max-width: 88%;
    font-size: 13.5px;
  }
`;

const AssistantCard = styled.div`
  align-self: stretch;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  padding: clamp(14px, 2.5vw, 20px);
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.04);
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
`;

const AssistantHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;

  img {
    width: 28px;
    height: 28px;
    object-fit: contain;
  }

  strong {
    font-size: 13.5px;
    color: #0f172a;
  }

  span {
    padding: 2px 8px;
    border-radius: 999px;
    background: #fff7ed;
    color: #c2410c;
    font-size: 11px;
    font-weight: 600;
  }
`;

const MessageBody = styled.div`
  font-size: 14px;
  line-height: 1.65;
  color: #1e293b;
  display: flex;
  flex-direction: column;
  gap: 10px;

  p {
    margin: 0;
    white-space: pre-wrap;
  }
`;

const CodeBlock = styled.div`
  border-radius: 12px;
  overflow: hidden;
  background: #0f172a;
  color: #e2e8f0;
`;

const CodeHeader = styled.div`
  padding: 8px 14px;
  background: rgba(255, 255, 255, 0.05);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.5px;
  color: #94a3b8;
`;

const CopyBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 7px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.08);
  color: #f8fafc;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    background: rgba(255, 255, 255, 0.16);
  }
`;

const Pre = styled.pre`
  margin: 0;
  padding: 14px;
  overflow-x: auto;
  font-family: "Consolas", "Fira Code", monospace;
  font-size: 13px;
  line-height: 1.55;
`;

const CardFooter = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding-top: 4px;
`;

const FooterBtn = styled.button`
  height: 28px;
  padding: 0 9px;
  border-radius: 7px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #475569;
  font-family: inherit;
  font-size: 11.5px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;

  &:hover {
    color: #0f172a;
    border-color: #cbd5e1;
  }
`;

const BottomDock = styled.div`
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
  padding: 0 clamp(12px, 3vw, 20px) 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const PromptChips = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;

  @media (max-width: 640px) {
    justify-content: flex-start;
    flex-wrap: nowrap;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    padding-bottom: 2px;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }

    & > * {
      flex-shrink: 0;
    }
  }
`;

const Chip = styled.button`
  height: 30px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #334155;
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    border-color: #f97316;
    color: #ea580c;
  }
`;

const InputForm = styled.form`
  display: flex;
  align-items: center;
  gap: 10px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 8px 10px 8px 16px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.06);

  &:focus-within {
    border-color: #f97316;
  }

  input {
    flex: 1;
    border: none;
    outline: none;
    background: transparent;
    color: #0f172a;
    font-family: inherit;
    font-size: 14px;

    &::placeholder {
      color: #94a3b8;
    }
  }
`;

const SendBtn = styled.button`
  width: 38px;
  height: 38px;
  border-radius: 10px;
  border: none;
  background: linear-gradient(135deg, #f97316 0%, #fb7185 100%);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;

const parseMessageParts = (text) => {
  const parts = [];
  const regex = /```(\w*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: "text", content: text.slice(lastIndex, match.index).trim() });
    }
    parts.push({ type: "code", lang: match[1] || "code", content: match[2].trimEnd() });
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push({ type: "text", content: text.slice(lastIndex).trim() });
  }
  return parts.filter((p) => p.content);
};

const ChatPage = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const copyText = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(""), 1500);
  };

  const sendPrompt = async (customText) => {
    const text = (customText ?? input).trim();
    if (!text || loading) return;

    const nextMessages = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const res = await SendChatMessage({ messages: nextMessages });
      const reply = res?.data?.reply;
      if (!reply) throw new Error("Empty response from AI");
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to reach AI model"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = async () => {
    if (loading || messages.length === 0) return;
    const lastUserIdx = [...messages]
      .reverse()
      .findIndex((m) => m.role === "user");
    if (lastUserIdx === -1) return;
    const cutIndex = messages.length - 1 - lastUserIdx;
    const history = messages.slice(0, cutIndex + 1);
    setMessages(history);
    setLoading(true);
    setError("");
    try {
      const res = await SendChatMessage({ messages: history });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res?.data?.reply || "" },
      ]);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Failed to regenerate");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Wrap>
      <TopBar>
        <LeftMeta>
          <strong>ZeroKey Studio</strong>
          <span>/</span>
          <span>AI Chat</span>
        </LeftMeta>
        <ModelBadge>GPT-OSS 120B</ModelBadge>
        <NewChatBtn
          type="button"
          onClick={() => {
            setMessages([]);
            setError("");
          }}
        >
          <AddRounded style={{ fontSize: 16 }} />
          New Chat
        </NewChatBtn>
      </TopBar>

      <Stream>
        {messages.length === 0 && !loading && (
          <EmptyHero>
            <img
              src="/zerokey.png"
              alt="ZeroKey Studio"
              style={{ width: 60, height: 60 }}
            />
            <h2>AI Chat</h2>
            <p>
              Ask a question, write code, or pick one of the quick prompts below.
            </p>
          </EmptyHero>
        )}

        {messages.map((msg, idx) =>
          msg.role === "user" ? (
            <UserBubble key={idx}>{msg.content}</UserBubble>
          ) : (
            <AssistantCard key={idx}>
              <AssistantHeader>
                <img src="/zerokey.png" alt="ZeroKey AI" />
                <strong>ZeroKey AI</strong>
                <span>GPT-OSS 120B</span>
              </AssistantHeader>
              <MessageBody>
                {parseMessageParts(msg.content).map((part, pIdx) =>
                  part.type === "code" ? (
                    <CodeBlock key={pIdx}>
                      <CodeHeader>
                        <span>{part.lang}</span>
                        <CopyBtn
                          type="button"
                          onClick={() => copyText(`${idx}-${pIdx}`, part.content)}
                        >
                          {copiedId === `${idx}-${pIdx}` ? (
                            <CheckRounded style={{ fontSize: 14 }} />
                          ) : (
                            <ContentCopyRounded style={{ fontSize: 14 }} />
                          )}
                          {copiedId === `${idx}-${pIdx}` ? "Copied" : "Copy"}
                        </CopyBtn>
                      </CodeHeader>
                      <Pre>
                        <code>{part.content}</code>
                      </Pre>
                    </CodeBlock>
                  ) : (
                    <p key={pIdx}>{part.content}</p>
                  )
                )}
              </MessageBody>
              <CardFooter>
                <FooterBtn
                  type="button"
                  onClick={() => copyText(`msg-${idx}`, msg.content)}
                >
                  {copiedId === `msg-${idx}` ? (
                    <CheckRounded style={{ fontSize: 14 }} />
                  ) : (
                    <ContentCopyRounded style={{ fontSize: 14 }} />
                  )}
                  {copiedId === `msg-${idx}` ? "Copied" : "Copy"}
                </FooterBtn>
                {idx === messages.length - 1 && (
                  <FooterBtn type="button" onClick={handleRegenerate}>
                    <RefreshRounded style={{ fontSize: 14 }} />
                    Regenerate
                  </FooterBtn>
                )}
              </CardFooter>
            </AssistantCard>
          )
        )}

        {loading && (
          <AssistantCard>
            <AssistantHeader>
              <img src="/zerokey.png" alt="ZeroKey AI" />
              <strong>ZeroKey AI</strong>
              <span>Thinking...</span>
            </AssistantHeader>
            <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#64748B", fontSize: 13.5 }}>
              <CircularProgress size={16} style={{ color: "#EA580C" }} />
              Generating response...
            </div>
          </AssistantCard>
        )}

        {error && (
          <div
            role="alert"
            style={{
              padding: "11px 14px",
              borderRadius: 10,
              background: "#FEF2F2",
              border: "1px solid #FECACA",
              color: "#B91C1C",
              fontSize: 13,
            }}
          >
            {error}
          </div>
        )}
        <div ref={bottomRef} />
      </Stream>

      <BottomDock>
        <PromptChips>
          {QUICK_PROMPTS.map((qp) => (
            <Chip
              key={qp.label}
              type="button"
              onClick={() => sendPrompt(qp.text)}
            >
              {qp.label}
            </Chip>
          ))}
        </PromptChips>

        <InputForm
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt();
          }}
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything or paste text..."
            aria-label="Chat message"
          />
          <SendBtn type="submit" disabled={!input.trim() || loading} aria-label="Send">
            <SendRounded style={{ fontSize: 18 }} />
          </SendBtn>
        </InputForm>

      </BottomDock>
    </Wrap>
  );
};

export default ChatPage;
