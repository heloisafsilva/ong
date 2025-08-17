// Global variables
let complaints = JSON.parse(localStorage.getItem('complaints')) || [];
let collectors = JSON.parse(localStorage.getItem('collectors')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let selectedComplaint = null;

// Verificar se o usuário está logado e é da ONG
if (!currentUser || currentUser.type !== 'ong') {
    window.location.href = 'login.html';
}

// DOM Elements
document.addEventListener('DOMContentLoaded', function() {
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
            if (this.dataset.tab === 'statsTab') {
                loadStatistics();
            }
        });
    });
});

// Show dashboard and load data
function showDashboard() {
    document.getElementById('loginSection').classList.add('hidden');
    document.getElementById('dashboardContainer').classList.remove('hidden');
    
    // Load complaints data
    loadComplaints();
    
    // Load statistics
    loadStatistics();
}

// Load complaints data
function loadComplaints() {
    // Get complaints from localStorage
    complaints = JSON.parse(localStorage.getItem('complaints')) || [];
    
    // Filter complaints by status
    const pendingComplaints = complaints.filter(c => c.status === 'pending');
    const inProgressComplaints = complaints.filter(c => c.status === 'in_progress');
    const completedComplaints = complaints.filter(c => c.status === 'completed');
    
    // Display complaints in respective lists
    displayComplaintsList(pendingComplaints, 'pendingComplaints');
    displayComplaintsList(inProgressComplaints, 'inProgressComplaints');
    displayComplaintsList(completedComplaints, 'completedComplaints');
}

// Display complaints in a list
function displayComplaintsList(complaints, elementId) {
    const element = document.getElementById(elementId);
    
    if (complaints.length === 0) {
        element.innerHTML = '<p>Nenhuma reclamação encontrada.</p>';
        return;
    }
    
    element.innerHTML = complaints.map(complaint => `
        <div class="complaint-item" data-id="${complaint.id}">
            <h4>${complaint.address}</h4>
            <p>ID: ${complaint.id}</p>
            <p>Data: ${formatDate(complaint.date)}</p>
        </div>
    `).join('');
    
    // Add click event to complaint items
    const complaintItems = element.querySelectorAll('.complaint-item');
    complaintItems.forEach(item => {
        item.addEventListener('click', function() {
            const complaintId = this.dataset.id;
            const complaint = complaints.find(c => c.id === complaintId);
            
            if (complaint) {
                selectedComplaint = complaint;
                displayComplaintDetails(complaint);
            }
        });
    });
}

// Display complaint details
function displayComplaintDetails(complaint) {
    // Determine which details container to use based on complaint status
    let detailsContainerId;
    switch(complaint.status) {
        case 'pending':
            detailsContainerId = 'complaintDetails';
            break;
        case 'in_progress':
            detailsContainerId = 'inProgressDetails';
            break;
        case 'completed':
            detailsContainerId = 'completedDetails';
            break;
    }
    
    const detailsContainer = document.getElementById(detailsContainerId);
    
    // Create status options based on current status
    let statusOptions = '';
    if (complaint.status === 'pending') {
        statusOptions = `
            <option value="pending" selected>Pendente</option>
            <option value="in_progress">Em Andamento</option>
            <option value="rejected">Rejeitado</option>
        `;
    } else if (complaint.status === 'in_progress') {
        statusOptions = `
            <option value="in_progress" selected>Em Andamento</option>
            <option value="completed">Concluído</option>
        `;
    } else {
        statusOptions = `
            <option value="${complaint.status}" selected>${complaint.status === 'completed' ? 'Concluído' : 'Rejeitado'}</option>
        `;
    }
    
    // Get list of collectors for assignment
    const collectors = JSON.parse(localStorage.getItem('collectors')) || [];
    let collectorOptions = '<option value="">Selecione um coletor</option>';
    collectors.forEach(collector => {
        const selected = complaint.assignedTo === collector.id ? 'selected' : '';
        collectorOptions += `<option value="${collector.id}" ${selected}>${collector.name}</option>`;
    });
    
    // Display complaint details
    detailsContainer.innerHTML = `
        <h3>Detalhes da Reclamação</h3>
        <p><strong>ID:</strong> ${complaint.id}</p>
        <p><strong>Nome:</strong> ${complaint.name}</p>
        <p><strong>Email:</strong> ${complaint.email}</p>
        <p><strong>Telefone:</strong> ${complaint.phone}</p>
        <p><strong>Endereço:</strong> ${complaint.address}</p>
        <p><strong>Descrição:</strong> ${complaint.description}</p>
        <p><strong>Data:</strong> ${formatDate(complaint.date)}</p>
        
        ${complaint.photo ? `
        <div class="complaint-photo">
            <h4>Foto:</h4>
            <img src="${complaint.photo}" alt="Foto do local" style="max-width: 100%; max-height: 300px;">
        </div>
        ` : ''}
        
        <div class="form-group">
            <label for="complaintStatus">Status:</label>
            <select id="complaintStatus" class="form-control">
                ${statusOptions}
            </select>
        </div>
        
        ${complaint.status !== 'completed' && complaint.status !== 'rejected' ? `
        <div class="form-group">
            <label for="assignCollector">Atribuir a:</label>
            <select id="assignCollector" class="form-control">
                ${collectorOptions}
            </select>
        </div>
        ` : ''}
        
        <div class="form-group">
            <label for="commentText">Adicionar comentário:</label>
            <textarea id="commentText" class="form-control" rows="3"></textarea>
        </div>
        
        <button id="saveChangesBtn" class="btn primary">Salvar Alterações</button>
        
        <h4 class="mt-4">Histórico de Comentários:</h4>
        <div class="comments-history">
            ${complaint.comments && complaint.comments.length > 0 ? 
                complaint.comments.map(comment => `
                    <div class="comment">
                        <p><strong>${formatDate(comment.date)}:</strong> ${comment.text}</p>
                        <p class="comment-author">por ${comment.author}</p>
                    </div>
                `).join('') : 
                '<p>Nenhum comentário ainda.</p>'
            }
        </div>
    `;
    
    // Add event listener to save changes button
    document.getElementById('saveChangesBtn').addEventListener('click', function() {
        saveComplaintChanges(complaint.id);
    });
}

