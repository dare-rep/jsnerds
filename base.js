import fs from 'fs';
import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

// Root route so visiting the main URL returns a response instead of "Cannot GET /"
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Lessons API is running',
    endpoints: ['/level?lvl=1']
  });
});

app.get('/level', (req, res) => {
  try {
    const level = req.query.lvl;
    const struct = JSON.parse(fs.readFileSync('lessons.json', 'utf8'));
    const matchedLevel = struct.find((lvl) => lvl.level === Number(level));

    if (!matchedLevel) {
      return res.status(404).json({ error: 'Level not found' });
    }

    res.json({
      ...matchedLevel,
      len: struct.length
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load lessons' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`server is listening on ${PORT}`);
});
