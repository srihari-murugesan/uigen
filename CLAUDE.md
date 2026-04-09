# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

UIGen is an AI-powered React component generator with live preview. It uses Claude AI (via Anthropic API) to generate React components through a chat interface, with a virtual file system that doesn't write to disk. Components are transformed and previewed in real-time using Babel and import maps.

## Setup and Development Commands

### Initial Setup
```bash
npm run setup
```
This installs dependencies, generates Prisma client, and runs database migrations.

### Development
```bash
npm run dev              # Start dev server with Turbopack
npm run dev:daemon       # Start dev server in background (logs to logs.txt)
```

### Testing
```bash
npm test                 # Run Vitest tests
```

### Database Management
```bash
npm run db:reset         # Reset database (WARNING: destroys all data)
npx prisma migrate dev   # Create and apply new migration
npx prisma studio        # Open database GUI
```

### Build and Lint
```bash
npm run build            # Build for production
npm run lint             # Run ESLint
```

## Architecture

### Virtual File System
The core of the project is `VirtualFileSystem` (src/lib/file-system.ts), an in-memory file system that stores generated components. Files are never written to disk during generation. The file system:
- Stores files and directories in a Map-based tree structure
- Serializes to JSON for persistence in the database (Project.data field)
- Provides editor-like operations: view, create, replace, insert
- Is shared between AI tools and the UI via FileSystemContext

### AI Component Generation Flow
1. User sends message via chat interface
2. Request hits `/api/chat/route.ts` with messages + serialized file system
3. File system is deserialized into VirtualFileSystem instance
4. AI model (Claude or mock) receives system prompt from `src/lib/prompts/generation.tsx`
5. AI uses two tools to manipulate files:
   - `str_replace_editor`: Create files, replace strings, insert text, view files
   - `file_manager`: List directory, rename, delete files
6. On completion, messages and file system state serialize to database (Project table)
7. Response streams back to client, UI updates in real-time

### Provider System (src/lib/provider.ts)
The `getLanguageModel()` function checks for `ANTHROPIC_API_KEY`:
- **With API key**: Uses Claude Haiku 4.5 via `@ai-sdk/anthropic`
- **Without API key**: Falls back to `MockLanguageModel` that generates static Counter/Form/Card components

The mock provider simulates multi-step tool calling to create realistic component generation without API costs.

### File Transformation & Preview
Preview generation happens client-side in `src/lib/transform/jsx-transformer.ts`:

1. **Transform**: Each .jsx/.tsx file is transformed by Babel to ES modules
2. **Import Map**: Creates browser import map with:
   - React packages from esm.sh CDN
   - Local files as blob URLs from transformed code
   - Third-party imports from esm.sh
   - @/ alias support (maps to root directory)
3. **CSS Handling**: Collects all .css files and inline CSS imports into single style block
4. **Error Display**: Syntax errors are collected and displayed in preview with file path and line number
5. **HTML Generation**: Produces complete HTML with import map, styles, error boundary, and Tailwind CDN

Entry point is always `/App.jsx` - AI is instructed to create this file in every project.

### Authentication & Persistence
- JWT-based auth using jose library (src/lib/auth.ts)
- Sessions stored in httpOnly cookies (7-day expiration)
- Anonymous users can generate components (not persisted)
- Authenticated users have projects saved to SQLite database
- Project model stores: messages (JSON array), data (serialized file system)

### React Contexts
Two main contexts manage state:
- **FileSystemContext**: Wraps VirtualFileSystem, handles file operations, tool calls
- **ChatContext**: Manages chat messages, streaming responses, AI interactions

## Important Patterns

### Import Alias
All non-library imports use `@/` alias pointing to project root:
```tsx
import Counter from '@/components/Counter';  // resolves to /components/Counter.jsx
```

### Tool Invocation
AI tools receive file system instance and return tool definitions for AI SDK. Tools directly mutate the VirtualFileSystem during generation.

### Streaming Tool Calls
The chat API uses AI SDK's `streamText` with `maxSteps` to handle multi-turn tool calling. Mock provider uses 4 steps, real API uses 40 steps.

### Database Schema
```prisma
User: id, email, password
Project: id, name, userId?, messages (JSON), data (JSON), timestamps
```
Projects can have optional userId for anonymous support.

## Development Best Practices

- Use comments sparingly. Only comment complex code.

## Testing

Tests use Vitest + React Testing Library + jsdom:
- Component tests in `__tests__` directories alongside source files
- File system tests verify virtual FS operations
- Context tests verify React context behavior

## Key Files

- `src/app/api/chat/route.ts` - AI streaming endpoint, tool execution
- `src/lib/file-system.ts` - Virtual file system implementation
- `src/lib/provider.ts` - AI provider with mock fallback
- `src/lib/transform/jsx-transformer.ts` - JSX transformation and preview generation
- `src/lib/prompts/generation.tsx` - System prompt for AI
- `src/lib/tools/` - AI tool definitions (file manager, string replacement)
- `prisma/schema.prisma` - Database schema

## Environment Variables

- `ANTHROPIC_API_KEY` - Anthropic API key (optional, uses mock provider without it)
- `JWT_SECRET` - Secret for JWT signing (defaults to 'development-secret-key')
- `DATABASE_URL` - Set in schema.prisma as "file:./dev.db" (SQLite)
