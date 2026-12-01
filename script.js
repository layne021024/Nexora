// --- Alternar abas na tela de Login/Cadastro ---
function switchTab(tabName) {
    const loginTab = document.querySelectorAll('.tab')[0];
    const registerTab = document.querySelectorAll('.tab')[1];
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    if (tabName === 'login') {
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
    } else {
        registerTab.classList.add('active');
        loginTab.classList.remove('active');
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
    }
}

// --- Lógica de Login e Cadastro ---
function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('login-email').value;
    if (!localStorage.getItem('nexora_user')) {
        localStorage.setItem('nexora_user', email.split('@')[0]);
    }
    window.location.href = 'dashboard.html';
}

function handleRegister(event) {
    event.preventDefault();
    const name = document.getElementById('reg-name').value;
    localStorage.setItem('nexora_user', name);
    alert('Conta criada com sucesso! Bem-vindo à Nexora.');
    window.location.href = 'dashboard.html';
}

// --- Navegação interna do Painel Administrativo ---
function showSection(sectionId, element) {
    document.querySelectorAll('.dash-section').forEach(sec => sec.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));

    document.getElementById(sectionId).classList.add('active');
    if (element) {
        element.classList.add('active');
        document.getElementById('page-title').innerText = element.innerText;
    }
}

// --- Inicialização de Dados do Painel ---
let transactions = JSON.parse(localStorage.getItem('nexora_transactions')) || [
    { id: 1, desc: 'Salário Mensal', category: 'Salário', date: '2026-12-01', type: 'income', amount: 5500.00 },
    { id: 2, desc: 'Aluguel Apartamento', category: 'Moradia', date: '2026-12-02', type: 'expense', amount: 1800.00 },
    { id: 3, desc: 'Supermercado', category: 'Alimentação', date: '2026-12-03', type: 'expense', amount: 650.00 }
];

function formatCurrency(value) {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function updateDashboard() {
    const balanceEl = document.getElementById('total-balance');
    if (!balanceEl) return; 

    const userName = localStorage.getItem('nexora_user') || 'Usuário';
    document.getElementById('user-greeting').innerText = `Olá, ${userName}`;
    document.querySelector('.avatar').innerText = userName.charAt(0).toUpperCase();

    let income = 0;
    let expense = 0;

    transactions.forEach(t => {
        if (t.type === 'income') income += t.amount;
        else expense += t.amount;
    });

    const balance = income - expense;
    const savingsRate = income > 0 ? Math.max(0, Math.round(((income - expense) / income) * 100)) : 0;

    document.getElementById('total-balance').innerText = formatCurrency(balance);
    document.getElementById('total-income').innerText = formatCurrency(income);
    document.getElementById('total-expense').innerText = formatCurrency(expense);
    document.getElementById('savings-rate').innerText = `${savingsRate}%`;

    const tbody = document.getElementById('recent-transactions-body');
    tbody.innerHTML = '';

    transactions.slice().reverse().slice(0, 5).forEach(t => {
        const row = document.createElement('tr');
        const isIncome = t.type === 'income';
        row.innerHTML = `
            <td>${t.desc}</td>
            <td>${t.category}</td>
            <td>${t.date}</td>
            <td><span class="badge ${isIncome ? 'badge-income' : 'badge-expense'}">${isIncome ? 'Receita' : 'Despesa'}</span></td>
            <td style="font-weight: bold; color: ${isIncome ? '#10B981' : '#EF4444'}">
                ${isIncome ? '+' : '-'} ${formatCurrency(t.amount)}
            </td>
        `;
        tbody.appendChild(row);
    });
}

document.addEventListener('DOMContentLoaded', updateDashboard);

// --- Adicionar Nova Transação (Etapa 4) ---
function addTransaction(event) {
    event.preventDefault();

    const desc = document.getElementById('desc').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;
    const type = document.getElementById('type').value;
    const date = document.getElementById('date').value;

    const newTransaction = {
        id: Date.now(),
        desc,
        category,
        date,
        type,
        amount
    };

    transactions.push(newTransaction);
    localStorage.setItem('nexora_transactions', JSON.stringify(transactions));

    // Limpar formulário e atualizar painel
    document.getElementById('transaction-form').reset();
    document.getElementById('date').valueAsDate = new Date(); // Reset data para hoje
    
    updateDashboard();
    renderFullTransactions();
    alert('Transação registada com sucesso!');
}

// --- Excluir Transação ---
function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    localStorage.setItem('nexora_transactions', JSON.stringify(transactions));
    updateDashboard();
    renderFullTransactions();
}

// --- Renderizar Tabela Completa de Transações ---
function renderFullTransactions() {
    const tbody = document.getElementById('full-transactions-body');
    if (!tbody) return;

    tbody.innerHTML = '';

    if (transactions.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: #94A3B8;">Nenhuma transação registada.</td></tr>`;
        return;
    }

    transactions.slice().reverse().forEach(t => {
        const row = document.createElement('tr');
        const isIncome = t.type === 'income';
        row.innerHTML = `
            <td>${t.desc}</td>
            <td>${t.category}</td>
            <td>${t.date}</td>
            <td><span class="badge ${isIncome ? 'badge-income' : 'badge-expense'}">${isIncome ? 'Receita' : 'Despesa'}</span></td>
            <td style="font-weight: bold; color: ${isIncome ? '#10B981' : '#EF4444'}">
                ${isIncome ? '+' : '-'} ${formatCurrency(t.amount)}
            </td>
            <td><button class="btn-delete" onclick="deleteTransaction(${t.id})">Excluir</button></td>
        `;
        tbody.appendChild(row);
    });
}

