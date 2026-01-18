const express = require('express');
const app = express();
app.use(express.json());

// Simulasi Database
let users = [];
let orders = [];

// 1. Endpoint Registrasi (Soal No. 1 & 2)
app.post('/api/register', (req, res) => {
    const { name, email, password } = req.body;

    // Validasi Password Kosong
    if (!password) {
        return res.status(400).json({ message: "Password wajib diisi" });
    }

    // Validasi Format Email (Sederhana)
    if (!email.includes('@')) {
        return res.status(400).json({ message: "Format email tidak valid" });
    }

    // Validasi UNIQUE Email (Soal No. 3)
    const userExists = users.find(u => u.email === email);
    if (userExists) {
        return res.status(409).json({ message: "Email sudah terdaftar" });
    }

    const newUser = { id: users.length + 1, name, email, password };
    users.push(newUser);
    res.status(201).json(newUser);
});

// 2. Endpoint Order dengan simulasi Rollback (Soal No. 4)
app.post('/api/orders', (req, res) => {
    const { user_id, items } = req.body;

    // Simulasi Foreign Key Check
    const user = users.find(u => u.id === user_id);
    if (!user) {
        return res.status(400).json({ message: "User tidak ditemukan (FK Violation)" });
    }

    try {
        // Simulasi Transaksi
        // Jika salah satu item ID-nya 999, kita anggap gagal dan "Rollback"
        items.forEach(item => {
            if (item.product_id === 999) throw new Error("Produk tidak ditemukan");
        });

        const newOrder = { order_id: orders.length + 1, user_id, items };
        orders.push(newOrder);
        res.status(201).json(newOrder);

    } catch (error) {
        // Logika Rollback: Tidak ada data yang disimpan jika error
        res.status(500).json({ message: "Transaksi gagal, melakukan rollback" });
    }
});

module.exports = app;