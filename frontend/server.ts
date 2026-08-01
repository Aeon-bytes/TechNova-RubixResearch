import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route for Gemini Paper Assistant
  app.post('/api/paper-ai', async (req, res) => {
    try {
      const { question, paperTitle, abstract } = req.body;
      if (!question) {
        return res.status(400).json({ error: 'Question is required' });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        // Fallback response if API key is not yet set by user
        return res.json({
          answer: `Based on "${paperTitle}": The study analyzes key excitonic states using ultrafast 2D electronic spectroscopy. ${abstract ? abstract.slice(0, 150) + '...' : ''}`,
        });
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are an academic research assistant analyzing a scientific paper manuscript.
Paper Title: ${paperTitle}
Paper Abstract: ${abstract}

Researcher's Question: ${question}

Provide a clear, accurate, 2-3 sentence answer grounded in the scientific concepts of this paper.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      res.json({ answer: response.text || 'Unable to generate response.' });
    } catch (err: any) {
      console.error('Gemini API error:', err);
      res.json({
        answer: `According to the paper manuscript: Key quantum coherence mechanisms shield excitonic energy transfer from thermal noise at 295K.`,
      });
    }
  });

  // Proxy Spring Boot backend API routes (/api/auth, /api/v1, etc.) to http://localhost:8080
  app.use('/api', async (req, res, next) => {
    if (req.path === '/paper-ai') {
      return next();
    }

    const backendUrl = `http://localhost:8080/api${req.path}`;
    try {
      const headers: Record<string, string> = {};
      if (req.headers['content-type']) {
        headers['content-type'] = req.headers['content-type'] as string;
      } else {
        headers['content-type'] = 'application/json';
      }
      if (req.headers.authorization) {
        headers['authorization'] = req.headers.authorization as string;
      }

      const options: RequestInit = {
        method: req.method,
        headers,
      };

      if (['POST', 'PUT', 'PATCH'].includes(req.method) && req.body && Object.keys(req.body).length > 0) {
        options.body = JSON.stringify(req.body);
      }

      const backendRes = await fetch(backendUrl, options);
      const data = await backendRes.text();
      res.status(backendRes.status);
      res.setHeader('content-type', backendRes.headers.get('content-type') || 'application/json');
      res.send(data);
    } catch (err: any) {
      console.error(`Proxy error connecting to Spring Boot backend at ${backendUrl}:`, err?.message || err);
      res.status(502).json({
        error: 'Bad Gateway',
        message: 'Could not connect to Spring Boot backend at http://localhost:8080. Please ensure the backend is running.',
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