// Save complaint changes
function saveComplaintChanges(complaintId) {
    const complaint = complaints.find(c => c.id === complaintId);
    if (!complaint) return;
    
    // Get updated values
    const newStatus = document.getElementById('complaintStatus').value;
    const assignCollectorElement = document.getElementById('assignCollector');
    const newAssignedTo = assignCollectorElement ? assignCollectorElement.value : complaint.assignedTo;
    const commentText = document.getElementById('commentText').value.trim();
    
    // Check if status has changed
    const statusChanged = complaint.status !== newStatus;
    
    // Update complaint
    complaint.status = newStatus;
    complaint.assignedTo = newAssignedTo;
    
    // Add comment if provided
    if (commentText) {
        if (!complaint.comments) {
            complaint.comments = [];
        }
        
        complaint.comments.push({
            text: commentText,
            date: new Date().toISOString(),
            author: currentUser.name
        });
    }
    
    // If status changed to in_progress or completed, add system comment
    if (statusChanged) {
        let statusMessage = '';
        switch(newStatus) {
            case 'in_progress':
                statusMessage = 'Reclamação em andamento. Um coletor foi designado para resolver o problema.';
                break;
            case 'completed':
                statusMessage = 'Reclamação concluída com sucesso. O problema foi resolvido.';
                break;
            case 'rejected':
                statusMessage = 'Reclamação rejeitada. Entre em contato para mais informações.';
                break;
        }
        
        if (statusMessage) {
            if (!complaint.comments) {
                complaint.comments = [];
            }
            
            complaint.comments.push({
                text: statusMessage,
                date: new Date().toISOString(),
                author: 'Sistema'
            });
        }
    }
    
    // Save updated complaints to localStorage
    localStorage.setItem('complaints', JSON.stringify(complaints));
    
    // Reload complaints
    loadComplaints();
    
    // Display updated complaint details
    displayComplaintDetails(complaint);
    
    // Show success message
    alert('Alterações salvas com sucesso!');
}

// Load statistics
function loadStatistics() {
    // Get complaints from localStorage
    complaints = JSON.parse(localStorage.getItem('complaints')) || [];
    
    // Count complaints by status
    const totalComplaints = complaints.length;
    const pendingCount = complaints.filter(c => c.status === 'pending').length;
    const inProgressCount = complaints.filter(c => c.status === 'in_progress').length;
    const completedCount = complaints.filter(c => c.status === 'completed').length;
    
    // Update statistics display
    document.getElementById('totalComplaints').textContent = totalComplaints;
    document.getElementById('pendingCount').textContent = pendingCount;
    document.getElementById('inProgressCount').textContent = inProgressCount;
    document.getElementById('completedCount').textContent = completedCount;
    
    // In a real application, we would use a charting library like Chart.js
    // to display more detailed statistics. For this simple example, we'll
    // just display placeholder text.
    document.getElementById('regionChart').innerHTML = `
        <p>Gráfico de distribuição por região seria exibido aqui.</p>
        <div class="placeholder-chart">
            <div style="height: 50px; background-color: #4CAF50; width: 80%;">Zona Sul: 80%</div>
            <div style="height: 50px; background-color: #2196F3; width: 60%;">Zona Norte: 60%</div>
            <div style="height: 50px; background-color: #FF9800; width: 40%;">Zona Leste: 40%</div>
            <div style="height: 50px; background-color: #F44336; width: 20%;">Zona Oeste: 20%</div>
        </div>
    `;
    
    document.getElementById('timeChart').innerHTML = `
        <p>Gráfico de tempo médio de resolução seria exibido aqui.</p>
        <div class="placeholder-chart">
            <div style="height: 50px; background-color: #4CAF50; width: 70%;">Zona Sul: 2.5 dias</div>
            <div style="height: 50px; background-color: #2196F3; width: 90%;">Zona Norte: 3.2 dias</div>
            <div style="height: 50px; background-color: #FF9800; width: 50%;">Zona Leste: 1.8 dias</div>
            <div style="height: 50px; background-color: #F44336; width: 80%;">Zona Oeste: 2.8 dias</div>
        </div>
    `;
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR') + ' ' + date.toLocaleTimeString('pt-BR');
}
