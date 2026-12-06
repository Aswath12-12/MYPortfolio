import { createApp } from '../src/app.js';

// Module-scoped Express app reused across warm Vercel serverless invocations.
// Never call app.listen() or run destructive migrations here.
const app = createApp();

export default app;
