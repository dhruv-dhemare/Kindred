import jwt from 'jsonwebtoken';
import { config } from './config.js';

export const createToken = (user) => jwt.sign({ sub: user.id, role: user.role, email: user.email }, config.jwtSecret, { expiresIn: '8h' });
export const verifyToken = (token) => jwt.verify(token, config.jwtSecret);
