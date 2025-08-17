// Global variables
let complaints = JSON.parse(localStorage.getItem('complaints')) || [];
let collectors = JSON.parse(localStorage.getItem('collectors')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let currentCollector = null;
let selectedTask = null;

// Verificar se o usuário está logado e é um coletor
if (!currentUser || currentUser.type !== 'collector') {
    window.location.href = 'login.html';
} else {
    // Obter dados completos do coletor
    const collector = collectors.find(c => c.id === currentUser.id);
    if (collector) {
        currentCollector = collector;
    } else {
        window.location.href = 'login.html';
    }
}

// DOM Elements
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const loginSection = document.getElementById('loginSection');
    const dashboardContainer = document.getElementById('dashboardContainer');
    
    // Mostrar dashboard diretamente, já que o login é verificado no início do script
    showDashboard();
    
    // Adicionar evento de logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('currentUser');
            window.location.href = 'login.html';
        });
    }
    
    // Tab navigation
    const tabButtons = document.querySelectorAll('.tab-button');
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons and tabs
            tabButtons.forEach(btn => btn.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
            
            // Add active class to clicked button and corresponding tab
            this.classList.add('active');
            document.getElementById(this.dataset.tab).classList.add('active');
            
            // Load data for the active tab
            if (this.dataset.tab === 'profileTab') {
                loadProfileData();
            }
        });
    });
    
    // Change password form
    const changePasswordForm = document.getElementById('changePasswordForm');
    if (changePasswordForm) {
        changePasswordForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const currentPassword = document.getElementById('currentPassword').value;
            const newPassword = document.getElementById('newPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            
            // Find the collector in the collectors array
            const collectorIndex = collectors.findIndex(c => c.id === currentCollector.id);
            
            if (collectorIndex === -1) {
                alert('Erro ao alterar senha. Usuário não encontrado.');
                return;
            }
            
            // Check if current password is correct
            if (collectors[collectorIndex].password !== currentPassword) {
                alert('Senha atual incorreta.');
                return;
            }
            
            // Check if new passwords match
            if (newPassword !== confirmPassword) {
                alert('As novas senhas não coincidem.');
                return;
            }
            
            // Update password
            collectors[collectorIndex].password = newPassword;
            localStorage.setItem('collectors', JSON.stringify(collectors));
            
            alert('Senha alterada com sucesso!');
            changePasswordForm.reset();
        });
    }
});

// Show dashboard and load data
function showDashboard() {
    document.getElementById('loginSection').classList.add('hidden');
    document.getElementById('dashboardContainer').classList.remove('hidden');
    
    // Update collector name and task count
    document.getElementById('collectorName').textContent = currentCollector.name;
    
    // Load tasks data
    loadTasks();
    
    // Load profile data
    loadProfileData();
}

// Load tasks data
function loadTasks() {
    // Get complaints from localStorage
    complaints = JSON.parse(localStorage.getItem('complaints')) || [];
    
    // Filter tasks assigned to current collector
    const assignedTasks = complaints.filter(c => c.assignedTo === currentCollector.id && c.status === 'in_progress');
    const completedTasks = complaints.filter(c => c.assignedTo === currentCollector.id && c.status === 'completed');
    
    // Update task count
    document.getElementById('taskCount').textContent = assignedTasks.length;
    
    // Display tasks in respective lists
    displayTasksList(assignedTasks, 'assignedComplaints');
    displayTasksList(completedTasks, 'completedTasks');
}

// Display tasks in a list
function displayTasksList(tasks, elementId) {
    const element = document.getElementById(elementId);
    
    if (tasks.length === 0) {
        element.innerHTML = '<p>Nenhuma tarefa encontrada.</p>';
        return;
    }
    
    element.innerHTML = tasks.map(task => `
        <div class="complaint-item" data-id="${task.id}">
            <h4>${task.address}</h4>
            <p>ID: ${task.id}</p>
            <p>Data: ${formatDate(task.date)}</p>
        </div>
    `).join('');
    
    // Add click event to task items
    const taskItems = element.querySelectorAll('.complaint-item');
    taskItems.forEach(item => {
        item.addEventListener('click', function() {
            const taskId = this.dataset.id;
            const task = complaints.find(c => c.id === taskId);
            
            if (task) {
                selectedTask = task;
                displayTaskDetails(task);
            }
        });
    });
}

