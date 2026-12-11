// Vercel runs this file as a function for every /api request (see vercel.json).
// It is the same Express app that server/src/index.js starts as a normal server.
import app from '../server/src/app.js';

export default app;
