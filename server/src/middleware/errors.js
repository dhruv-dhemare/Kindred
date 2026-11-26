export const notFound = (req, res) => res.status(404).json({ error: 'Route not found' });
export const errorHandler = (error, req, res, next) => {
  if (error.code === '23505') return res.status(409).json({ error: 'A record with this value already exists' });
  if (error.code === '23503') return res.status(400).json({ error: 'Referenced record does not exist' });
  console.error(error);
  return res.status(500).json({ error: 'Internal server error' });
};
