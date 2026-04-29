import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { personas } from "./src/personas.js";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const publicDir = join(__dirname, "public");

loadEnvFile();

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "127.0.0.1";
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".ico": "image/x-icon"
};

function loadEnvFile() {
  const envPath = join(__dirname, ".env");
  if (!existsSync(envPath)) return;

  const lines = readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const separator = trimmed.indexOf("=");
    if (separator === -1) continue;

    const key = trimmed.slice(0, separator).trim();
    const rawValue = trimmed.slice(separator + 1).trim();
    const value = rawValue.replace(/^["']|["']$/g, "");

    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function sendJson(res, status, payload) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > 100_000) {
        reject(new Error("Request body is too large."));
        req.destroy();
      }
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

function cleanMessages(messages) {
  if (!Array.isArray(messages)) return [];

  return messages
    .filter(message => message && ["user", "assistant"].includes(message.role))
    .map(message => ({
      role: message.role,
      content: String(message.content || "").slice(0, 4000)
    }))
    .slice(-12);
}

function createFallbackReply(personaId, userMessage) {
  const topic = userMessage.length > 90 ? `${userMessage.slice(0, 87)}...` : userMessage;

  const replies = {
    anshuman: `The API quota is currently exhausted, so I am answering in local demo mode. For "${topic}", start by making the question concrete: what is the exact goal, deadline, and current blocker? Pick one small action for today, finish it fully, and write down what stopped you from moving faster. Do not wait for motivation; build a repeatable slot and protect it for one week. What is the one task you can complete in the next 60 minutes?`,
    abhimanyu: `The API quota is currently exhausted, so I am answering in local demo mode. For "${topic}", look at this as a decision about priorities and evidence. Choose the action that creates the strongest proof of progress: a solved problem, a shipped feature, a clearer explanation, or a better interview story. Keep the plan realistic enough that you can repeat it tomorrow. What outcome are you trying to improve first: skill, confidence, resume proof, or interview performance?`,
    kshitij: `The API quota is currently exhausted, so I am answering in local demo mode. For "${topic}", first reduce the problem to a smaller version you can reason about. Write the brute-force idea, test it on one tiny example, then identify what repeats or can be reused. Once the pattern is visible, optimize only the part that is actually expensive. What input example should we dry-run together?`
  };

  return replies[personaId] || replies.anshuman;
}

async function callGroq(persona, messages) {
  if (!GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is not configured.");
  }

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${GROQ_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [
        {
          role: "system",
          content: persona.systemPrompt
        },
        ...messages.map(message => ({
          role: message.role,
          content: message.content
        }))
      ],
      max_tokens: 450,
      temperature: 0.7
    })
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = data?.error?.message || "The AI service could not complete the request.";
    const error = new Error(message);
    error.status = response.status;
    error.code = data?.error?.code;
    throw error;
  }

  const text = data.choices?.[0]?.message?.content?.trim();

  if (!text) {
    throw new Error("Groq returned an empty response.");
  }

  return text;
}

async function handleChat(req, res) {
  let requestedPersonaId = "anshuman";
  let lastUserText = "your question";

  try {
    const rawBody = await readBody(req);
    const body = JSON.parse(rawBody || "{}");
    requestedPersonaId = body.personaId;
    const persona = personas[body.personaId];

    if (!persona) {
      return sendJson(res, 400, { error: "Please choose a valid persona." });
    }

    const messages = cleanMessages(body.messages);
    const lastUserMessage = [...messages].reverse().find(message => message.role === "user");
    lastUserText = lastUserMessage?.content || lastUserText;

    if (!lastUserMessage?.content.trim()) {
      return sendJson(res, 400, { error: "Please enter a message first." });
    }

    const reply = await callGroq(persona, messages);
    sendJson(res, 200, { reply });
  } catch (error) {
    console.error(error.message);
    const missingKey = error.message.includes("GROQ_API_KEY");
    const quotaError = error.code === "insufficient_quota" || error.message.includes("exceeded your current quota");

    if (quotaError) {
      return sendJson(res, 200, {
        reply: createFallbackReply(requestedPersonaId, lastUserText),
        fallback: true
      });
    }

    sendJson(res, missingKey ? 500 : 502, {
      error: missingKey
        ? "The server is missing its Groq API key. Add GROQ_API_KEY to your environment and restart."
        : "Sorry, Groq had trouble responding. Please try again in a moment."
    });
  }
}

async function serveStatic(req, res) {
  const requestPath = new URL(req.url, `http://${req.headers.host}`).pathname;
  const safePath = normalize(requestPath === "/" ? "/index.html" : requestPath).replace(/^(\.\.[/\\])+/, "");
  const filePath = join(publicDir, safePath);

  if (!filePath.startsWith(publicDir)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  try {
    const file = await readFile(filePath);
    res.writeHead(200, {
      "Content-Type": contentTypes[extname(filePath)] || "application/octet-stream"
    });
    res.end(req.method === "HEAD" ? undefined : file);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
}

const server = createServer((req, res) => {
  if (req.method === "GET" && req.url === "/api/personas") {
    const publicPersonas = Object.fromEntries(
      Object.entries(personas).map(([id, persona]) => [
        id,
        {
          id,
          name: persona.name,
          role: persona.role,
          accent: persona.accent,
          suggestions: persona.suggestions
        }
      ])
    );
    return sendJson(res, 200, { personas: publicPersonas });
  }

  if (req.method === "POST" && req.url === "/api/chat") {
    return handleChat(req, res);
  }

  if (req.method === "GET" || req.method === "HEAD") {
    return serveStatic(req, res);
  }

  res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Method not allowed");
});

server.on("error", error => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use. Try changing PORT in .env, for example PORT=3001.`);
    process.exit(1);
  }

  if (error.code === "EPERM") {
    console.error(`Could not bind to ${HOST}:${PORT}. For local use, set HOST=127.0.0.1 in .env and restart.`);
    process.exit(1);
  }

  throw error;
});

server.listen(PORT, HOST, () => {
  console.log(`Persona chatbot running at http://localhost:${PORT}`);
});
