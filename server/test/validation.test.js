import test from 'node:test';
import assert from 'node:assert/strict';
import { loginSchema, ratingSchema, registerSchema } from '../src/lib/validation.js';

test('registration accepts valid challenge data', () => {
  const result = registerSchema.safeParse({ name: 'A Valid Person Name Longer', email: 'person@example.com', address: 'Somewhere', password: 'Valid@123' });
  assert.equal(result.success, true);
});

test('registration rejects short names and weak passwords', () => {
  const result = registerSchema.safeParse({ name: 'Too short', email: 'person@example.com', address: 'Somewhere', password: 'password' });
  assert.equal(result.success, false);
});

test('ratings only accept integers from one through five', () => {
  assert.equal(ratingSchema.safeParse({ value: 1 }).success, true);
  assert.equal(ratingSchema.safeParse({ value: 5 }).success, true);
  assert.equal(ratingSchema.safeParse({ value: 6 }).success, false);
  assert.equal(ratingSchema.safeParse({ value: 2.5 }).success, false);
});

test('login requires an email and password', () => {
  assert.equal(loginSchema.safeParse({ email: 'bad', password: '' }).success, false);
});
