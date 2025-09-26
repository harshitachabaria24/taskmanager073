// ---------------- LOCAL STORAGE & ELEMENTS ----------------
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const addTaskBtn = document.getElementById('addTaskBtn');

const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const taskSection = document.getElementById('taskSection');
const userDisplay = document.getElementById('userDisplay');

const taskTitleInput = document.getElementById('taskTitle');
const taskStatusInput = document.getElementById('taskStatus');
const taskListDiv = document.getElementById('taskList');

// ---------------- LOGIN ----------------
loginBtn.addEventListener('click', function(e) {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    if (!username || !password) {
        alert("Please enter username and password!");
        return;
    }

    localStorage.setItem("currentUser", username);
    userDisplay.textContent = username;

    loginForm.style.display = 'none';
    registerForm.style.display = 'none';
    taskSection.style.display = 'block';

    loadTasks();
});

// ---------------- LOGOUT ----------------
logoutBtn.addEventListener('click', function() {
    localStorage.removeItem("currentUser");
    taskSection.style.display = 'none';
    loginForm.style.display = 'block';
});

// ---------------- ADD TASK ----------------
addTaskBtn.addEventListener('click', async function(e) {
    e.preventDefault();
    const title = taskTitleInput.value.trim();
    const status = taskStatusInput.value;
    const createdBy = localStorage.getItem("currentUser") || "unknown";

    if (!title) {
        alert("Enter task title!");
        return;
    }

    try {
        const response = await fetch('http://localhost:8080/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, status, createdBy, assignedTo: createdBy })
        });

        if (response.ok) {
            taskTitleInput.value = '';
            taskStatusInput.value = 'To-Do';
            loadTasks();
        } else {
            alert("Error adding task");
        }
    } catch (err) {
        console.error(err);
        alert("Cannot connect to backend");
    }
});

// ---------------- LOAD TASKS ----------------
async function loadTasks() {
    try {
        const response = await fetch('http://localhost:8080/api/tasks');
        const tasks = await response.json();

        taskListDiv.innerHTML = '';
        if (tasks.length === 0) {
            taskListDiv.innerHTML = '<p>No tasks yet!</p>';
            return;
        }

        tasks.forEach(task => {
            const div = document.createElement('div');
            div.className = 'task-card fade-in';
            
            // Editable Title
            const titleEl = document.createElement('input');
            titleEl.type = 'text';
            titleEl.value = task.title;
            titleEl.className = 'task-title-input';

            // Status Dropdown
            const statusEl = document.createElement('select');
            ['To-Do', 'In Progress', 'Done'].forEach(s => {
                const opt = document.createElement('option');
                opt.value = s;
                opt.textContent = s;
                if (s === task.status) opt.selected = true;
                statusEl.appendChild(opt);
            });

            // Update button
            const updateBtn = document.createElement('button');
            updateBtn.textContent = 'Update';
            updateBtn.className = 'btn update-btn';
            updateBtn.addEventListener('click', async () => {
                const updatedTitle = titleEl.value.trim();
                const updatedStatus = statusEl.value;

                try {
                    const res = await fetch(`http://localhost:8080/api/tasks/${task.id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ ...task, title: updatedTitle, status: updatedStatus })
                    });

                    if (res.ok) loadTasks();
                    else alert("Update failed");
                } catch (err) {
                    console.error(err);
                    alert("Cannot connect to backend");
                }
            });

            // Delete button
            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'Delete';
            deleteBtn.className = 'btn delete-btn';
            deleteBtn.addEventListener('click', async () => {
                try {
                    const res = await fetch(`http://localhost:8080/api/tasks/${task.id}`, { method: 'DELETE' });
                    if (res.ok) loadTasks();
                    else alert("Delete failed");
                } catch (err) {
                    console.error(err);
                    alert("Cannot connect to backend");
                }
            });

            // ---------------- FILE UPLOAD ----------------
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.className = 'file-input';

            const uploadBtn = document.createElement('button');
            uploadBtn.textContent = 'Upload';
            uploadBtn.className = 'btn upload-btn';
            uploadBtn.addEventListener('click', async () => {
                if (!fileInput.files.length) {
                    alert("Choose a file first!");
                    return;
                }
                const formData = new FormData();
                formData.append("file", fileInput.files[0]);

                try {
                    const res = await fetch(`http://localhost:8080/api/tasks/upload/${task.id}`, {
                        method: 'POST',
                        body: formData
                    });

                    if (res.ok) {
                        const url = await res.text();
                        alert("File uploaded! " + url);
                        loadTasks();
                    } else {
                        alert("Upload failed");
                    }
                } catch (err) {
                    console.error(err);
                    alert("Cannot connect to backend");
                }
            });

            // Attachment Link (if exists)
            if (task.attachmentUrl) {
                const link = document.createElement('a');
                link.href = task.attachmentUrl;
                link.textContent = "View Attachment";
                link.target = "_blank";
                div.appendChild(link);
            }

            div.appendChild(titleEl);
            div.appendChild(statusEl);
            div.appendChild(updateBtn);
            div.appendChild(deleteBtn);
            div.appendChild(fileInput);
            div.appendChild(uploadBtn);

            taskListDiv.appendChild(div);
        });

    } catch (err) {
        console.error(err);
        alert("Cannot fetch tasks from backend");
    }
}

// ---------------- REGISTER / SWITCH FORMS ----------------
document.getElementById('showRegisterLink').addEventListener('click', function(e){
    e.preventDefault();
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
});

document.getElementById('showLoginLink').addEventListener('click', function(e){
    e.preventDefault();
    registerForm.style.display = 'none';
    loginForm.style.display = 'block';
});

// ---------------- INITIAL LOAD ----------------
window.onload = function() {
    const currentUser = localStorage.getItem("currentUser");
    if (currentUser) {
        userDisplay.textContent = currentUser;
        loginForm.style.display = 'none';
        taskSection.style.display = 'block';
        loadTasks();
    } else {
        loginForm.style.display = 'block';
        taskSection.style.display = 'none';
    }
};
