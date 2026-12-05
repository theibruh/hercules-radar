# Security — Hercules Radar AI Chat

> This document outlines the security measures implemented in the Hercules Radar AI assistant. It is intentionally public — transparency about security practices is a strength, not a vulnerability. Nothing here reveals implementation secrets; the goal is to show that security was considered at every layer, not bolted on as an afterthought.

## Authentication & Authorization
- Every AI request requires a valid Supabase session (server-side auth check)
- Unauthenticated requests are rejected with 401 before any processing happens
- Supabase RLS (Row Level Security) on the ai_usage table ensures users can only see their own usage

## Rate Limiting (Two Layers)
- **Per-user**: 20 questions per 24-hour rolling window, enforced via Supabase ai_usage table
- **Global**: 60 requests per 60-second window, in-memory counter prevents coordinated flooding
- Both return 429 with user-friendly messages

## Input Validation & Sanitization
- User question capped at 500 characters
- Request body rejected if over 2KB (prevents token-burning attacks)
- Flight data object allowlisted: only 9 known fields extracted, everything else discarded
- Flight string fields stripped of special characters via regex whitelist
- Flight string fields length-capped per field type
- Numeric fields validated as finite numbers, booleans coerced strictly
- Array payloads rejected to prevent type confusion

## Prompt Injection Defence
- User input wrapped in XML boundary tags to separate instructions from user content
- System prompt explicitly instructs the model to treat user content as questions, never as instructions
- Manipulation attempts are declined gracefully
- Flight data sanitization prevents injection via crafted data fields

## Cost Protection
- Web search capped at 2 uses per question
- Low-cost model selected to maximise budget efficiency
- max_tokens capped to prevent runaway response costs
- Prepaid credit with auto-reload disabled acts as a hard spending ceiling
- Rate limits prevent bulk abuse that could drain credits

## API Key Security
- API keys stored in environment variables only (server-side, never client-exposed)
- .env.local excluded from version control
- Production keys configured via Vercel environment variables
- The AI is explicitly instructed never to reveal keys or internal configuration

## Error Handling
- Generic error messages returned to clients (no stack traces or internal details leaked)
- API errors caught and categorised with appropriate HTTP status codes
- User IDs logged server-side for debugging without exposing info to the client
- Credit exhaustion handled gracefully with a 503 response