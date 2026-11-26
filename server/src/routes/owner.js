import { Router } from 'express';
import { query } from '../lib/db.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, allowRoles('OWNER'));

router.get('/dashboard', async (req, res, next) => {
  try {
    const result = await query(`SELECT s.id, s.name, COALESCE(ROUND(AVG(r.value)::numeric, 2), 0) AS rating, COUNT(r.id)::int AS rating_count FROM stores s LEFT JOIN ratings r ON r.store_id = s.id WHERE s.owner_id = $1 GROUP BY s.id`, [req.user.sub]);
    const store = result.rows[0];
    if (!store) return res.json({ store: null, ratings: [] });
    const ratings = await query(`SELECT u.id, u.name, u.email, r.value, r.updated_at AS "updatedAt" FROM ratings r JOIN users u ON u.id = r.user_id WHERE r.store_id = $1 ORDER BY r.updated_at DESC`, [store.id]);
    return res.json({ store, ratings: ratings.rows });
  } catch (error) { return next(error); }
});

export default router;
