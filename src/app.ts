import express from "express";
import { Anthropic } from "@anthropic-ai/sdk";
import "dotenv/config";
import { loadMessages, saveMessages } from "./utils.ts";

const client = new Anthropic({ baseURL: process.env.ANTHROPIC_BASE_URL });
const system = `
  You are a patient math tutor.
  Do not directly answer a student's questions.
  Guide them to a solution step by step.
`;

const app = express();

app.set("view engine", "ejs");
app.use(express.json());

app.get("/", async (_, res) => {
  const messages = await loadMessages();
  res.render("index", { messages });
});

app.post("/api/chat", async (req, res) => {
  // server-sent events (SSE)
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const { message } = req.body;
  // Claude doesn't store any of your conversation history.
  // Each request you make is completely independent, with no memory of previous exchanges.
  const messages = await loadMessages();
  const nextMessages = [...messages, { role: "user", content: message }];

  // Enabling response streaming
  const stream = await client.messages
    .stream({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1000,
      messages: nextMessages,
      system,
    })
    .on("text", (text) => {
      res.write(`data: ${JSON.stringify({ type: "text", text })}\n\n`);
    })
    .on("end", () => {
      res.end();
    });

  const finalMessage = await stream.finalMessage();
  nextMessages.push({
    role: "assistant",
    content: finalMessage.content,
  });
  saveMessages(nextMessages);
});

export default app;
