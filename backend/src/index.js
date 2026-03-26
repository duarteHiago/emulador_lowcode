const express = require('express');
const cors = require('cors');
const db = require('./database');

db.initDefaultPages();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/users', require('./routes/users'));
app.use('/api/requests', require('./routes/requests'));
app.use('/api/pages', require('./routes/pages'));

app.get('/api/stats', (req, res) => {
  const db = require('./database')
  res.json(db.getStats())
})

const PORT = 3001;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
