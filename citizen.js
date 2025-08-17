// Global variables
let complaints = JSON.parse(localStorage.getItem('complaints')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// Verificar se o usuário está logado e é um cidadão
if (!currentUser || currentUser.type !== 'citizen') {
    window.location.href = 'login.html';
}

// DOM Elements
document.addEventListener('DOMContentLoaded', function() {
    const reportBtn = document.getElementById('reportBtn');
    const reportForm = document.getElementById('reportForm');
    const complaintForm = document.getElementById('complaintForm');
    const checkStatusBtn = document.getElementById('checkStatusBtn');
    const statusResult = document.getElementById('statusResult');
    const adminLoginBtn = document.getElementById('adminLoginBtn');

    // Initially hide the form
    reportForm.style.display = 'none';

    // Show form when report button is clicked
    reportBtn.addEventListener('click', function() {
        if (reportForm.style.display === 'none') {
            reportForm.style.display = 'block';
            reportForm.scrollIntoView({ behavior: 'smooth' });
        } else {
            reportForm.style.display = 'none';
        }
    });
    
    // Handle logout button click
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('currentUser');
            window.location.href = 'login.html';
        });
    }

    // Handle form submission
    complaintForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form data
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;
        const address = document.getElementById('address').value;
        const description = document.getElementById('description').value;
        const photoInput = document.getElementById('photo');
        
        // Generate a unique ID for the complaint
        const complaintId = generateComplaintId();
        
        // Create complaint object
        const complaint = {
            id: complaintId,
            name,
            email,
            phone,
            address,
            description,
            status: 'pending',
            date: new Date().toISOString(),
            assignedTo: null,
            comments: [],
            photo: null
        };
        
        // Handle photo upload if provided
        if (photoInput.files.length > 0) {
            const reader = new FileReader();
            reader.onload = function(event) {
                complaint.photo = event.target.result;
                saveComplaint(complaint);
            };
            reader.readAsDataURL(photoInput.files[0]);
        } else {
            saveComplaint(complaint);
        }
    });

    // Check status of a complaint
    checkStatusBtn.addEventListener('click', function() {
        const complaintId = document.getElementById('complaintId').value.trim();
        
        if (!complaintId) {
            showStatusResult('Por favor, insira um ID de reclamação válido.', 'error');
            return;
        }
        
        const complaint = complaints.find(c => c.id === complaintId);
        
        if (!complaint) {
            showStatusResult('Reclamação não encontrada. Verifique o ID e tente novamente.', 'error');
            return;
        }
        
        displayComplaintStatus(complaint);
    });
});

// Generate a unique ID for the complaint
function generateComplaintId() {
    return 'C' + Math.random().toString(36).substr(2, 9).toUpperCase();
}

// Save complaint to local storage
function saveComplaint(complaint) {
    complaints.push(complaint);
    localStorage.setItem('complaints', JSON.stringify(complaints));
    
    // Reset form and show confirmation
    document.getElementById('complaintForm').reset();
    
    // Show success message
    alert(`Reclamação enviada com sucesso! Seu ID de acompanhamento é: ${complaint.id}`);
    
    // Hide the form
    document.getElementById('reportForm').style.display = 'none';
}

// Display complaint status
function displayComplaintStatus(complaint) {
    const statusResult = document.getElementById('statusResult');
    statusResult.classList.remove('hidden');
    
    let statusClass = '';
    let statusText = '';
    
    switch(complaint.status) {
        case 'pending':
            statusClass = 'status-pending';
            statusText = 'Pendente';
            break;
        case 'in_progress':
            statusClass = 'status-progress';
            statusText = 'Em Andamento';
            break;
        case 'completed':
            statusClass = 'status-completed';
            statusText = 'Concluído';
            break;
        case 'rejected':
            statusClass = 'status-rejected';
            statusText = 'Rejeitado';
            break;
    }
    
    statusResult.innerHTML = `
        <h3>Status da Reclamação: <span class="${statusClass}">${statusText}</span></h3>
        <p><strong>ID:</strong> ${complaint.id}</p>
        <p><strong>Data:</strong> ${formatDate(complaint.date)}</p>
        <p><strong>Endereço:</strong> ${complaint.address}</p>
        <p><strong>Descrição:</strong> ${complaint.description}</p>
        ${complaint.comments.length > 0 ? '<h4>Atualizações:</h4>' : ''}
        <ul>
            ${complaint.comments.map(comment => `
                <li>
                    <p><strong>${formatDate(comment.date)}:</strong> ${comment.text}</p>
                </li>
            `).join('')}
        </ul>
    `;
    
    statusResult.scrollIntoView({ behavior: 'smooth' });
}

// Show status result with message
function showStatusResult(message, type) {
    const statusResult = document.getElementById('statusResult');
    statusResult.classList.remove('hidden');
    statusResult.innerHTML = `<p class="status-${type}">${message}</p>`;
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR') + ' ' + date.toLocaleTimeString('pt-BR');
}

// Show admin login modal
function showAdminLoginModal() {
    // Create modal container if it doesn't exist
    let modal = document.getElementById('adminLoginModal');
    
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'adminLoginModal';
        modal.className = 'modal';
        
        // Create modal content
        modal.innerHTML = `
            <div class="modal-content">
                <span class="close">&times;</span>
                <h2>Acesso Restrito</h2>
                <p>Selecione o tipo de acesso:</p>
                <div class="access-options">
                    <button id="ongAccessBtn" class="btn primary">Acesso ONG</button>
                    <button id="collectorAccessBtn" class="btn primary">Acesso Coletores</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Add event listeners for modal buttons
        document.getElementById('ongAccessBtn').addEventListener('click', function() {
            window.location.href = 'ong.html';
        });
        
        document.getElementById('collectorAccessBtn').addEventListener('click', function() {
            window.location.href = 'coletores.html';
        });
        
        // Close modal when clicking on X
        modal.querySelector('.close').addEventListener('click', function() {
            modal.style.display = 'none';
        });
        
        // Close modal when clicking outside of it
        window.addEventListener('click', function(event) {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
    }
    
    // Display the modal
    modal.style.display = 'block';
}
