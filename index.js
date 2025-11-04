
import express from 'express';
import fs from 'fs';

const app = express();
const PORT = process.env.PORT || 3000;

const dataPath = new URL('./MOCK_DATA.json', import.meta.url);
const users = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

// middleware to parse JSON and urlencoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.get('/api/users', (req, res) => res.json(users));

app.route('/api/users/:id')
  .get((req, res) => {
    const id = Number(req.params.id);
    const user = users.find((u) => u.id === id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json(user);
  })
  .delete((req, res) => {
    const id = Number(req.params.id);
    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) return res.status(404).json({ error: 'User not found' });
    users.splice(idx, 1);
    try {
      fs.writeFileSync(dataPath, JSON.stringify(users, null, 2));
    } catch (err) {
      console.error(err);
      return res.status(500).json({ status: 'Error deleting user' });
    }
    return res.json({ status: 'User deleted' });
  });

app.post('/api/users', (req, res) => {
  const body = req.body;
  if (!body || typeof body !== 'object') return res.status(400).json({ error: 'Invalid body' });
  // Assign a new id if missing
  const maxId = users.reduce((m, u) => (u.id > m ? u.id : m), 0);
  const newUser = { id: maxId + 1, ...body };
  users.push({ ... body, id: users.length});
  try {
    fs.writeFileSync(dataPath, JSON.stringify(users, null, 2));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: 'Error saving user' });
  }
  return res.status(201).json({ status: 'User saved', user: newUser });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});