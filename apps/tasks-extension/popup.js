const STORAGE_KEY = 'quick_tasks';
const countLabel = document.getElementById('countLabel');
const pendingCountEl = document.getElementById('pendingCount');
const doneCountEl = document.getElementById('doneCount');
const taskTabs = document.getElementById('taskTabs');
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const clearBtn = document.getElementById('clearDoneBtn');

let activeTab = 'pending';
let draggedId = null;

function createSvgIcon(paths, size = 14) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    paths.forEach(d => {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', d);
        svg.appendChild(path);
    });
    return svg;
}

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
    const pendingTasks = tasks.filter(t => !t.done);
    const doneTasks = tasks.filter(t => t.done);
    const visible = activeTab === 'done' ? doneTasks : pendingTasks;

    countLabel.textContent = `${pendingTasks.length} PENDING`;
    pendingCountEl.textContent = String(pendingTasks.length);
    doneCountEl.textContent = String(doneTasks.length);

    if (!visible.length) {
        const empty = document.createElement('li');
        empty.className = 'empty';
        const icon = createSvgIcon(
            activeTab === 'done'
                ? ['M9 11l3 3L22 4', 'M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11']
                : ['M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2', 'M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2', 'M9 14l2 2 4-4'],
            28
        );
        icon.classList.add('empty-icon');
        const title = document.createElement('span');
        title.textContent = activeTab === 'done' ? 'No completed tasks yet' : 'All caught up';
        const sub = document.createElement('span');
        sub.className = 'empty-sub';
        sub.textContent = activeTab === 'done' ? 'Checked tasks will appear here.' : 'Add a task above to get started.';
        empty.append(icon, title, sub);
        taskList.replaceChildren(empty);
        return;
    }

    taskList.replaceChildren(...visible.map(task => {
        const li = document.createElement('li');
        li.className = 'task';
        li.classList.toggle('is-done', Boolean(task.done));
        li.draggable = true;
        li.dataset.id = task.id;

        const handle = document.createElement('span');
        handle.className = 'drag-handle';
        handle.title = 'Drag to reorder';
        handle.appendChild(createSvgIcon([
            'M9 5h.01', 'M9 12h.01', 'M9 19h.01',
            'M15 5h.01', 'M15 12h.01', 'M15 19h.01'
        ], 14));

        const label = document.createElement('label');
        label.className = 'task-label';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-check';
        checkbox.checked = Boolean(task.done);
        checkbox.addEventListener('change', async () => {
            const current = await loadTasks();
            const updated = current.map(t => (t.id === task.id ? { ...t, done: checkbox.checked } : t));
            await saveTasks(updated);
        });
        const text = document.createElement('span');
        text.textContent = task.text;
        label.append(checkbox, text);

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'task-edit';
        editBtn.title = 'Edit task';
        editBtn.setAttribute('aria-label', 'Edit task');
        editBtn.appendChild(createSvgIcon([
            'M12 20h9',
            'M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z'
        ], 14));
        editBtn.addEventListener('click', e => {
            e.preventDefault();
            const input = document.createElement('input');
            input.type = 'text';
            input.className = 'task-edit-input';
            input.maxLength = 160;
            input.value = task.text;
            let doneEditing = false;

            const finish = async save => {
                if (doneEditing) return;
                doneEditing = true;
                const nextText = input.value.trim();
                if (save && nextText && nextText !== task.text) {
                    const current = await loadTasks();
                    await saveTasks(current.map(t => (t.id === task.id ? { ...t, text: nextText } : t)));
                } else {
                    render(await loadTasks());
                }
            };

            input.addEventListener('keydown', ev => {
                if (ev.key === 'Enter') finish(true);
                if (ev.key === 'Escape') finish(false);
            });
            input.addEventListener('blur', () => finish(true));

            text.replaceWith(input);
            input.focus();
            input.select();
        });

        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'task-del';
        del.title = 'Delete task';
        del.setAttribute('aria-label', 'Delete task');
        del.appendChild(createSvgIcon([
            'M3 6h18',
            'M8 6V4h8v2',
            'M19 6l-1 14H6L5 6',
            'M10 11v6',
            'M14 11v6'
        ], 14));
        del.addEventListener('click', async () => {
            const current = await loadTasks();
            await saveTasks(current.filter(t => t.id !== task.id));
        });

        li.addEventListener('dragstart', e => {
            draggedId = task.id;
            li.classList.add('is-dragging');
            e.dataTransfer.effectAllowed = 'move';
        });
        li.addEventListener('dragend', () => {
            draggedId = null;
            li.classList.remove('is-dragging');
            document.querySelectorAll('.task.is-over').forEach(el => el.classList.remove('is-over'));
        });
        li.addEventListener('dragover', e => {
            e.preventDefault();
            if (draggedId && draggedId !== task.id) li.classList.add('is-over');
        });
        li.addEventListener('dragleave', () => li.classList.remove('is-over'));
        li.addEventListener('drop', async e => {
            e.preventDefault();
            li.classList.remove('is-over');
            if (!draggedId || draggedId === task.id) return;
            const current = await loadTasks();
            const fromIdx = current.findIndex(t => t.id === draggedId);
            const toIdx = current.findIndex(t => t.id === task.id);
            if (fromIdx === -1 || toIdx === -1) return;
            const [moved] = current.splice(fromIdx, 1);
            current.splice(toIdx, 0, moved);
            await saveTasks(current);
        });

        li.append(handle, label, editBtn, del);
        return li;
    }));
}

taskTabs.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', async () => {
        activeTab = btn.dataset.tab;
        taskTabs.querySelectorAll('.tab').forEach(b => b.classList.toggle('is-active', b === btn));
        render(await loadTasks());
    });
});

taskForm.addEventListener('submit', async e => {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return;
    taskInput.value = '';
    const tasks = await loadTasks();
    tasks.unshift({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text, done: false });
    if (activeTab !== 'pending') {
        activeTab = 'pending';
        taskTabs.querySelectorAll('.tab').forEach(b => b.classList.toggle('is-active', b.dataset.tab === 'pending'));
    }
    await saveTasks(tasks);
});

clearBtn.addEventListener('click', async () => {
    const tasks = await loadTasks();
    await saveTasks(tasks.filter(t => t.done));
});

loadTasks().then(saveTasks).then(() => taskInput.focus());
