import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { db, makeId } from './store.js';
import { generateQA } from './llm.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: '*' }));
app.use(express.json());

// --- SSE clients ---
const clients = new Set();

app.get('/api/events', (req, res) => {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no',
    'Access-Control-Allow-Origin': '*'
  });
  res.flushHeaders?.();
  res.write(`event: ping\ndata: ${Date.now()}\n\n`);

  const client = { res };
  clients.add(client);

  req.on('close', () => clients.delete(client));
});

function broadcast(event, payload) {
  const data = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const c of clients) c.res.write(data);
}

// 1) Submit a question
app.post('/api/questions', async (req, res) => {
  try {
    const { userId, question } = req.body || {};
    if (!userId || !question) return res.status(400).json({ error: 'userId and question are required' });

    const questionId = makeId('q');
    const qRec = { id: questionId, userId, question, answerId: null, createdAt: Date.now() };
    db.questions.unshift(qRec);

    const result = await generateQA(question);

    const answerId = makeId('a');
    const aRec = { id: answerId, text: result.text, visualization: result.visualization, createdAt: Date.now() };
    db.answers.unshift(aRec);

    qRec.answerId = answerId;

    broadcast('answer', { questionId, answer: aRec });
    res.json({ questionId, answerId });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'internal_error' });
  }
});

// 2) Fetch all questions
app.get('/api/questions', (_req, res) => {
  const result = db.questions.map(q => ({
    id: q.id, userId: q.userId, question: q.question, answerId: q.answerId
  }));
  res.json(result);
});

// 3) Fetch a specific answer (text + visualization)
app.get('/api/answers/:id', (req, res) => {
  const ans = db.answers.find(a => a.id === req.params.id);
  if (!ans) return res.status(404).json({ error: 'not_found' });
  res.json(ans);
});

// health
app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));