
let tasks = [];

try {
    const savedTasks = localStorage.getItem("taskflowTasks");

    tasks = savedTasks ? JSON.parse(savedTasks) : [
        { id: 1, title: "Complete HTML", priority: "high", status: "todo" },
        { id: 2, title: "Learn CSS", priority: "medium", status: "doing" },
        { id: 3, title: "Practice JavaScript", priority: "high", status: "todo" },
        { id: 4, title: "Create Portfolio", priority: "low", status: "done" },
        { id: 5, title: "Study React", priority: "medium", status: "todo" },
        { id: 6, title: "Build a Project", priority: "high", status: "doing" }
    ];
} catch (error) {
    tasks = [];
    console.error("Unable to load tasks:", error);
}

// Save tasks
function saveTasks() {
    try {
        localStorage.setItem("taskflowTasks", JSON.stringify(tasks));
    } catch (error) {
        console.error("Unable to save tasks:", error);
    }
}

// 2. Add Search and Import controls
const addTaskSection = document.querySelector(".add-task");

const searchInput = document.createElement("input");
searchInput.type = "text";
searchInput.id = "searchInput";
searchInput.placeholder = "Search tasks...";
searchInput.style.width = "100%";
searchInput.style.marginTop = "15px";

const importButton = document.createElement("button");
importButton.textContent = "Import Sample Tasks";
importButton.type = "button";
importButton.style.marginTop = "10px";

const message = document.createElement("p");
message.id = "message";
message.style.marginTop = "10px";

addTaskSection.appendChild(searchInput);
addTaskSection.appendChild(importButton);
addTaskSection.appendChild(message);

// Search text
let searchText = "";

// 3. Display tasks
function render() {
    const columns = document.querySelectorAll(".column");

    columns.forEach(column => {
        column.querySelector(".task-list").innerHTML = "";
    });

    const filteredTasks = tasks.filter(task =>
        task.title.toLowerCase().includes(searchText.toLowerCase())
    );

    filteredTasks.forEach(task => {
        const column = document.querySelector(
            `.column[data-status="${task.status}"]`
        );

        if (!column) return;

        const taskList = column.querySelector(".task-list");

        const card = document.createElement("div");
        card.className = "task-card";
        card.draggable=true;
        card.dataset.id=task.id;

        const heading = document.createElement("h3");
        heading.textContent = task.title;

        const priority = document.createElement("span");
        priority.className = `priority priority-${task.priority}`;
        priority.textContent = task.priority.toUpperCase() + " PRIORITY";

        const controls = document.createElement("div");
        controls.style.marginTop = "10px";

        if (task.status !== "todo") {
            const leftButton = document.createElement("button");
            leftButton.textContent = "←";
            leftButton.type = "button";
            leftButton.dataset.action = "left";
            leftButton.dataset.id = task.id;
            leftButton.style.marginRight = "5px";
            controls.appendChild(leftButton);
        }

        if (task.status !== "done") {
            const rightButton = document.createElement("button");
            rightButton.textContent = "→";
            rightButton.type = "button";
            rightButton.dataset.action = "right";
            rightButton.dataset.id = task.id;
            rightButton.style.marginRight = "5px";
            controls.appendChild(rightButton);
        }

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = task.id;
        controls.appendChild(deleteButton);

        card.appendChild(heading);
        card.appendChild(priority);
        card.appendChild(controls);

        taskList.appendChild(card);
    });

    // Update task counts
    document.getElementById("todoCount").textContent =
        `(${tasks.filter(t => t.status === "todo").length})`;

    document.getElementById("doingCount").textContent =
        `(${tasks.filter(t => t.status === "doing").length})`;

    document.getElementById("doneCount").textContent =
        `(${tasks.filter(t => t.status === "done").length})`;
}

// 4. Add a new task
const taskForm = document.getElementById("taskForm");

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const taskInput = document.getElementById("taskInput");
    const priorityInput = document.getElementById("priorityInput");

    const title = taskInput.value.trim();

    if (title === "") {
        message.textContent = "Please enter a task name.";
        return;
    }

    const newTask = {
        id: Date.now(),
        title: title,
        priority: priorityInput.value,
        status: "todo"
    };

    tasks.push(newTask);

    saveTasks();
    taskForm.reset();
    message.textContent = "Task added successfully!";
    render();
});

// 5. Move and delete tasks
document.getElementById("board").addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const taskId = Number(button.dataset.id);
    const action = button.dataset.action;

    const task = tasks.find(t => t.id === taskId);

    if (action === "delete") {
        tasks = tasks.filter(t => t.id !== taskId);
    } else if (task) {
        const statuses = ["todo", "doing", "done"];
        const currentIndex = statuses.indexOf(task.status);

        if (action === "right" && currentIndex < 2) {
            task.status = statuses[currentIndex + 1];
        }

        if (action === "left" && currentIndex > 0) {
            task.status = statuses[currentIndex - 1];
        }
    }

    saveTasks();
    render();
});

// 6. Search tasks by title
searchInput.addEventListener("input", function() {
    searchText = searchInput.value.trim();
    render();
});

// 7. Import 5 sample tasks from public API
importButton.addEventListener("click", async function() {
    message.textContent = "Loading sample tasks...";
    importButton.disabled = true;

    try {
        const response = await fetch(
            "https://jsonplaceholder.typicode.com/todos?_limit=5"
        );

        if (!response.ok) {
            throw new Error("Failed to fetch tasks");
        }

        const sampleTasks = await response.json();

        sampleTasks.forEach(item => {
            tasks.push({
                id: Date.now() + Math.random(),
                title: item.title,
                priority: "medium",
                status: item.completed ? "done" : "todo"
            });
        });

        saveTasks();
        render();

        message.textContent = "5 sample tasks imported successfully!";
    } catch (error) {
        message.textContent = "Error: Unable to import tasks. Please try again.";
        console.error(error);
    } finally {
        importButton.disabled = false;
    }
});

// Save and display tasks when the page opens
saveTasks();
render();

let draggedTaskId = null;

const board = document.getElementById("board");

// When dragging starts
board.addEventListener("dragstart", function(event) {
    const card = event.target.closest(".task-card");

    if (!card) return;

    draggedTaskId = card.dataset.id;

    event.dataTransfer.setData("text/plain", draggedTaskId);
    event.dataTransfer.effectAllowed = "move";
});

// Allow dropping into columns
board.addEventListener("dragover", function(event) {
    const column = event.target.closest(".column");

    if (!column) return;

    event.preventDefault();
    column.classList.add("drag-over");
});

// Remove highlight when leaving a column
board.addEventListener("dragleave", function(event) {
    const column = event.target.closest(".column");

    if (!column) return;

    if (!column.contains(event.relatedTarget)) {
        column.classList.remove("drag-over");
    }
});

// Drop task into another column
board.addEventListener("drop", function(event) {
    const column = event.target.closest(".column");

    if (!column) return;

    event.preventDefault();

    const taskId = Number(
        event.dataTransfer.getData("text/plain") || draggedTaskId
    );

    const newStatus = column.dataset.status;

    const task = tasks.find(t => t.id === taskId);

    if (task && newStatus) {
        task.status = newStatus;
        saveTasks();
        render();
    }

    document.querySelectorAll(".column").forEach(col => {
        col.classList.remove("drag-over");
    });

    draggedTaskId = null;
});

// Clean up after dragging
board.addEventListener("dragend", function() {
    document.querySelectorAll(".column").forEach(col => {
        col.classList.remove("drag-over");
    });

    draggedTaskId = null;
});