// Global variables
let users = JSON.parse(localStorage.getItem('users')) || [
    // Admin da ONG (pré-cadastrado)
    { 
        id: 'admin',
        username: 'admin', 
        password: 'admin123', 
        name: 'Administrador',
        email: 'admin@ecocoleta.org',
        phone: '(11) 1234-5678',
        type: 'ong'
    }
];

// Coletores pré-cadastrados
let collectors = JSON.parse(localStorage.getItem('collectors')) || [
    { 
        id: 'COL001', 
        username: 'joao', 
        password: 'joao123', 
        name: 'João Silva',
        email: 'joao@ecocoleta.org',
        phone: '(11) 91234-5678',
        type: 'collector',
        region: 'Zona Sul',
        tasksCompleted: 24,
        avgCompletionTime: 3.5,
        satisfactionRate: 95
    },
    { 
        id: 'COL002', 
        username: 'maria', 
        password: 'maria123', 
        name: 'Maria Oliveira',
        email: 'maria@ecocoleta.org',
        phone: '(11) 98765-4321',
        type: 'collector',
        region: 'Zona Norte',
        tasksCompleted: 18,
        avgCompletionTime: 4.2,
        satisfactionRate: 92
    }
];

// Adicionar coletores à lista de usuários
collectors.forEach(collector => {
    if (!users.find(user => user.username === collector.username)) {
        users.push({
            id: collector.id,
            username: collector.username,
            password: collector.password,
            name: collector.name,
            email: collector.email,
            phone: collector.phone,
            type: 'collector'
        });
    }
});

// Salvar usuários no localStorage
localStorage.setItem('users', JSON.stringify(users));
localStorage.setItem('collectors', JSON.stringify(collectors));

document.addEventListener('DOMContentLoaded', function() {
    // Elementos DOM
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const loginMessage = document.getElementById('loginMessage');
    const registerMessage = document.getElementById('registerMessage');
    
    // Verificar se o usuário já está logado
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser) {
        redirectUserByType(currentUser.type);
    }
    
    // Alternar entre as abas de login e cadastro
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remover classe active de todos os botões e conteúdos
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Adicionar classe active ao botão clicado e ao conteúdo correspondente
            this.classList.add('active');
            document.getElementById(this.dataset.tab).classList.add('active');
        });
    });
    
    // Processar formulário de login
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        // Verificar credenciais
        const user = users.find(u => u.username === username && u.password === password);
        
        if (user) {
            // Salvar usuário logado no localStorage
            const currentUser = {
                id: user.id,
                username: user.username,
                name: user.name,
                email: user.email,
                phone: user.phone,
                type: user.type
            };
            
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            // Redirecionar para a interface correspondente
            redirectUserByType(user.type);
        } else {
            loginMessage.textContent = 'Usuário ou senha incorretos.';
            loginMessage.classList.remove('success');
        }
    });
    
    // Processar formulário de cadastro
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const phone = document.getElementById('registerPhone').value;
        const username = document.getElementById('registerUsername').value;
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        // Verificar se as senhas coincidem
        if (password !== confirmPassword) {
            registerMessage.textContent = 'As senhas não coincidem.';
            registerMessage.classList.remove('success');
            return;
        }
        
        // Verificar se o nome de usuário já existe
        if (users.some(u => u.username === username)) {
            registerMessage.textContent = 'Este nome de usuário já está em uso.';
            registerMessage.classList.remove('success');
            return;
        }
        
        // Gerar ID para o novo usuário
        const userId = 'CID' + Math.random().toString(36).substr(2, 9).toUpperCase();
        
        // Criar novo usuário (sempre como cidadão)
        const newUser = {
            id: userId,
            username,
            password,
            name,
            email,
            phone,
            type: 'citizen'
        };
        
        // Adicionar à lista de usuários
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        
        // Mostrar mensagem de sucesso
        registerMessage.textContent = 'Cadastro realizado com sucesso! Você já pode fazer login.';
        registerMessage.classList.add('success');
        
        // Limpar formulário
        registerForm.reset();
        
        // Mudar para a aba de login após 2 segundos
        setTimeout(() => {
            document.querySelector('.tab-button[data-tab="login-tab"]').click();
        }, 2000);
    });
});

// Redirecionar usuário com base no tipo
function redirectUserByType(userType) {
    switch(userType) {
        case 'citizen':
            window.location.href = 'index.html';
            break;
        case 'ong':
            window.location.href = 'ong.html';
            break;
        case 'collector':
            window.location.href = 'coletores.html';
            break;
        default:
            window.location.href = 'index.html';
    }
}