// Garantir preenchimento da data padrão ao carregar e atualizar a tabela completa
document.addEventListener('DOMContentLoaded', () => {
    updateDashboard();
    renderFullTransactions();
    const dateInput = document.getElementById('date');
    if (dateInput) {
        dateInput.valueAsDate = new Date();
    }
});

// --- Gerenciamento de Metas Financeiras (Etapa 5) ---
let goals = JSON.parse(localStorage.getItem('nexora_goals')) || [
    { id: 1, title: 'Reserva de Emergência', target: 10000.00, current: 4500.00, date: '2026-12-31' },
    { id: 2, title: 'Viagem de Férias', target: 5000.00, current: 2000.00, date: '2026-08-15' }
];

function addGoal(event) {
    event.preventDefault();

    const title = document.getElementById('goal-title').value;
    const target = parseFloat(document.getElementById('goal-target').value);
    const current = parseFloat(document.getElementById('goal-current').value);
    const date = document.getElementById('goal-date').value;

    const newGoal = {
        id: Date.now(),
        title,
        target,
        current,
        date
    };

    goals.push(newGoal);
    localStorage.setItem('nexora_goals', JSON.stringify(goals));

    document.getElementById('goal-form').reset();
    renderGoals();
    alert('Meta financeira criada com sucesso!');
}

function deleteGoal(id) {
    goals = goals.filter(g => g.id !== id);
    localStorage.setItem('nexora_goals', JSON.stringify(goals));
    renderGoals();
}

function renderGoals() {
    const container = document.getElementById('goals-container');
    if (!container) return;

    container.innerHTML = '';

    if (goals.length === 0) {
        container.innerHTML = `<p style="color: #94A3B8; text-align: center;">Nenhuma meta registada.</p>`;
        return;
    }

    goals.forEach(g => {
        const percentage = Math.min(100, Math.round((g.current / g.target) * 100));
        
        const card = document.createElement('div');
        card.className = 'goal-card';
        card.innerHTML = `
            <div class="goal-header">
                <span class="goal-title">${g.title}</span>
                <span class="goal-amounts">${formatCurrency(g.current)} / ${formatCurrency(g.target)}</span>
            </div>
            <div class="progress-bar-bg">
                <div class="progress-bar-fill" style="width: ${percentage}%"></div>
            </div>
            <div class="goal-footer">
                <span>Progreso: <strong>${percentage}%</strong> (Prazo: ${g.date})</span>
                <button class="btn-delete" onclick="deleteGoal(${g.id})">Excluir</button>
            </div>
        `;
        container.appendChild(card);
    });
}

// Inicializar renderização de metas ao carregar
document.addEventListener('DOMContentLoaded', () => {
    renderGoals();
});

// --- Gráficos e Relatórios (Etapa 6) ---
let expenseChartInstance = null;
let cashflowChartInstance = null;

function renderCharts() {
    const expenseCtx = document.getElementById('expenseChart');
    const cashflowCtx = document.getElementById('cashflowChart');
    
    if (!expenseCtx || !cashflowCtx) return;

    // Destruir gráficos anteriores se já existirem (para evitar sobreposição)
    if (expenseChartInstance) expenseChartInstance.destroy();
    if (cashflowChartInstance) cashflowChartInstance.destroy();

    // 1. Processar dados para o Gráfico de Pizza (Despesas por Categoria)
    const expenseCategories = {};
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(t => {
        if (t.type === 'expense') {
            expenseCategories[t.category] = (expenseCategories[t.category] || 0) + t.amount;
            totalExpense += t.amount;
        } else {
            totalIncome += t.amount;
        }
    });

    const catLabels = Object.keys(expenseCategories);
    const catData = Object.values(expenseCategories);

    expenseChartInstance = new Chart(expenseCtx, {
        type: 'doughnut',
        data: {
            labels: catLabels.length > 0 ? catLabels : ['Sem despesas'],
            datasets: [{
                data: catData.length > 0 ? catData : [1],
                backgroundColor: ['#059669', '#10B981', '#34D399', '#047857', '#065F46', '#334155'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { color: '#94A3B8' } }
            }
        }
    });

    // 2. Processar dados para o Gráfico de Barras (Receitas vs Despesas)
    cashflowChartInstance = new Chart(cashflowCtx, {
        type: 'bar',
        data: {
            labels: ['Receitas', 'Despesas'],
            datasets: [{
                label: 'Valor (R$)',
                data: [totalIncome, totalExpense],
                backgroundColor: ['#10B981', '#EF4444'],
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: { ticks: { color: '#94A3B8' }, grid: { display: false } },
                y: { ticks: { color: '#94A3B8' }, grid: { color: '#334155' } }
            }
        }
    });
}

// Atualizar gráficos sempre que o painel for inicializado ou alterado
const originalUpdateDashboard = updateDashboard;
updateDashboard = function() {
    originalUpdateDashboard();
    renderCharts();
};

document.addEventListener('DOMContentLoaded', () => {
    renderCharts();
});