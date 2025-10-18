const input = document.getElementById('task-input');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const tasksCount = document.getElementById('tasks-count');
const filters = document.querySelectorAll('input[name="filter"]');

let tasks = [];

function getRandomDelay() {
  return Math.floor(Math.random() * 3000) + 2000;
}

const renderTasks = () => {
  const filter = document.querySelector('input[name="filter"]:checked').value;
    taskList.innerHTML = '';
    const filteredTasks = tasks.filter(task => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true; 
  });
    if (filteredTasks.length === 0) {
    const emptyMessage = document.createElement('li');
    emptyMessage.textContent = 'Нет задач для отображения';
    emptyMessage.style.textAlign = 'center';
    emptyMessage.style.color = '#999';
    emptyMessage.style.fontStyle = 'italic';
    taskList.appendChild(emptyMessage);
    return;
  }
  
  filteredTasks.forEach((task) => {
    const li = document.createElement('li');
    li.className = task.completed ? 'completed' : '';
    
    setTimeout(() => {
      li.classList.add('slide-in');
    }, 10);
    
    li.innerHTML = `
      <div class="checkbox-container">
        <input type="checkbox" ${task.completed ? 'checked' : ''} data-id="${task.id}" class="task-checkbox">
        <div class="spinner" style="display: none;"></div>
      </div>
      <span class="task-text">${task.text}</span>
      <div class="delete-container">
        <button class="delete-btn" data-id="${task.id}">🗑️</button>
        <div class="spinner" style="display: none;"></div>
      </div>
    `;
    
    taskList.appendChild(li);
    
    const checkbox = li.querySelector('.task-checkbox');
    const deleteBtn = li.querySelector('.delete-btn');
    const checkboxSpinner = li.querySelector('.checkbox-container .spinner');
    const deleteSpinner = li.querySelector('.delete-container .spinner');
    
    checkbox.onchange = async (e) => {
      deleteBtn.classList.add('blocked');
      checkbox.style.display = 'none';
      checkboxSpinner.style.display = 'inline-block';
      
      await new Promise(resolve => setTimeout(resolve, getRandomDelay()));
      
      const taskId = e.target.dataset.id;
      const taskIndex = tasks.findIndex(t => t.id == taskId);
      if (taskIndex !== -1) {
        tasks[taskIndex].completed = e.target.checked;
      }
      
      deleteBtn.classList.remove('blocked');
      checkbox.style.display = 'inline-block';
      checkboxSpinner.style.display = 'none';
      
      renderTasks();
    };
    
    deleteBtn.onclick = async (e) => {
      const taskId = e.target.dataset.id;
      const li = e.target.closest('li');
      
      checkbox.classList.add('blocked');
      deleteBtn.style.display = 'none';
      deleteSpinner.style.display = 'inline-block';
      
      await new Promise(resolve => setTimeout(resolve, getRandomDelay()));      
      li.classList.remove('slide-in');
      li.classList.add('slide-out');
      
      li.addEventListener('animationend', () => {
        tasks = tasks.filter(t => t.id != taskId);        
        renderTasks();
      }, { once: true });
    };
  });
  
  const activeTasksCount = tasks.filter(t => !t.completed).length;
  tasksCount.textContent = `Осталось задач: ${activeTasksCount}`;
};

addBtn.onclick = async () => {
  const value = input.value.trim();
  if (!value) return;
  
  input.disabled = true;
  input.classList.add('blocked');
  addBtn.disabled = true;
  addBtn.innerHTML = '<div class="spinner"></div>';
  
  await new Promise(resolve => setTimeout(resolve, getRandomDelay()));
  
  const newTask = {
    id: Date.now(), 
    text: value,
    completed: false
  };
  
  tasks.push(newTask);
  
  input.disabled = false;
  input.classList.remove('blocked');
  addBtn.disabled = false;
  addBtn.innerHTML = '+';
  
  input.value = '';
    renderTasks();
};

input.oninput = () => {
  addBtn.disabled = input.value.trim() === '';
};

filters.forEach(radio => radio.onchange = renderTasks);

document.addEventListener('DOMContentLoaded', () => {
  const savedTasks = localStorage.getItem('tasks');
  if (savedTasks) {
    tasks = JSON.parse(savedTasks);
  }
  
  renderTasks();
  
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !addBtn.disabled) {
      addBtn.click();
    }
  });
});

window.addEventListener('beforeunload', () => {
  localStorage.setItem('tasks', JSON.stringify(tasks));
});