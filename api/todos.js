import { client, initDB } from './db.js';

export default async function handler(req, res) {
  try {
    await initDB();
    
    if (req.method === 'POST') {
      // Create new todo
      const { list_id, title } = req.body;
      
      if (!list_id || !title) {
        return res.status(400).json({ error: 'List ID and title are required' });
      }

      const result = await client.execute({
        sql: 'INSERT INTO todos (list_id, title) VALUES (?, ?) RETURNING *',
        args: [list_id, title]
      });

      const newTodo = {
        id: result.rows[0].id,
        title: result.rows[0].title,
        description: result.rows[0].title,
        status: result.rows[0].status
      };

      res.status(201).json(newTodo);
    } else if (req.method === 'PUT') {
      // Update todo
      const { todo_id, title, status } = req.body;
      
      if (!todo_id) {
        return res.status(400).json({ error: 'Todo ID is required' });
      }

      await client.execute({
        sql: 'UPDATE todos SET title = ?, status = ? WHERE id = ?',
        args: [title || '', status || 'pending', todo_id]
      });

      res.status(200).json({ success: true });
    } else if (req.method === 'DELETE') {
      // Delete todo
      const { todo_id } = req.body;
      
      if (!todo_id) {
        return res.status(400).json({ error: 'Todo ID is required' });
      }

      await client.execute({
        sql: 'DELETE FROM todos WHERE id = ?',
        args: [todo_id]
      });

      res.status(200).json({ success: true });
    } else {
      res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Todos error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}