// Display task details
function displayTaskDetails(task) {
    // Determine which details container to use based on task status
    const detailsContainerId = task.status === 'completed' ? 'completedTaskDetails' : 'taskDetails';
    const detailsContainer = document.getElementById(detailsContainerId);
    
    // Display task details
    detailsContainer.innerHTML = `
        <h3>Detalhes da Tarefa</h3>
        <p><strong>ID:</strong> ${task.id}</p>
        <p><strong>Endereço:</strong> ${task.address}</p>
        <p><strong>Descrição:</strong> ${task.description}</p>
        <p><strong>Data da Reclamação:</strong> ${formatDate(task.date)}</p>
        <p><strong>Status:</strong> ${getStatusText(task.status)}</p>
        
        ${task.photo ? `
        <div class="task-photo">
            <h4>Foto:</h4>
            <img src="${task.photo}" alt="Foto do local" style="max-width: 100%; max-height: 300px;">
        </div>
        ` : ''}
        
        ${task.status === 'in_progress' ? `
        <div class="form-group">
            <label for="taskStatus">Atualizar Status:</label>
            <select id="taskStatus" class="form-control">
                <option value="in_progress" selected>Em Andamento</option>
                <option value="completed">Concluído</option>
            </select>
        </div>
        
        <div class="form-group">
            <label for="commentText">Adicionar comentário:</label>
            <textarea id="commentText" class="form-control" rows="3"></textarea>
        </div>
        
        <div class="form-group">
            <label for="taskPhoto">Adicionar foto (opcional):</label>
            <input type="file" id="taskPhoto" accept="image/*">
        </div>
        
        <button id="saveTaskBtn" class="btn primary">Salvar Alterações</button>
        ` : ''}
        
        <h4 class="mt-4">Histórico de Comentários:</h4>
        <div class="comments-history">
            ${task.comments && task.comments.length > 0 ? 
                task.comments.map(comment => `
                    <div class="comment">
                        <p><strong>${formatDate(comment.date)}:</strong> ${comment.text}</p>
                        <p class="comment-author">por ${comment.author}</p>
                    </div>
                `).join('') : 
                '<p>Nenhum comentário ainda.</p>'
            }
        </div>
    `;
    
    // Add event listener to save button if task is in progress
    if (task.status === 'in_progress') {
        document.getElementById('saveTaskBtn').addEventListener('click', function() {
            saveTaskChanges(task.id);
        });
    }
}

// Save task changes
function saveTaskChanges(taskId) {
    const task = complaints.find(c => c.id === taskId);
    if (!task) return;
    
    // Get updated values
    const newStatus = document.getElementById('taskStatus').value;
    const commentText = document.getElementById('commentText').value.trim();
    const photoInput = document.getElementById('taskPhoto');
    
    // Check if status has changed
    const statusChanged = task.status !== newStatus;
    
    // Update task
    task.status = newStatus;
    
    // Add comment if provided
    if (commentText) {
        if (!task.comments) {
            task.comments = [];
        }
        
        task.comments.push({
            text: commentText,
            date: new Date().toISOString(),
            author: currentCollector.name
        });
    }
    
    // If status changed to completed, add system comment
    if (statusChanged && newStatus === 'completed') {
        if (!task.comments) {
            task.comments = [];
        }
        
        task.comments.push({
            text: 'Tarefa concluída pelo coletor.',
            date: new Date().toISOString(),
            author: 'Sistema'
        });
        
        // Update collector stats
        currentCollector.tasksCompleted++;
        localStorage.setItem('currentCollector', JSON.stringify(currentCollector));
        
        // Update collector in collectors array
        const collectorIndex = collectors.findIndex(c => c.id === currentCollector.id);
        if (collectorIndex !== -1) {
            collectors[collectorIndex].tasksCompleted = currentCollector.tasksCompleted;
            localStorage.setItem('collectors', JSON.stringify(collectors));
        }
    }
    
    // Handle photo upload if provided
    if (photoInput.files.length > 0) {
        const reader = new FileReader();
        reader.onload = function(event) {
            // In a real application, we would upload the photo to a server
            // For this example, we'll just add a comment about the photo
            task.comments.push({
                text: 'Foto adicionada pelo coletor.',
                date: new Date().toISOString(),
                author: 'Sistema'
            });
            
            // Save updated complaints to localStorage
            localStorage.setItem('complaints', JSON.stringify(complaints));
            
            // Reload tasks
            loadTasks();
            
            // Show success message
            alert('Alterações salvas com sucesso!');
        };
        reader.readAsDataURL(photoInput.files[0]);
    } else {
        // Save updated complaints to localStorage
        localStorage.setItem('complaints', JSON.stringify(complaints));
        
        // Reload tasks
        loadTasks();
        
        // Show success message
        alert('Alterações salvas com sucesso!');
    }
}

// Load profile data
function loadProfileData() {
    // Update profile information
    document.getElementById('profileName').textContent = currentCollector.name;
    document.getElementById('profileId').textContent = currentCollector.id;
    document.getElementById('profileEmail').textContent = currentCollector.email;
    document.getElementById('profilePhone').textContent = currentCollector.phone;
    document.getElementById('profileRegion').textContent = currentCollector.region;
    
    // Update statistics
    document.getElementById('totalTasksCompleted').textContent = currentCollector.tasksCompleted;
    document.getElementById('avgCompletionTime').textContent = currentCollector.avgCompletionTime;
    document.getElementById('satisfactionRate').textContent = currentCollector.satisfactionRate + '%';
}

// Get status text
function getStatusText(status) {
    switch(status) {
        case 'pending':
            return 'Pendente';
        case 'in_progress':
            return 'Em Andamento';
        case 'completed':
            return 'Concluído';
        case 'rejected':
            return 'Rejeitado';
        default:
            return status;
    }
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR') + ' ' + date.toLocaleTimeString('pt-BR');
}
