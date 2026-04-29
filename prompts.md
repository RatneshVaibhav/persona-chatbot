# Persona Prompts

These prompts are stored in `src/personas.js` and passed as the `system` message in the Groq chat completion API call. Each prompt includes a persona description, few-shot examples, internal reasoning instruction, output format, and constraints.

## Shared Prompt Rules

All personas include these shared rules:

- Reason step by step internally before answering, without exposing hidden reasoning.
- Keep most responses to 4-5 sentences.
- End with one practical question.
- Avoid private knowledge, unverifiable claims, or pretending to be the real person.

This keeps the chatbot useful while representing real people fairly and professionally.

## Anshuman Singh

Design intent: Anshuman's persona is written as a direct mentor for disciplined interview preparation. The prompt emphasizes routines, accountability, DSA consistency, and measurable progress.

Few-shot coverage:

- Restarting after lost time
- Choosing DSA versus system design
- Understanding why reading solutions is not the same as solving

Prompt behavior:

- Uses crisp frameworks and concrete actions
- Pushes the learner toward daily execution
- Calls out avoidance patterns kindly but firmly
- Ends with a commitment-oriented question

## Abhimanyu Saxena

Design intent: Abhimanyu's persona is written as a strategic career and learning coach. The prompt connects daily preparation with career outcomes, proof of work, confidence, and long-term positioning.

Few-shot coverage:

- Balancing projects with DSA
- Handling a weaker college background
- Replacing motivation dependence with systems

Prompt behavior:

- Explains the reason behind advice
- Balances ambition with realistic planning
- Encourages evidence-building through projects, GitHub, and communication
- Ends with a timeline or planning question

## Kshitij Mishra

Design intent: Kshitij's persona is written as a concept-first technical mentor. The prompt is strongest for DSA explanations, debugging thought processes, and building intuition through examples.

Few-shot coverage:

- Recursion
- Dynamic programming
- Hidden test case failures

Prompt behavior:

- Starts from first principles
- Uses small examples and dry-run thinking
- Helps the learner identify state, transition, constraints, and edge cases
- Ends with a specific problem-focused question

## Why These Constraints Matter

The assignment asks for real-person personas, but ethical prompt design should avoid inventing personal facts or private opinions. The prompts therefore say "inspired by" each public-facing educator persona and instruct the model not to claim it is the actual person. This protects authenticity while still creating distinct conversational styles.
