const userDisplay = document.getElementById('user-display');
const generateBtn = document.getElementById('generate-btn');
const userCountInput = document.getElementById('user-count');
const genderSelect = document.getElementById('gender');
const natSelect = document.getElementById('nat');
const statsContent = document.getElementById('stats-content');
const loader = document.getElementById('loader');
const liveTime = document.getElementById('live-time');
const infoOverlay = document.getElementById('info-overlay');
const navBtns = document.querySelectorAll('.nav-btn');
const closeBtns = document.querySelectorAll('.close-panel');
const infoPanels = document.querySelectorAll('.info-panel');
const debugCheckbox = document.getElementById('debug-checkbox');

let isDebugMode = false;

function updateClock() {
    const now = new Date();
    liveTime.textContent = now.toLocaleTimeString('it-IT', { hour12: false });
}
setInterval(updateClock, 1000);
updateClock();

debugCheckbox.addEventListener('change', (e) => {
    isDebugMode = e.target.checked;
    if (isDebugMode) {
        console.log("%c DEBUG MODE ATTIVATA ", "background: #00f2ff; color: #000; font-weight: bold; padding: 5px; border-radius: 3px;");
    } else {
        console.log("%c DEBUG MODE DISATTIVATA ", "background: #ff4b2b; color: #fff; font-weight: bold; padding: 5px; border-radius: 3px;");
    }
});

async function fetchUsers() {
    let count = parseInt(userCountInput.value) || 12;
    if (count < 1) count = 1;
    if (count > 50) count = 50;
    
    const params = new URLSearchParams({
        results: count
    });

    if (genderSelect.value) params.append('gender', genderSelect.value);
    if (natSelect.value) params.append('nat', natSelect.value);
    
    const url = `https://randomuser.me/api/?${params.toString()}`;

    const startTime = performance.now();
    
    if (isDebugMode) {
        console.groupCollapsed("%c API Request Details ", "color: #00f2ff; font-weight: bold;");
        console.log("Endpoint:", url);
        console.log("Method: GET");
        console.log("Timestamp:", new Date().toISOString());
        console.groupEnd();
    }

    loader.classList.remove('hidden');
    
    try {
        const response = await fetch(url);
        const data = await response.json();
        
        const endTime = performance.now();
        const duration = (endTime - startTime).toFixed(2);

        if (isDebugMode) {
            console.groupCollapsed("%c API Response Analysis ", "color: #7000ff; font-weight: bold;");
            console.log(`Durata Richiesta: ${duration}ms`);
            console.log("HTTP Status:", response.status);
            console.log("Raw Data:", data);
            console.log("Seed:", data.info.seed);
            console.groupEnd();
        }

        displayUsers(data.results);
        updateStats(data.results);
    } catch (error) {
        console.error("Errore nel recupero dati:", error);
        userDisplay.innerHTML = `<div class="error-msg">Errore Critico nel Protocollo di Recupero Dati</div>`;
    } finally {
        setTimeout(() => loader.classList.add('hidden'), 500);
    }
}

function displayUsers(users) {
    userDisplay.innerHTML = '';
    users.forEach((user, index) => {
        const card = document.createElement('div');
        card.className = 'user-card glass-morphism';
        card.style.animationDelay = `${index * 0.05}s`;
        
        card.innerHTML = `
            <div class="card-avatar">
                <img src="${user.picture.large}" alt="${user.name.first}">
            </div>
            <div class="user-info">
                <h3 class="user-name">${user.name.first} ${user.name.last}</h3>
                <span class="user-tag">${user.login.username}</span>
                <div class="detail-row">
                    <i class="fa-solid fa-envelope"></i>
                    <span>${user.email}</span>
                </div>
                <div class="detail-row">
                    <i class="fa-solid fa-location-dot"></i>
                    <span>${user.location.city}, ${user.nat}</span>
                </div>
                <div class="detail-row">
                    <i class="fa-solid fa-phone"></i>
                    <span>${user.phone}</span>
                </div>
            </div>
        `;

        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
        });

        userDisplay.appendChild(card);
    });
}

function updateStats(users) {
    const total = users.length;
    if (total === 0) {
        statsContent.innerHTML = `<div class="empty-stats">Nessun dato disponibile</div>`;
        return;
    }
    const males = users.filter(u => u.gender === 'male').length;
    const females = users.filter(u => u.gender === 'female').length;
    const avgAge = (users.reduce((acc, u) => acc + u.dob.age, 0) / total).toFixed(1);

    statsContent.innerHTML = `
        <div class="stat-item">
            <span class="stat-label">Totale Soggetti</span>
            <span class="stat-value">${total}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">Uomini</span>
            <span class="stat-value">${males}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">Donne</span>
            <span class="stat-value">${females}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">Età Media</span>
            <span class="stat-value">${avgAge}</span>
        </div>
    `;
}

navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        infoPanels.forEach(p => p.classList.add('hidden'));
        document.getElementById(targetId).classList.remove('hidden');
        infoOverlay.classList.remove('hidden');
    });
});

closeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        infoOverlay.classList.add('hidden');
    });
});

infoOverlay.addEventListener('click', (e) => {
    if (e.target === infoOverlay) {
        infoOverlay.classList.add('hidden');
    }
});

generateBtn.addEventListener('click', fetchUsers);
[userCountInput, genderSelect, natSelect].forEach(element => {
    element.addEventListener('change', fetchUsers);
});
window.addEventListener('DOMContentLoaded', fetchUsers);
