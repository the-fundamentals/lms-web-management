# LMS Web Management

Package manager: **Bun** (`bun install`). App tooling stays **Vite** + **Vitest** + **Biome**.

```bash
bun install
bun run dev
bun run test      # Vitest — not `bun test` (Bun’s own runner)
bun run build
bun run lint
```

Bun = package manager + `bun run` / `bunx`. Vite/Vitest stay the app/test tooling. Do not use bare `bun test`.
