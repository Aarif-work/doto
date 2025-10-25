class LocalStorageService {
    constructor() {
        this.storageKey = 'todoApp_data';
        this.initializeStorage();
    }

    initializeStorage() {
        if (!localStorage.getItem(this.storageKey)) {
            localStorage.setItem(this.storageKey, JSON.stringify({
                users: {},
                nextListId: 1,
                nextTodoId: 1
            }));
        }
    }

    getData() {
        return JSON.parse(localStorage.getItem(this.storageKey));
    }

    saveData(data) {
        localStorage.setItem(this.storageKey, JSON.stringify(data));
    }

    // User data management
    getUserLists(userId) {
        const data = this.getData();
        if (!data.users[userId]) {
            data.users[userId] = { lists: [] };
            this.saveData(data);
        }
        return data.users[userId].lists;
    }

    createList(userId, title) {
        const data = this.getData();
        if (!data.users[userId]) {
            data.users[userId] = { lists: [] };
        }
        
        const newList = {
            id: data.nextListId++,
            name: title,
            title: title,
            todos: []
        };
        
        data.users[userId].lists.push(newList);
        this.saveData(data);
        return newList;
    }

    deleteList(userId, listId) {
        const data = this.getData();
        if (data.users[userId]) {
            data.users[userId].lists = data.users[userId].lists.filter(list => list.id !== listId);
            this.saveData(data);
        }
    }

    createTodo(userId, listId, task) {
        const data = this.getData();
        const userLists = data.users[userId]?.lists || [];
        const list = userLists.find(l => l.id === listId);
        
        if (list) {
            const newTodo = {
                id: data.nextTodoId++,
                title: task,
                description: task,
                status: 'pending'
            };
            
            list.todos.push(newTodo);
            this.saveData(data);
            return newTodo;
        }
        return null;
    }

    updateTodo(userId, todoId, task, completed) {
        const data = this.getData();
        const userLists = data.users[userId]?.lists || [];
        
        for (const list of userLists) {
            const todo = list.todos.find(t => t.id === todoId);
            if (todo) {
                todo.title = task;
                todo.description = task;
                todo.status = completed ? 'completed' : 'pending';
                this.saveData(data);
                return todo;
            }
        }
        return null;
    }

    deleteTodo(userId, todoId) {
        const data = this.getData();
        const userLists = data.users[userId]?.lists || [];
        
        for (const list of userLists) {
            const todoIndex = list.todos.findIndex(t => t.id === todoId);
            if (todoIndex !== -1) {
                list.todos.splice(todoIndex, 1);
                this.saveData(data);
                return true;
            }
        }
        return false;
    }
}

// Global storage service instance
window.storageService = new LocalStorageService();