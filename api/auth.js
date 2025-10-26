import { client, initDB } from './db.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await initDB();
    
    const { email, name, google_id, picture_url } = req.body;
    
    if (!email || !name) {
      return res.status(400).json({ error: 'Email and name are required' });
    }

    // Check if user exists
    const existingUser = await client.execute({
      sql: 'SELECT * FROM users WHERE email = ?',
      args: [email]
    });

    let user;
    if (existingUser.rows.length > 0) {
      // Update existing user
      await client.execute({
        sql: 'UPDATE users SET name = ?, google_id = ?, picture_url = ? WHERE email = ?',
        args: [name, google_id, picture_url, email]
      });
      user = existingUser.rows[0];
    } else {
      // Create new user
      const result = await client.execute({
        sql: 'INSERT INTO users (email, name, google_id, picture_url) VALUES (?, ?, ?, ?) RETURNING *',
        args: [email, name, google_id, picture_url]
      });
      user = result.rows[0];
    }

    res.status(200).json({
      user_id: user.id,
      email: user.email,
      name: user.name,
      picture_url: user.picture_url
    });
  } catch (error) {
    console.error('Auth error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}