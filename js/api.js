class ApiService {
    constructor() {
        this.baseUrl = '';
    }

    async getUserLists(userId) {
        const response = await fetch(`/api/lists?user_id=${userId}`);
        if (!response.ok) throw new Error('Failed to fetch lists');
        return await response.json();
    }

    async createList(userId, title) {
        const response = await fetch(`/api/lists?user_id=${userId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title })
        });
        if (!response.ok) throw new Error('Failed to create list');
        return await response.json();
    }

    async deleteList(userId, listId) {
        const response = await fetch(`/api/lists?user_id=${userId}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ list_id: listId })
        });
        if (!response.ok) throw new Error('Failed to delete list');
        return await response.json();
    }

    async createTodo(listId, title) {
        const response = await fetch('/api/todos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ list_id: listId, title })
        });
        if (!response.ok) throw new Error('Failed to create todo');
        return await response.json();
    }

    async updateTodo(todoId, title, status) {
        const response = await fetch('/api/todos', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ todo_id: todoId, title, status })
        });
        if (!response.ok) throw new Error('Failed to update todo');
        return await response.json();
    }

    async deleteTodo(todoId) {
        const response = await fetch('/api/todos', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ todo_id: todoId })
        });
        if (!response.ok) throw new Error('Failed to delete todo');
        return await response.json();
    }
}

window.apiService = new ApiService();