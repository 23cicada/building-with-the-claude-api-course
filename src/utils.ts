import fs from "node:fs/promises";

const MESSAGES_FILE = "messages.json";

export async function loadMessages() {
  const messages = await fs.readFile(MESSAGES_FILE, "utf8");
  return JSON.parse(messages);
}

export function saveMessages(messages: unknown) {
  return fs.writeFile(MESSAGES_FILE, JSON.stringify(messages, null, 2));
}
