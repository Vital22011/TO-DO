class TodoApp {
    constructor() {
        this.tasks = [];
        this.loadTasks();
        this.initElements();
        this.initEventListeners();
        this.renderTasks();
    }

    initElements() {
        this.taskInput = document.getElementById('taskInput');
        this.taskDate = document.getElementById('taskDate');
        this.addBtn = document.getElementById('addTaskBtn');
        this.clearAllBtn = document.getElementById('clearAllBtn');
        
        const today = new Date().toISOString().split('T')[0];
        this.taskDate.value = today;
        this.taskDate.min = today; 
        
        this.plannedList = document.getElementById('planned-list');
        this.completedList = document.getElementById('completed-list');
        this.overdueList = document.getElementById('overdue-list');
        
        this.plannedCount = document.getElementById('planned-count');
        this.completedCount = document.getElementById('completed-count');
        this.overdueCount = document.getElementById('overdue-count');
    }

    initEventListeners() {
        this.addBtn.addEventListener('click', () => this.addTask());
        this.clearAllBtn.addEventListener('click', () => this.clearAllTasks());
        
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTask();
            }
        });
    }

    loadTasks() {
        const savedTasks = localStorage.getItem('tasks');
        if (savedTasks) {
            this.tasks = JSON.parse(savedTasks);
        }
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    addTask() {
        const text = this.taskInput.value.trim();
        if (!text) {
            alert('Пожалуйста, введите текст задачи');
            return;
        }

        const task = {
            id: Date.now().toString(),
            text: text,
            date: this.taskDate.value,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveTasks();
        this.renderTasks();
        
        this.taskInput.value = '';
        this.taskInput.focus();
        
        this.showNotification('Задача добавлена!');
    }

    deleteTask(taskId) {
        this.tasks = this.tasks.filter(task => task.id !== taskId);
        this.saveTasks();
        this.renderTasks();
        this.showNotification('Задача удалена');
    }

    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
        }
    }

    clearAllTasks() {
        if (this.tasks.length === 0) return;
        
        if (confirm('Вы уверены, что хотите удалить все задачи?')) {
            this.tasks = [];
            this.saveTasks();
            this.renderTasks();
            this.showNotification('Все задачи удалены');
        }
    }

    getTaskStatus(task) {
        if (task.completed) return 'completed';
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const taskDate = new Date(task.date);
        taskDate.setHours(0, 0, 0, 0);
        
        if (taskDate < today) {
            return 'overdue';
        }
        return 'planned';
    }

    renderTasks() {
        this.plannedList.innerHTML = '';
        this.completedList.innerHTML = '';
        this.overdueList.innerHTML = '';
        
        let plannedCount = 0;
        let completedCount = 0;
        let overdueCount = 0;
        
        const sortedTasks = [...this.tasks].sort((a, b) => {
            return new Date(a.date) - new Date(b.date);
        });
        
        sortedTasks.forEach(task => {
            const status = this.getTaskStatus(task);
            const taskElement = this.createTaskElement(task);
            
            switch(status) {
                case 'planned':
                    this.plannedList.appendChild(taskElement);
                    plannedCount++;
                    break;
                case 'completed':
                    this.completedList.appendChild(taskElement);
                    completedCount++;
                    break;
                case 'overdue':
                    this.overdueList.appendChild(taskElement);
                    overdueCount++;
                    break;
            }
        });
        
        this.plannedCount.textContent = plannedCount;
        this.completedCount.textContent = completedCount;
        this.overdueCount.textContent = overdueCount;
    }

    createTaskElement(task) {
        const li = document.createElement('li');
        li.className = 'task-item';
        li.dataset.id = task.id;
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = task.completed;
        checkbox.addEventListener('change', () => this.toggleTask(task.id));
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'task-content';
        
        const textDiv = document.createElement('div');
        textDiv.className = 'task-text';
        textDiv.textContent = task.text;
        
        const dateDiv = document.createElement('div');
        dateDiv.className = 'task-date';
        
        const status = this.getTaskStatus(task);
        if (status === 'overdue' && !task.completed) {
            dateDiv.classList.add('overdue');
            dateDiv.innerHTML = `⚠️ Просрочено: ${this.formatDate(task.date)}`;
        } else {
            dateDiv.innerHTML = `📅 ${this.formatDate(task.date)}`;
        }
        
        contentDiv.appendChild(textDiv);
        contentDiv.appendChild(dateDiv);
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-task';
        deleteBtn.innerHTML = '✖';
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.deleteTask(task.id);
        });
        
        li.appendChild(checkbox);
        li.appendChild(contentDiv);
        li.appendChild(deleteBtn);
        
        return li;
    }

    formatDate(dateString) {
        const options = { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            weekday: 'short'
        };
        return new Date(dateString).toLocaleDateString('ru-RU', options);
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 1000;
            animation: slideInRight 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 2000);
    }
}

const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);


document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});