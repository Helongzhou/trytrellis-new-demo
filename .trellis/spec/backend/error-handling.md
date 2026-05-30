# Error Handling

> Every API response includes **`success`** + **`reason`**.

---

## Contract (Zod)

```typescript
// packages/contracts-consult/src/health.ts
export const healthResponseSchema = z.object({
  success: z.boolean(),
  reason: z.string(),
  service: z.string(),
});
```

Same pattern in `packages/contracts-mcn/`.

---

## Nest service

```typescript
return {
  success: true,
  reason: "Consult API is healthy",
  service: "consult",
};
```

---

## HTTP errors

```typescript
throw new NotFoundException({ success: false, reason: "User not found" });
```

---

## Checklist

- [ ] Schema updated in the product's `contracts-*` package first
- [ ] Nest return type matches contract
- [ ] Next imports type from same contract — no local duplicate
