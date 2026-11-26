import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { query, pool } from './db.js';

const here = dirname(fileURLToPath(import.meta.url));
const schema = await fs.readFile(resolve(here, '../../../database/schema.sql'), 'utf8');
await query(schema);
await pool.end();
