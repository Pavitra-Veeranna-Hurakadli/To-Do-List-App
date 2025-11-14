
const STORAGE_KEY = 'todos';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const clearCompletedBtn = document.getElementById('clear-completed');
const exportBtn = document.getElementById('export-json');

let todos = [];

function loadTodos(){
	try{
		const raw = localStorage.getItem(STORAGE_KEY);
		if(!raw) { todos = []; return; }
		const parsed = JSON.parse(raw);
		if(Array.isArray(parsed)) todos = parsed;
		else todos = [];
	}catch(e){
		console.error('Failed to load todos', e);
		todos = [];
	}
}

function saveTodos(){
	try{
		localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
	}catch(e){
		console.error('Failed to save todos', e);
	}
}

function createTodo(text){
	return {
		id: Date.now().toString(36) + Math.random().toString(36).slice(2,6),
		text: text,
		completed: false,
		createdAt: new Date().toISOString(),
	};
}

function addTodo(text){
	const t = createTodo(text);
	todos.unshift(t);
	saveTodos();
	renderTodos();
}

function deleteTodo(id){
	todos = todos.filter(t => t.id !== id);
	saveTodos();
	renderTodos();
}

function toggleComplete(id){
	const idx = todos.findIndex(t => t.id === id);
	if(idx === -1) return;
	todos[idx].completed = !todos[idx].completed;
	saveTodos();
	renderTodos();
}

function clearCompleted(){
	todos = todos.filter(t => !t.completed);
	saveTodos();
	renderTodos();
}

function exportJSON(){
	const data = JSON.stringify(todos, null, 2);
	const blob = new Blob([data], {type: 'application/json'});
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = 'todos.json';
	document.body.appendChild(a);
	a.click();
	a.remove();
	URL.revokeObjectURL(url);
}

function createTodoElement(todo){
	const li = document.createElement('li');
	li.className = 'todo-item';
	li.dataset.id = todo.id;

	const left = document.createElement('div');
	left.className = 'todo-left';

	const checkbox = document.createElement('input');
	checkbox.type = 'checkbox';
	checkbox.checked = !!todo.completed;
	checkbox.addEventListener('change', ()=> toggleComplete(todo.id));

	const title = document.createElement('div');
	title.className = 'todo-title' + (todo.completed ? ' completed' : '');
	title.textContent = todo.text;

	left.appendChild(checkbox);
	left.appendChild(title);

	const actions = document.createElement('div');
	actions.className = 'todo-actions';

	const time = document.createElement('div');
	time.className = 'small';
	const d = new Date(todo.createdAt);
	time.textContent = d.toLocaleString();

	const del = document.createElement('button');
	del.className = 'btn-icon btn-delete';
	del.title = 'Delete';
	del.textContent = 'Delete';
	del.addEventListener('click', ()=> deleteTodo(todo.id));

	actions.appendChild(time);
	actions.appendChild(del);

	li.appendChild(left);
	li.appendChild(actions);

	return li;
}

function renderTodos(){
	list.innerHTML = '';
	if(todos.length === 0){
		const p = document.createElement('p');
		p.className = 'small';
		p.textContent = 'No tasks yet. Add one above.';
		list.appendChild(p);
		return;
	}

	todos.forEach(todo => {
		const el = createTodoElement(todo);
		list.appendChild(el);
	});
}


form.addEventListener('submit', (e)=>{
	e.preventDefault();
	const text = input.value.trim();
	if(!text) return;
	addTodo(text);
	input.value = '';
	input.focus();
});

clearCompletedBtn.addEventListener('click', ()=>{
	clearCompleted();
});

exportBtn.addEventListener('click', ()=>{
	exportJSON();
});


loadTodos();
renderTodos();
