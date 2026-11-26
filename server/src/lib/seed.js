import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { query, pool } from './db.js';

const ensureUser = async ({ name, email, password, address, role }) => {
  const hash = await bcrypt.hash(password, 12);
  await query(`INSERT INTO users (id, name, email, password_hash, address, role) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (email) DO NOTHING`, [randomUUID(), name, email, hash, address, role]);
  const result = await query(`SELECT id FROM users WHERE email = $1`, [email]);
  return result.rows[0].id;
};

const ensureStore = async ({ name, email, address, ownerId }) => {
  await query(`INSERT INTO stores (id, name, email, address, owner_id) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO NOTHING`, [randomUUID(), name, email, address, ownerId]);
  const result = await query(`SELECT id FROM stores WHERE email = $1`, [email]);
  return result.rows[0].id;
};

await ensureUser({ name: 'Primary System Administrator Account', email: 'admin@example.com', password: 'Admin@1234', address: '100 Administration Avenue', role: 'ADMIN' });
const primaryUserId = await ensureUser({ name: 'Primary Normal User Account', email: 'user@example.com', password: 'User@1234', address: '200 Customer Street', role: 'USER' });
const primaryOwnerId = await ensureUser({ name: 'Primary Store Owner Account', email: 'owner@example.com', password: 'Owner@1234', address: '300 Commerce Road', role: 'OWNER' });

const sampleUserIds = [
  primaryUserId,
  await ensureUser({ name: 'Meera Shah Community Member', email: 'meera.shah@example.com', password: 'User@1234', address: '12 Rosewood Lane', role: 'USER' }),
  await ensureUser({ name: 'Arjun Mehta Neighborhood Guide', email: 'arjun.mehta@example.com', password: 'User@1234', address: '48 Banyan Road', role: 'USER' }),
  await ensureUser({ name: 'Nisha Kapoor Local Explorer', email: 'nisha.kapoor@example.com', password: 'User@1234', address: '7 Riverwalk Street', role: 'USER' })
];

const courtyardOwnerId = await ensureUser({ name: 'Aarav Foods Store Owner', email: 'aarav.owner@example.com', password: 'Owner@1234', address: '22 Market Crescent', role: 'OWNER' });
const grocerOwnerId = await ensureUser({ name: 'Kavya Wellness Store Owner', email: 'kavya.owner@example.com', password: 'Owner@1234', address: '91 Garden Avenue', role: 'OWNER' });
const wellnessOwnerId = await ensureUser({ name: 'Saanvi Home Store Owner', email: 'saanvi.owner@example.com', password: 'Owner@1234', address: '6 Orchard Walk', role: 'OWNER' });

const stores = {
  neighborhood: await ensureStore({ name: 'Neighborhood Market and Goods', email: 'store@example.com', address: '400 Market Square', ownerId: primaryOwnerId }),
  courtyard: await ensureStore({ name: 'The Courtyard Coffee House', email: 'courtyard@example.com', address: '18 Garden Square', ownerId: courtyardOwnerId }),
  grocer: await ensureStore({ name: 'Mango Leaf Family Grocers', email: 'mangoleaf@example.com', address: '73 Palm Street', ownerId: grocerOwnerId }),
  wellness: await ensureStore({ name: 'Saffron Wellness and Care', email: 'saffron@example.com', address: '31 Lotus Avenue', ownerId: wellnessOwnerId })
};

const ratings = [
  [stores.neighborhood, [5, 5, 4, 5]],
  [stores.courtyard, [5, 5, 5, 5]],
  [stores.grocer, [2, 3, 3, 4]],
  [stores.wellness, [4, 4, 5, 4]]
];

for (const [storeId, values] of ratings) {
  for (let index = 0; index < sampleUserIds.length; index += 1) {
    await query(`INSERT INTO ratings (id, value, user_id, store_id) VALUES ($1, $2, $3, $4) ON CONFLICT (user_id, store_id) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`, [randomUUID(), values[index], sampleUserIds[index], storeId]);
  }
}

await pool.end();
