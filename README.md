# RPG Engine

An AI-powered, persistent RPG engine supporting custom worlds, characters, attributes, game mechanics and autonomous NPCs.

## Tech Stack

- Next.js
- TypeScript
- React
- Tailwind CSS
- MongoDB
- Mongoose
- Google Gemini API

## Architecture

The application follows a modular monolithic architecture.

### Core Modules

- **Character Engine:** Character creation, importing, attributes and character management.
- **Campaign Engine:** Campaign configuration and world association.
- **AI Layer:** Provider-independent AI integration and task orchestration.
- **Database Layer:** Persistent storage and data access.
- **User Module:** Authentication and user-specific data isolation.

## Development Roadmap

1. Project foundation and authentication.
2. Character Engine.
3. Character importing and AI-based stat mapping.
4. Persistent world state.
5. Memory and RAG.
6. NPC behaviour and world simulation.
7. Game Master and turn orchestration.

## Development

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000.

## Environment Variables

Copy `.env.example` to `.env.local` and configure the required credentials.

Never commit `.env.local` or other files containing secrets.