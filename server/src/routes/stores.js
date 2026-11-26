import { Router } from 'express';
import { query } from '../lib/db.js';
import { ratingSchema } from '../lib/validation.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { randomUUID } from 'node:crypto';

const router = Router();
router.use(requireAuth);

router.get('/', allowRoles('USER'), async (req, res, next) => {
  try {
    const { q = '', sort = 'name', order = 'asc' } = req.query;
    const allowed = ['name', 'address', 'rating'];
    const column = allowed.includes(sort) ? sort : 'name';
    const direction = order === 'desc' ? 'DESC' : 'ASC';
    const orderSql = column === 'rating' ? `rating ${direction} NULLS LAST` : `s.${column} ${direction}`;
    const result = await query(`SELECT s.id, s.name, s.address, COALESCE(ROUND(AVG(all_ratings.value)::numeric, 2), 0) AS rating, user_rating.value AS "userRating" FROM stores s LEFT JOIN ratings all_ratings ON all_ratings.store_id = s.id LEFT JOIN ratings user_rating ON user_rating.store_id = s.id AND user_rating.user_id = $1 WHERE s.name ILIKE $2 OR s.address ILIKE $2 GROUP BY s.id, user_rating.value ORDER BY ${orderSql}`, [req.user.sub, `%${q}%`]);
    return res.json({ stores: result.rows });
  } catch (error) { return next(error); }
});

router.put('/:storeId/rating', allowRoles('USER'), validate(ratingSchema), async (req, res, next) => {
  try {
    const result = await query(`INSERT INTO ratings (id, value, user_id, store_id) VALUES ($1, $2, $3, $4) ON CONFLICT (user_id, store_id) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW() RETURNING id, value, store_id AS "storeId"`, [randomUUID(), req.body.value, req.user.sub, req.params.storeId]);
    return res.json({ rating: result.rows[0] });
  } catch (error) { return next(error); }
});

export default router;
