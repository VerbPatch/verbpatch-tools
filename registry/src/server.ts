import express from 'express';
import cors from 'cors';
import path from 'path';

const app = express();
const PORT = 3001;

// Use CORS for CLI access
app.use(cors());

// Serve static files from the 'public' directory
const publicDir = path.resolve(process.cwd(), 'public');
app.use(express.static(publicDir));

// Add a catch-all 404 for components not found
app.use((req, res) => {
  console.log(`[404] Not Found: ${req.url}`);
  res.status(404).json({ error: 'Component or framework not found in registry.' });
});

app.listen(PORT, () => {
  console.log(`Static payload registry running at http://localhost:${PORT}`);
  console.log(`Serving payloads from: ${publicDir}`);
});
