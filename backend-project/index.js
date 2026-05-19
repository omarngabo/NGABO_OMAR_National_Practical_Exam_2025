import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import session from 'express-session';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const app = express();
const PORT = 3000;

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

app.use(session({
  secret: 'sims-secret-key-2025-secure',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000
  }
}));

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'sims',
  waitForConnections: true,
  connectionLimit: 10
});

app.post('/api/register', async (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }

  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;
  if (!passwordRegex.test(password)) {
    return res.status(400).json({ error: 'Password must contain uppercase, lowercase, number, and special character' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query(
      'INSERT INTO Users (username, password) VALUES (?, ?)',
      [username, hashedPassword]
    );
    res.json({ message: 'User registered successfully' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ error: 'Username already exists' });
    } else {
      res.status(500).json({ error: err.message });
    }
  }
});

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  
  try {
    const [rows] = await pool.query('SELECT * FROM Users WHERE username = ?', [username]);
    
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    req.session.user = { id: user.id, username: user.username };
    res.json({ message: 'Login successful', username: user.username });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Logout failed' });
    }
    res.json({ message: 'Logged out successfully' });
  });
});

app.get('/api/session', (req, res) => {
  if (req.session.user) {
    res.json({ authenticated: true, user: req.session.user });
  } else {
    res.json({ authenticated: false });
  }
});

app.get('/api/spare-parts', async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    const [rows] = await pool.query('SELECT * FROM Spare_Part');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/spare-parts', async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const { Name, Category, Quantity, UnitPrice } = req.body;
  const TotalPrice = Quantity * UnitPrice;
  try {
    const [result] = await pool.query(
      'INSERT INTO Spare_Part (Name, Category, Quantity, UnitPrice, TotalPrice) VALUES (?, ?, ?, ?, ?)',
      [Name, Category, Quantity, UnitPrice, TotalPrice]
    );
    res.json({ id: result.insertId, message: 'Spare part added' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/spare-parts/:id', async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const { Name, Category, Quantity, UnitPrice } = req.body;
  const TotalPrice = Quantity * UnitPrice;
  try {
    await pool.query(
      'UPDATE Spare_Part SET Name=?, Category=?, Quantity=?, UnitPrice=?, TotalPrice=? WHERE PartID=?',
      [Name, Category, Quantity, UnitPrice, TotalPrice, req.params.id]
    );
    res.json({ message: 'Spare part updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/spare-parts/:id', async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    await pool.query('DELETE FROM Spare_Part WHERE PartID=?', [req.params.id]);
    res.json({ message: 'Spare part deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/stock-in', async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const { PartID, StockInQuantity, StockInDate } = req.body;
  try {
    await pool.query(
      'INSERT INTO Stock_In (PartID, StockInQuantity, StockInDate) VALUES (?, ?, ?)',
      [PartID, StockInQuantity, StockInDate]
    );
    await pool.query(
      'UPDATE Spare_Part SET Quantity = Quantity + ? WHERE PartID = ?',
      [StockInQuantity, PartID]
    );
    res.json({ message: 'Stock added' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/stock-out', async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const { PartID, StockOutQuantity, StockOutUnitPrice, StockOutDate } = req.body;
  const StockOutTotalPrice = StockOutQuantity * StockOutUnitPrice;
  try {
    await pool.query(
      'INSERT INTO Stock_Out (PartID, StockOutQuantity, StockOutUnitPrice, StockOutTotalPrice, StockOutDate) VALUES (?, ?, ?, ?, ?)',
      [PartID, StockOutQuantity, StockOutUnitPrice, StockOutTotalPrice, StockOutDate]
    );
    await pool.query(
      'UPDATE Spare_Part SET Quantity = Quantity - ? WHERE PartID = ?',
      [StockOutQuantity, PartID]
    );
    res.json({ message: 'Stock removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/stock-in', async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    const [rows] = await pool.query('SELECT * FROM Stock_In');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/stock-out', async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    const [rows] = await pool.query('SELECT * FROM Stock_Out');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/stock-out/:id', async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const { PartID, StockOutQuantity, StockOutUnitPrice, StockOutDate } = req.body;
  const StockOutTotalPrice = StockOutQuantity * StockOutUnitPrice;
  try {
    await pool.query(
      'UPDATE Stock_Out SET PartID=?, StockOutQuantity=?, StockOutUnitPrice=?, StockOutTotalPrice=?, StockOutDate=? WHERE StockOutID=?',
      [PartID, StockOutQuantity, StockOutUnitPrice, StockOutTotalPrice, StockOutDate, req.params.id]
    );
    res.json({ message: 'Stock out updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/stock-out/:id', async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    await pool.query('DELETE FROM Stock_Out WHERE StockOutID=?', [req.params.id]);
    res.json({ message: 'Stock out deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/daily-stock-status', async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    const [parts] = await pool.query('SELECT PartID, Name, Quantity FROM Spare_Part');
    
    const stockInQuery = await pool.query(`
      SELECT PartID, SUM(StockInQuantity) as TotalStockIn 
      FROM Stock_In 
      GROUP BY PartID
    `);
    const stockInMap = {};
    stockInQuery[0].forEach(s => { stockInMap[s.PartID] = Number(s.TotalStockIn); });
    
    const stockOutQuery = await pool.query(`
      SELECT PartID, SUM(StockOutQuantity) as TotalStockOut 
      FROM Stock_Out 
      GROUP BY PartID
    `);
    const stockOutMap = {};
    stockOutQuery[0].forEach(s => { stockOutMap[s.PartID] = Number(s.TotalStockOut); });
    
    const result = parts.map(part => {
      const totalStockIn = stockInMap[part.PartID] || 0;
      const totalStockOut = stockOutMap[part.PartID] || 0;
      return {
        PartID: part.PartID,
        SpareName: part.Name,
        StoredQuantity: totalStockIn,
        StockOutQuantity: totalStockOut,
        RemainingQuantity: part.Quantity
      };
    });
    
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/daily-stockout-report', async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    const [rows] = await pool.query(`
      SELECT so.StockOutID, sp.Name as SpareName, so.StockOutQuantity, 
             so.StockOutUnitPrice, so.StockOutTotalPrice, so.StockOutDate
      FROM Stock_Out so
      JOIN Spare_Part sp ON so.PartID = sp.PartID
      ORDER BY so.StockOutDate DESC
    `);
    
    const totalQuantity = rows.reduce((sum, r) => sum + r.StockOutQuantity, 0);
    const totalValue = rows.reduce((sum, r) => sum + Number(r.StockOutTotalPrice), 0);
    
    res.json({
      records: rows,
      summary: {
        totalTransactions: rows.length,
        totalQuantity,
        totalValue
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});