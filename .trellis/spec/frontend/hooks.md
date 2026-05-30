# Hook Development Patterns

> Hooks live under `apps/frontend/*/src/modules/<feature>/hooks/` when added.

Use React Query (or similar) for client-side data fetching. Types from the product's `contracts-*` package.

---

## Example (when client fetch is needed)

```typescript
"use client";

import { useQuery } from "@tanstack/react-query";
import type { HealthResponse } from "@trytrellis-demo/contracts-consult";

export function useHealth() {
  return useQuery({
    queryKey: ["health"],
    queryFn: async () => {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/health`);
      return res.json() as Promise<HealthResponse>;
    },
  });
}
```

Prefer Server Components + `fetch` when possible — see [api-integration.md](./api-integration.md).
