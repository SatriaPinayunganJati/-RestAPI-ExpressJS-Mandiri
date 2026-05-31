const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

const dbPath = path.join(__dirname, 'products.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
    console.error('Error opening database:', err);
    return;
    }

    console.log('Database connected successfully');
    initializeDatabase();
});

function initializeDatabase() {
    db.run(
    `
        CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price INTEGER NOT NULL,
        stock INTEGER NOT NULL,
        category TEXT NOT NULL
        )
    `,
    (err) => {
        if (err) {
        console.error('Error creating table:', err);
        } else {
        console.log('Products table ready');
        }
    }
    );
}

app.get('/api/products', (req, res) => {
  db.all('SELECT * FROM products', (err, rows) => {
    if (err) {
        return res.status(500).json({
        success: false,
        message: 'Error retrieving products',
        error: err.message,
        });
    }

    res.json({ success: true, data: rows, count: rows.length });
    });
});

app.get('/api/products/:id', (req, res) => {
    const { id } = req.params;

  db.get('SELECT * FROM products WHERE id = ?', [id], (err, row) => {
    if (err) {
    return res.status(500).json({
        success: false,
        message: 'Error retrieving product',
        error: err.message,
    });
    }

    if (!row) {
        return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, data: row });
    });
});

app.post('/api/products', (req, res) => {
    const { name, price, stock, category } = req.body;

    if (!name || price === undefined || stock === undefined || !category) {
    return res.status(400).json({
        success: false,
        message: 'Missing required fields: name, price, stock, category',
    });
    }

    if (typeof price !== 'number' || typeof stock !== 'number') {
    return res.status(400).json({
        success: false,
        message: 'Price and stock must be numbers',
    });
    }

    db.run(
    'INSERT INTO products (name, price, stock, category) VALUES (?, ?, ?, ?)',
    [name, price, stock, category],
    function (err) {
        if (err) {
        return res.status(500).json({
            success: false,
            message: 'Error adding product',
            error: err.message,
        });
        }

        res.status(201).json({
        success: true,
        message: 'Product added successfully',
        data: { id: this.lastID, name, price, stock, category },
        });
    }
    );
});

app.put('/api/products/:id', (req, res) => {
    const { id } = req.params;
    const { name, price, stock, category } = req.body;

  db.get('SELECT * FROM products WHERE id = ?', [id], (err, row) => {
    if (err) {
        return res.status(500).json({
        success: false,
        message: 'Error checking product',
        error: err.message,
        });
    }

    if (!row) {
        return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const updatedName = name !== undefined ? name : row.name;
    const updatedPrice = price !== undefined ? price : row.price;
    const updatedStock = stock !== undefined ? stock : row.stock;
    const updatedCategory = category !== undefined ? category : row.category;

    db.run(
        'UPDATE products SET name = ?, price = ?, stock = ?, category = ? WHERE id = ?',
        [updatedName, updatedPrice, updatedStock, updatedCategory, id],
        function (updateErr) {
        if (updateErr) {
            return res.status(500).json({
            success: false,
            message: 'Error updating product',
            error: updateErr.message,
            });
        }

        res.json({
            success: true,
            message: 'Product updated successfully',
            data: { id: Number(id), name: updatedName, price: updatedPrice, stock: updatedStock, category: updatedCategory },
        });
        }
    );
    });
});

app.delete('/api/products/:id', (req, res) => {
    const { id } = req.params;

  db.get('SELECT * FROM products WHERE id = ?', [id], (err, row) => {
    if (err) {
        return res.status(500).json({
        success: false,
        message: 'Error checking product',
        error: err.message,
        });
    }

    if (!row) {
        return res.status(404).json({ success: false, message: 'Product not found' });
    }

    db.run('DELETE FROM products WHERE id = ?', [id], function (deleteErr) {
        if (deleteErr) {
        return res.status(500).json({
            success: false,
            message: 'Error deleting product',
            error: deleteErr.message,
        });
        }

        res.json({ success: true, message: 'Product deleted successfully', data: { id: Number(id) } });
    });
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Database: ${dbPath}`);
    });

process.on('SIGINT', () => {
    db.close((err) => {
    if (err) {
        console.error('Error closing database:', err);
    } else {
        console.log('Database connection closed');
    }

    process.exit(0);
    });
});
