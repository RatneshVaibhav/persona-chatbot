# Persona-Based AI Chatbot

A minimal full-stack Node.js chatbot that lets users talk to three Scaler/InterviewBit-inspired mentor personas: Anshuman Singh, Abhimanyu Saxena, and Kshitij Mishra.

The project was built for the Persona-Based AI Chatbot assignment. It focuses on clean prompt engineering, safe API key handling, a simple chat experience, and a backend that sends the correct persona prompt with every request.

## Live Demo

Live project URL:

```text
https://persona-chatbot-xi.vercel.app/
```

## What This App Does

The app provides a chat interface where the user can choose one of three mentor personas. Each persona has a different tone, purpose, and system prompt:

- Anshuman Singh: direct, structured, accountability-focused interview preparation mentor
- Abhimanyu Saxena: calm, strategic career and learning coach
- Kshitij Mishra: patient, concept-first technical mentor for DSA and debugging

When the user switches personas, the active system prompt changes and the chat conversation resets. This prevents messages from one persona from leaking into another persona's conversation.

## Tech Stack

- Node.js
- Plain HTML, CSS, and JavaScript
- Groq Chat Completions API
- No frontend framework
- No Gemini API

The project is intentionally lightweight so it is easy to understand, run, review, and deploy.

## Features

- Clean chat interface
- Persona switcher for all three mentors
- Active persona is always visible
- Conversation resets on persona switch
- Persona-specific suggestion chips
- Typing indicator while waiting for an API response
- Mobile-responsive layout
- Backend-controlled system prompts
- API key stored only in environment variables
- Friendly error handling for missing keys or API failures

## Project Structure

```text
.
├── public/
│   ├── app.js          # Frontend chat behavior
│   ├── index.html      # Main UI
│   └── styles.css      # Responsive styling
├── src/
│   └── personas.js     # Persona metadata and system prompts
├── server.js           # Node.js backend and API routes
├── prompts.md          # Prompt design notes
├── reflection.md       # Assignment reflection
├── .env.example        # Example environment variables
├── .gitignore
├── package.json
└── package-lock.json
```

## Environment Variables

Create a `.env` file in the project root. Do not commit the real `.env` file.

```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile
PORT=3000
HOST=127.0.0.1
```

Variable details:

- `GROQ_API_KEY`: required Groq API key used by the backend
- `GROQ_MODEL`: optional model name, defaults to `llama-3.3-70b-versatile`
- `PORT`: local server port, defaults to `3000`
- `HOST`: local host binding, use `127.0.0.1` for localhost

## Local Setup

1. Install Node.js 18 or newer.

2. Clone or open this project folder.

3. Create your environment file:

```bash
cp .env.example .env
```

4. Add your Groq API key to `.env`:

```env
GROQ_API_KEY=your_real_key_here
```

5. Start the server:

```bash
npm start
```

6. Open the app in your browser:

```text
http://localhost:3000
```

If you changed `PORT` to `3001`, open:

```text
http://localhost:3001
```

## API Routes

### `GET /api/personas`

Returns public persona information used by the frontend, including names, roles, tone descriptions, and suggestion chips.

### `POST /api/chat`

Sends the selected persona and chat messages to the backend. The backend adds the correct system prompt and calls Groq's chat completion API.

Example request body:

```json
{
  "personaId": "anshuman",
  "messages": [
    {
      "role": "user",
      "content": "How should I restart DSA after a long break?"
    }
  ]
}
```

## Prompt Engineering

Each persona prompt includes:

- Persona description
- Background and mentoring style
- Values and communication rules
- Minimum three few-shot examples
- Instruction to reason internally before answering
- Output format guidance
- Safety and authenticity constraints

The full prompt notes are documented in `prompts.md`.

## Error Handling

The app handles common issues gracefully:

- If `GROQ_API_KEY` is missing, the user sees a clear setup message.
- If the Groq API fails, the user sees a friendly retry message.
- If quota is exhausted, the app can provide a simple local demo-mode response instead of crashing.
- API errors are logged on the server for debugging.

## Deployment

The project can be deployed as a Node.js app. The current live demo is hosted here:

```text
https://persona-chatbot-xi.vercel.app/
```

For deployment, add these environment variables in the hosting platform:

- `GROQ_API_KEY`
- `GROQ_MODEL`
- `PORT` if required by the platform
- `HOST` if required by the platform

Never hardcode real API keys in source code.

## Assignment Checklist

- GitHub-ready project structure
- `.env.example` included
- Real `.env` ignored by Git
- No Gemini API key used
- Three persona prompts included
- Suggestion chips included
- Persona switching resets chat
- Typing indicator included
- Mobile responsive UI
- `prompts.md` included
- `reflection.md` included
- Live demo link included

## Notes

The personas are professional approximations for an academic project. The chatbot is inspired by public-facing educator and mentor styles, but it does not claim to be the actual person and does not invent private knowledge.
