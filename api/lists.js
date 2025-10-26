import { client, initDB } from './db.js';

export default async function handler(req, res) {
  try {
    await initDB();
    
    const { user_id } = req.query;
    
    if (!user_id) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    if (req.method === 'GET') {
      // Get all lists for user
      const lists = await client.execute({
        sql: 'SELECT * FROM lists WHERE user_id = ? ORDER BY created_at DESC',
        args: [user_id]
      });

      // Get todos for each list
      const formattedLists = [];
      for (const list of lists.rows) {
        const todos = await client.execute({
          sql: 'SELECT * FROM todos WHERE list_id = ? ORDER BY created_at ASC',
          args: [list.id]
        });
        
        formattedLists.push({
          id: list.id,
          name: list.title,
          title: list.title,
          todos: todos.rows.map(todo => ({
            id: todo.id,
            title: todo.title,
            description: todo.title,
            status: todo.status
          }))
        });
      }

      res.status(200).json(formattedLists);
    } else if (req.method === 'POST') {
      // Create new list
      const { title } = req.body;
      
      if (!title) {
        return res.status(400).json({ error: 'Title is required' });
      }

      const result = await client.execute({
        sql: 'INSERT INTO lists (user_id, title) VALUES (?, ?) RETURNING *',
        args: [user_id, title]
      });

      const newList = {
        id: result.rows[0].id,
        name: result.rows[0].title,
        title: result.rows[0].title,
        todos: []
      };

      res.status(201).json(newList);
    } else if (req.method === 'DELETE') {
      // Delete list
      const { list_id } = req.body;
      
      if (!list_id) {
        return res.status(400).json({ error: 'List ID is required' });
      }

      await client.execute({
        sql: 'DELETE FROM lists WHERE id = ? AND user_id = ?',
        args: [list_id, user_id]
      });

      res.status(200).json({ success: true });
    } else {
      res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Lists error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}