import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { query } from '../lib/db.js';
import { createStoreSchema, createUserSchema } from '../lib/validation.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth, allowRoles('ADMIN'));

const sort = (value, allowed, fallback) => allowed.includes(value) ? value : fallback;
const direction = (value) => value === 'desc' ? 'DESC' : 'ASC';

router.get('/stats', async (req, res, next) => {
  try {
    const result = await query(`SELECT (SELECT COUNT(*) FROM users)::int AS users, (SELECT COUNT(*) FROM stores)::int AS stores, (SELECT COUNT(*) FROM ratings)::int AS ratings`);
    return res.json(result.rows[0]);
  } catch (error) { return next(error); }
});

router.post('/users', validate(createUserSchema), async (req, res, next) => {
  try {
    const { name, email, address, password, role } = req.body;
    const hash = await bcrypt.hash(password, 12);
    const result = await query(`INSERT INTO users (id, name, email, password_hash, address, role) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, name, email, address, role`, [randomUUID(), name, email.toLowerCase(), hash, address, role]);
    return res.status(201).json({ user: result.rows[0] });
  } catch (error) { return next(error); }
});

router.post('/stores', validate(createStoreSchema), async (req, res, next) => {
  try {
    const { name, email, address, ownerId } = req.body;
    const owner = await query(`SELECT id FROM users WHERE id = $1 AND role = 'OWNER'`, [ownerId]);
    if (!owner.rows[0]) return res.status(400).json({ error: 'A valid store owner is required' });
    const result = await query(`INSERT INTO stores (id, name, email, address, owner_id) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, address, owner_id AS "ownerId"`, [randomUUID(), name, email.toLowerCase(), address, ownerId]);
    return res.status(201).json({ store: result.rows[0] });
  } catch (error) { return next(error); }
});

router.get('/users', async (req, res, next) => {
  try {
    const { q = '', role = '', sort: requestedSort = 'name', order = 'asc' } = req.query;
    const sortColumn = sort(requestedSort, ['name', 'email', 'address', 'role'], 'name');
    const params = [`%${q}%`];
    const filters = [`(u.name ILIKE $1 OR u.email ILIKE $1 OR u.address ILIKE $1)`];
    if (role && ['ADMIN', 'USER', 'OWNER'].includes(role)) { params.push(role); filters.push(`u.role = $${params.length}`); }
    const sql = `SELECT u.id, u.name, u.email, u.address, u.role, COALESCE(ROUND(AVG(r.value)::numeric, 2), 0) AS rating FROM users u LEFT JOIN stores s ON s.owner_id = u.id LEFT JOIN ratings r ON r.store_id = s.id WHERE ${filters.join(' AND ')} GROUP BY u.id ORDER BY u.${sortColumn} ${direction(order)}`;
    const result = await query(sql, params);
    return res.json({ users: result.rows });
  } catch (error) { return next(error); }
});

router.get('/stores', async (req, res, next) => {
  try {
    const { q = '', sort: requestedSort = 'name', order = 'asc' } = req.query;
    const sortColumn = sort(requestedSort, ['name', 'email', 'address'], 'name');
    const result = await query(`SELECT s.id, s.name, s.email, s.address, COALESCE(ROUND(AVG(r.value)::numeric, 2), 0) AS rating FROM stores s LEFT JOIN ratings r ON r.store_id = s.id WHERE s.name ILIKE $1 OR s.email ILIKE $1 OR s.address ILIKE $1 GROUP BY s.id ORDER BY s.${sortColumn} ${direction(order)}`, [`%${q}%`]);
    return res.json({ stores: result.rows });
  } catch (error) { return next(error); }
});

export default router;
