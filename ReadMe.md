# Confluence AI

A RAG (Retrieval-Augmented Generation) application that indexes Confluence pages and lets you ask questions about them through a chat interface. Built with LangChain.js, Ollama, ChromaDB, and Next.js.

## Architecture

This is a **pnpm monorepo** with two packages:

- **`packages/core`** — Confluence loader, document indexer, vector store integration, and retrieval logic
- **`packages/web`** — Next.js chat UI that calls the core package to answer questions

### How It Works

1. Confluence pages are fetched via the Confluence REST API
2. Documents are split into chunks and embedded using a local Ollama model
3. Embeddings are stored in ChromaDB for similarity search
4. User questions are matched against stored embeddings and answered with relevant content

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [pnpm](https://pnpm.io/)
- [Ollama](https://ollama.ai/) running locally
- [ChromaDB](https://www.trychroma.com/) running locally

## Setup

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
CONFLUENCE_EMAIL=your-email@example.com
CONFLUENCE_API_TOKEN=your-api-token
CONFLUENCE_BASE_URL=https://your-domain.atlassian.net
CONFLUENCE_SPACE_KEY=YOUR_SPACE
OLLAMA_BASE_URL=http://localhost:11434
CHROMA_URL=http://localhost:8000
```

### 3. Start Ollama and ChromaDB

Make sure both services are running locally on their default ports.

### 4. Index your Confluence docs

```bash
pnpm index
```

This builds the core package and runs the indexer, which fetches pages from your Confluence space and stores their embeddings in ChromaDB.

### 5. Start the web app

```bash
pnpm dev
```

The chat UI will be available at [http://localhost:3000](http://localhost:3000).

## Project Structure

```
├── packages/
│   ├── core/               # RAG engine
│   │   └── src/
│   │       ├── cli/        # CLI commands (index-docs, askQuestions)
│   │       ├── config/     # Environment config (Zod-validated)
│   │       ├── embedding/  # Local Ollama embedding
│   │       ├── loader/     # Confluence API loader
│   │       ├── preprocessors/ # Text splitting
│   │       ├── vectorStore/   # ChromaDB integration
│   │       └── version/    # Page version tracking
│   └── web/                # Next.js chat frontend
│       └── src/
│           ├── app/        # App router (API route + pages)
│           └── components/ # Chat UI components
├── turbo.json              # Turborepo config
└── pnpm-workspace.yaml
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm build` | Build all packages |
| `pnpm dev` | Start the Next.js dev server |
| `pnpm index` | Build core and index Confluence docs |
| `pnpm clean` | Clean build artifacts |

## Tech Stack

- **LangChain.js** — Document loading, text splitting, embeddings, retrieval
- **Ollama** — Local LLM and embedding model
- **ChromaDB** — Vector store for similarity search
- **Next.js 14** — Web frontend with App Router
- **Turborepo** — Monorepo build orchestration
- **pnpm** — Package manager with workspace support
- **TypeScript** — End-to-end type safety
- **Tailwind CSS + Radix UI** — Chat UI styling