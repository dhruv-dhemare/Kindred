import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { query } from '../lib/db.js';
import { createToken } from '../lib/auth.js';
import { loginSchema, passwordSchema, registerSchema } from '../lib/validation.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
const publicUser = (row) => ({ id: row.id, name: row.name, email: row.email, address: row.address, role: row.role });

router.post('/register', validate(registerSchema), async (req, res, next) => {
  try {
    const { name, email, address, password } = req.body;
    const hash = await bcrypt.hash(password, 12);
    const result = await query(`INSERT INTO users (id, name, email, password_hash, address, role) VALUES ($1, $2, $3, $4, $5, 'USER') RETURNING id, name, email, address, role`, [randomUUID(), name, email.toLowerCase(), hash, address]);
    const user = result.rows[0];
    return res.status(201).json({ user, token: createToken(user) });
  } catch (error) { return next(error); }
});

router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const result = await query(`SELECT id, name, email, password_hash, address, role FROM users WHERE LOWER(email) = LOWER($1)`, [req.body.email]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(req.body.password, user.password_hash))) return res.status(401).json({ error: 'Invalid email or password' });
    return res.json({ user: publicUser(user), token: createToken(user) });
  } catch (error) { return next(error); }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const result = await query(`SELECT id, name, email, address, role FROM users WHERE id = $1`, [req.user.sub]);
    if (!result.rows[0]) return res.status(401).json({ error: 'User no longer exists' });
    return res.json({ user: result.rows[0] });
  } catch (error) { return next(error); }
});

router.patch('/password', requireAuth, validate(passwordSchema), async (req, res, next) => {
  try {
    const result = await query(`SELECT password_hash FROM users WHERE id = $1`, [req.user.sub]);
    if (!result.rows[0] || !(await bcrypt.compare(req.body.currentPassword, result.rows[0].password_hash))) return res.status(400).json({ error: 'Current password is incorrect' });
    const hash = await bcrypt.hash(req.body.newPassword, 12);
    await query(`UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2`, [hash, req.user.sub]);
    return res.json({ message: 'Password updated successfully' });
  } catch (error) { return next(error); }
});

export default router;
