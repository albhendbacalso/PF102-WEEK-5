let tasks = [];

const addBtn = document.getElementById("addBtn");
const refreshBtn = document.getElementById("refreshBtn");

addBtn.addEventListener("click", handleAddTask);
refreshBtn.addEventListener("click", refreshTasks);

// Format time MM:SS
function formatTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
}

// Add task
function addTask(text) {
    if (!text.trim()) return;

    const task = {
        text,
        timeLeft: 60,
        intervalId: null,
        paused: false
    };

    tasks.push(task);
    startTimer(tasks.length - 1);
    renderTasks();
}

// Timer
function startTimer(i) {
    const t = tasks[i];

    t.intervalId = setInterval(() => {
        if (!t.paused) {
            t.timeLeft--;

            if (t.timeLeft <= 0) {
                clearInterval(t.intervalId);
                showNotification("Task expired", "warning");
            }

            renderTasks();
        }
    }, 1000);
}

// Pause / Resume
function togglePause(i) {
    tasks[i].paused = !tasks[i].paused;
    renderTasks();
}

// Delete
function deleteTask(i) {
    if (tasks[i].intervalId) {
        clearInterval(tasks[i].intervalId);
    }

    tasks.splice(i, 1);
    renderTasks();
}

// Render
function renderTasks(filter = "") {
    const list = document.getElementById("taskList");
    list.innerHTML = "";

    tasks
        .filter(t => t.text.toLowerCase().includes(filter.toLowerCase()))
        .forEach((t, i) => {
            const div = document.createElement("div");
            div.className = "task" + (t.timeLeft <= 0 ? " expired" : "");

            div.innerHTML = `
                <span>${t.text}</span>
                <span class="timer">${formatTime(t.timeLeft)}</span>
                <button onclick="togglePause(${i})">${t.paused ? "Resume" : "Pause"}</button>
                <button onclick="deleteTask(${i})">Delete</button>
            `;

            list.appendChild(div);
        });
}

// Add with loading
function handleAddTask() {
    const input = document.getElementById("taskInput");

    addBtn.disabled = true;
    addBtn.classList.add("loading");

    setTimeout(() => {
        addTask(input.value);
        input.value = "";

        addBtn.disabled = false;
        addBtn.classList.remove("loading");

        showNotification("Task added", "success");
    }, 1000);
}

// Debounce
function debounce(func, delay) {
    let t;

    return (...args) => {
        clearTimeout(t);
        t = setTimeout(() => func(...args), delay);
    };
}

// Search
document.getElementById("search").addEventListener(
    "input",
    debounce(e => {
        renderTasks(e.target.value);
    }, 300)
);

// Notifications
function showNotification(msg, type = "success") {
    const n = document.createElement("div");

    n.className = `notification ${type}`;
    n.innerText = msg;

    document.getElementById("notifications").appendChild(n);

    setTimeout(() => {
        n.classList.add("fade-out");
        setTimeout(() => n.remove(), 300);
    }, 3000);
}

// Refresh
function refreshTasks() {
    refreshBtn.disabled = true;

    setTimeout(() => {
        tasks = [
            { text: "Sample Task 1", timeLeft: 60, paused: false },
            { text: "Sample Task 2", timeLeft: 60, paused: false }
        ];

        tasks.forEach((_, i) => startTimer(i));

        renderTasks();
        refreshBtn.disabled = false;

        showNotification("Tasks refreshed", "success");
    }, 2000);
}