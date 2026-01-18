const request = require('supertest');
const app = require('./app');

describe('Pengujian Backend E-Commerce', () => {

    // TEST CASE: REGISTRASI
    describe('POST /api/register', () => {
        it('Harus berhasil registrasi jika data valid', async () => {
            const res = await request(app).post('/api/register').send({
                name: "Budi", email: "budi@gmail.com", password: "123"
            });
            expect(res.statusCode).toBe(201);
        });

        it('Harus gagal jika email sudah terdaftar (UNIQUE constraint)', async () => {
            await request(app).post('/api/register').send({
                name: "Budi", email: "budi@gmail.com", password: "123"
            });
            const res = await request(app).post('/api/register').send({
                name: "Budi Duplikat", email: "budi@gmail.com", password: "456"
            });
            expect(res.statusCode).toBe(409);
        });

        it('Harus gagal jika password kosong', async () => {
            const res = await request(app).post('/api/register').send({
                name: "Ani", email: "ani@gmail.com", password: ""
            });
            expect(res.statusCode).toBe(400);
        });
    });

    // TEST CASE: ORDER & RELASI (FK)
    describe('POST /api/orders', () => {
        it('Harus gagal jika user_id tidak ada (Foreign Key constraint)', async () => {
            const res = await request(app).post('/api/orders').send({
                user_id: 99, // ID tidak ada
                items: [{ product_id: 1, quantity: 1 }]
            });
            expect(res.statusCode).toBe(400);
        });

        it('Harus rollback jika terjadi error di tengah transaksi', async () => {
            const res = await request(app).post('/api/orders').send({
                user_id: 1,
                items: [{ product_id: 999 }] // Memicu error simulasi
            });
            expect(res.statusCode).toBe(500);
            expect(res.body.message).toContain("rollback");
        });
    });
});