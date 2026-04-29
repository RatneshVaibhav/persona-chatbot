# Persona-Based AI Chatbot

A minimal full-stack Node.js chatbot for three Scaler/InterviewBit-inspired personas: Anshuman Singh, Abhimanyu Saxena, and Kshitij Mishra.

The app uses a plain Node.js backend, a small responsive frontend, and the Groq API through `GROQ_API_KEY`. It does not use a Gemini API key.

## Features

- Persona switcher for all three mentors
- Conversation resets when the persona changes
- Persona-specific suggestion chips
- Typing indicator while the API request is running
- Mobile-friendly chat UI
- Environment-based API key handling
- Friendly error messages for API failures

## Setup

1. Install Node.js 18 or newer.
2. Create your environment file:

```bash
cp .env.example .env
```

3. Add your Groq API key in `.env`:

```bash
GROQ_API_KEY=your_key_here
GROQ_MODEL=llama-3.3-70b-versatile
```

4. Start the app:

```bash
npm start
```

5. Open:

```text
http://localhost:3000
```

## Deployment

Deploy this as a Node.js web service on Render, Railway, Fly.io, or a similar platform.

Set these environment variables in the hosting dashboard:

- `GROQ_API_KEY`
- `GROQ_MODEL` optional, defaults to `llama-3.3-70b-versatile`
- `PORT` usually provided by the host
- `HOST` optional; use `127.0.0.1` locally, or `0.0.0.0` if your deployment platform requires it

Live URL: add your deployed link here.

## Project Structure

```text
.
├── public/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── src/
│   └── personas.js
├── server.js
├── prompts.md
├── reflection.md
├── .env.example
└── package.json
```

## Notes

The persona prompts are professional approximations for an academic project. They avoid claiming private knowledge or pretending the model is the actual person.
