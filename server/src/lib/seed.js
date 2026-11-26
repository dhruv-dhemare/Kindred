import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { query, pool } from './db.js';

const accounts = [
  { id: randomUUID(), name: 'Primary System Administrator Account', email: 'admin@example.com', password: 'Admin@1234', address: '100 Administration Avenue', role: 'ADMIN' },
  { id: randomUUID(), name: 'Primary Normal User Account', email: 'user@example.com', password: 'User@1234', address: '200 Customer Street', role: 'USER' },
  { id: randomUUID(), name: 'Primary Store Owner Account', email: 'owner@example.com', password: 'Owner@1234', address: '300 Commerce Road', role: 'OWNER' }
];

for (const account of accounts) {
  const hash = await bcrypt.hash(account.password, 12);
  await query(`INSERT INTO users (id, name, email, password_hash, address, role) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (email) DO NOTHING`, [account.id, account.name, account.email, hash, account.address, account.role]);
}

const owner = await query(`SELECT id FROM users WHERE email = 'owner@example.com'`);
if (owner.rows[0]) {
  await query(`INSERT INTO stores (id, name, email, address, owner_id) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO NOTHING`, [randomUUID(), 'Neighborhood Market and Goods', 'store@example.com', '400 Market Square', owner.rows[0].id]);
}
await pool.end();
