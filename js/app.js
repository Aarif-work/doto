class TodoApp {
    constructor() {
        this.currentUser = null;
        this.todoLists = [];
        this.currentDeleteAction = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.showScreen('welcome-screen');
    }

    bindEvents() {
        // Welcome screen
        document.getElementById('get-started-btn').addEventListener('click', () => {
            this.currentUser = { user_id: 'default_user', name: 'User' };
            document.getElementById('username-title').textContent = `${this.currentUser.name}'s Todo Lists`;
            this.loadTodoLists();
            this.showScreen('home-screen');
        });

        // Auth screen
        document.getElementById('google-signin-btn').addEventListener('click', () => {
            this.signInWithGoogle();
        });

        // Home screen
        document.getElementById('info-btn').addEventListener('click', () => {
            this.showModal('info-modal');
        });

        document.getElementById('new-list-input').addEventListener('keypress', async (e) => {
            if (e.key === 'Enter') {
                await this.addList();
            }
        });

        document.getElementById('add-list-btn').addEventListener('click', async () => {
            await this.addList();
        });

        // Modals
        document.getElementById('close-modal-btn').addEventListener('click', () => {
            this.hideModal('info-modal');
        });

        document.getElementById('cancel-delete-btn').addEventListener('click', () => {
            this.hideModal('delete-modal');
        });

        document.getElementById('confirm-delete-btn').addEventListener('click', () => {
            this.confirmDelete();
        });

        // Close modals on background click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideModal(modal.id);
                }
            });
        });
    }

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    }

    showModal(modalId) {
        document.getElementById(modalId).classList.remove('hidden');
    }

    hideModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    async signInWithGoogle() {
        const loadingEl = document.getElementById('loading');
        const buttonEl = document.getElementById('google-signin-btn');
        
        try {
            loadingEl.classList.remove('hidden');
            buttonEl.classList.add('hidden');

            const user = await window.authService.signInWithGoogle();
            
            if (user) {
                this.currentUser = user;
                document.getElementById('username-title').textContent = `${user.name}'s Todo Lists`;
                
                this.loadTodoLists();
                this.showScreen('home-screen');
                this.showSnackbar(`Welcome ${user.name}!`, 'success');
            }
        } catch (error) {
            console.error('Sign-in error:', error);
            this.showSnackbar('Sign-in failed. Please try again.', 'error');
        } finally {
            loadingEl.classList.add('hidden');
            buttonEl.classList.remove('hidden');
        }
    }

    async loadTodoLists() {
        if (!this.currentUser) return;

        try {
            const lists = await window.apiService.getUserLists(this.currentUser.user_id);
            this.todoLists = lists;
            this.renderTodoLists();
        } catch (error) {
            console.error('Error loading todo lists:', error);
            this.todoLists = [];
            this.renderTodoLists();
        }
    }

    renderTodoLists() {
        const container = document.getElementById('todo-lists-container');
        const emptyState = document.getElementById('empty-state');
        
        if (this.todoLists.length === 0) {
            emptyState.style.display = 'flex';
            container.innerHTML = '';
            container.appendChild(emptyState);
            return;
        }

        emptyState.style.display = 'none';
        container.innerHTML = '';

        this.todoLists.forEach((list, listIndex) => {
            const listEl = this.createTodoListElement(list, listIndex);
            container.appendChild(listEl);
        });
    }

    createTodoListElement(list, listIndex) {
        const title = list.name || list.title || 'Untitled';
        const tasks = list.todos || [];

        const listEl = document.createElement('div');
        listEl.className = 'todo-list';
        listEl.innerHTML = `
            <div class="list-question">
                What tasks do you need to complete for "${title}"?
            </div>
            <div class="list-header">
                <div class="list-title">${title}</div>
                <button class="delete-list-btn" data-list-index="${listIndex}">
                    <span class="material-icons">delete_outline</span>
                </button>
            </div>
            <div class="tasks-container">
                ${tasks.length === 0 ? 
                    '<div class="no-tasks">No tasks in this list</div>' : 
                    tasks.map((task, taskIndex) => this.createTaskHTML(task, listIndex, taskIndex)).join('')
                }
            </div>
            <div class="add-task-container">
                <input type="text" class="task-input" placeholder="Add task to ${title}" data-list-index="${listIndex}">
                <button class="add-task-btn" data-list-index="${listIndex}">
                    <span class="material-icons">add</span>
                </button>
            </div>
        `;

        // Bind events
        const deleteBtn = listEl.querySelector('.delete-list-btn');
        deleteBtn.addEventListener('click', () => this.deleteList(listIndex));

        const taskInput = listEl.querySelector('.task-input');
        const addTaskBtn = listEl.querySelector('.add-task-btn');
        
        taskInput.addEventListener('keypress', async (e) => {
            if (e.key === 'Enter') {
                await this.addTask(listIndex, taskInput.value.trim());
                taskInput.value = '';
            }
        });

        addTaskBtn.addEventListener('click', async () => {
            await this.addTask(listIndex, taskInput.value.trim());
            taskInput.value = '';
        });

        // Bind task events
        listEl.querySelectorAll('.task-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', async (e) => {
                const taskIndex = parseInt(e.target.dataset.taskIndex);
                await this.toggleTask(listIndex, taskIndex);
            });
        });

        listEl.querySelectorAll('.delete-task-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const taskIndex = parseInt(e.target.closest('.delete-task-btn').dataset.taskIndex);
                this.deleteTask(listIndex, taskIndex);
            });
        });

        return listEl;
    }

    createTaskHTML(task, listIndex, taskIndex) {
        const taskText = task.title || task.description || 'No task';
        const isCompleted = task.status === 'completed';
        
        return `
            <div class="task-item">
                <input type="checkbox" class="task-checkbox" ${isCompleted ? 'checked' : ''} data-task-index="${taskIndex}">
                <div class="task-text ${isCompleted ? 'completed' : ''}">${taskText}</div>
                <button class="delete-task-btn" data-task-index="${taskIndex}">
                    <span class="material-icons">delete_outline</span>
                </button>
            </div>
        `;
    }

    async addList() {
        const input = document.getElementById('new-list-input');
        const title = input.value.trim();
        
        if (!title || !this.currentUser) return;

        try {
            const newList = await window.apiService.createList(this.currentUser.user_id, title);
            this.todoLists.push(newList);
            this.renderTodoLists();
            input.value = '';
        } catch (error) {
            console.error('Error creating list:', error);
            this.showSnackbar('Failed to create list', 'error');
        }
    }

    async addTask(listIndex, taskText) {
        if (!taskText || !this.todoLists[listIndex] || !this.currentUser) return;

        try {
            const list = this.todoLists[listIndex];
            const newTask = await window.apiService.createTodo(list.id, taskText);
            if (newTask) {
                // Reload the lists to ensure consistency
                await this.loadTodoLists();
                this.showSnackbar('Task added successfully', 'success');
            } else {
                this.showSnackbar('Failed to add task', 'error');
            }
        } catch (error) {
            console.error('Error adding task:', error);
            this.showSnackbar('Failed to add task', 'error');
        }
    }

    async toggleTask(listIndex, taskIndex) {
        const task = this.todoLists[listIndex].todos[taskIndex];
        const newStatus = task.status !== 'completed' ? 'completed' : 'pending';
        
        try {
            await window.apiService.updateTodo(
                task.id, 
                task.title || task.description, 
                newStatus
            );
            this.todoLists[listIndex].todos[taskIndex].status = newStatus;
            this.renderTodoLists();
        } catch (error) {
            console.error('Error updating task:', error);
            this.showSnackbar('Failed to update task', 'error');
        }
    }

    deleteList(listIndex) {
        const list = this.todoLists[listIndex];
        const title = list.name || list.title || 'this list';
        
        document.getElementById('delete-title').textContent = 'Delete Todo List';
        document.getElementById('delete-message').textContent = 
            `Are you sure you want to delete "${title}" and all its tasks?`;
        
        this.currentDeleteAction = async () => {
            try {
                await window.apiService.deleteList(this.currentUser.user_id, list.id);
                this.todoLists.splice(listIndex, 1);
                this.renderTodoLists();
                this.hideModal('delete-modal');
            } catch (error) {
                console.error('Error deleting list:', error);
                this.showSnackbar('Failed to delete list', 'error');
            }
        };
        
        this.showModal('delete-modal');
    }

    deleteTask(listIndex, taskIndex) {
        const task = this.todoLists[listIndex].todos[taskIndex];
        const taskText = task.title || task.description || 'this task';
        
        document.getElementById('delete-title').textContent = 'Delete Task';
        document.getElementById('delete-message').textContent = 
            `Are you sure you want to delete "${taskText}"?`;
        
        this.currentDeleteAction = async () => {
            try {
                await window.apiService.deleteTodo(task.id);
                this.todoLists[listIndex].todos.splice(taskIndex, 1);
                this.renderTodoLists();
                this.hideModal('delete-modal');
            } catch (error) {
                console.error('Error deleting task:', error);
                this.showSnackbar('Failed to delete task', 'error');
            }
        };
        
        this.showModal('delete-modal');
    }

    confirmDelete() {
        if (this.currentDeleteAction) {
            this.currentDeleteAction();
            this.currentDeleteAction = null;
        }
    }

    showSnackbar(message, type = 'info') {
        // Create snackbar element
        const snackbar = document.createElement('div');
        snackbar.className = `snackbar ${type}`;
        snackbar.textContent = message;
        snackbar.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: ${type === 'success' ? '#4caf50' : type === 'error' ? '#f44336' : '#2196f3'};
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            z-index: 1001;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;
        
        document.body.appendChild(snackbar);
        
        // Show snackbar
        setTimeout(() => {
            snackbar.style.opacity = '1';
        }, 100);
        
        // Hide and remove snackbar
        setTimeout(() => {
            snackbar.style.opacity = '0';
            setTimeout(() => {
                document.body.removeChild(snackbar);
            }, 300);
        }, 3000);
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.todoApp = new TodoApp();
});