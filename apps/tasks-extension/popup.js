const STORAGE_KEY = 'quick_tasks';
const countLabel = document.getElementById('countLabel');
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const clearDoneBtn = document.getElementById('clearDoneBtn');

async function loadTasks() {
    const data = await chrome.storage.local.get({ [STORAGE_KEY]: [] });
    return Array.isArray(data[STORAGE_KEY]) ? data[STORAGE_KEY] : [];
}

async function saveTasks(tasks) {
    await chrome.storage.local.set({ [STORAGE_KEY]: tasks });
    const pending = tasks.filter(t => !t.done).length;
    await chrome.action.setBadgeText({ text: pending > 0 ? String(pending) : '' });
    await chrome.action.setBadgeBackgroundColor({ color: '#ffb000' });
    render(tasks);
}

function render(tasks) {
    const pending = tasks.filter(t => !t.done).length;
    countLabel.textContent = `${pending} PENDING`;

    if (!tasks.length) {
        const empty = document.createElement('li');
        empty.className = 'empty';
        empty.textContent = 'No tasks yet.';
        taskList.replaceChildren(empty);
        return;
    }

    taskList.replaceChildren(...tasks.map(task => {
        const li = document.createElement('li');
        li.className = 'task';
        li.classList.toggle('is-done', Boolean(task.done));

        const label = document.createElement('label');
        label.className = 'task-label';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = Boolean(task.done);
        checkbox.addEventListener('change', async () => {
            const current = await loadTasks();
            const updated = current.map(t => (t.id === task.id ? { ...t, done: checkbox.checked } : t));
            await saveTasks(updated);
        });
        const text = document.createElement('span');
        text.textContent = task.text;
        label.append(checkbox, text);

        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'task-del';
        del.textContent = '×';
        del.title = 'Delete task';
        del.addEventListener('click', async () => {
            const current = await loadTasks();
            await saveTasks(current.filter(t => t.id !== task.id));
        });

        li.append(label, del);
        return li;
    }));
}

taskForm.addEventListener('submit', async e => {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return;
    taskInput.value = '';
    const tasks = await loadTasks();
    tasks.unshift({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text, done: false });
    await saveTasks(tasks);
});

clearDoneBtn.addEventListener('click', () => saveTasks([]));

loadTasks().then(saveTasks).then(() => taskInput.focus());
