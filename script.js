// ═══════════════════════════════════════════════════════════════
// NX LEAGUE - AGENTS ARENA
// Game Engine & Logic
// ═══════════════════════════════════════════════════════════════

// ═══ GAME STATE ═══
const gameState = {
    screen: 'menu',
    selectedAgent: null,
    gameStarted: false,
    time: 0,
    level: 1,
    gold: 0,
    kills: 0,
    wave: 1,
    hp: 100,
    maxHp: 100,
    mp: 50,
    maxMp: 50,
    xp: 0,
    maxXp: 100,
};

// ═══ AGENT DATA ═══
const AGENTS = [
    {
        id: 1,
        name: 'APEX',
        class: 'WARRIOR',
        emoji: '⚔️',
        nick: '"The Blade"',
        desc: 'A swift warrior specializing in close combat and rapid strikes. High damage, low defense.',
        stats: { atk: 90, def: 60, spd: 85, hp: 100 },
        color: '#e84057',
        abilities: [
            { key: 'Q', name: 'Slash', icon: '🔪', cooldown: 3 },
            { key: 'W', name: 'Dash', icon: '💨', cooldown: 5 },
            { key: 'E', name: 'Counter', icon: '🛡️', cooldown: 7 },
            { key: 'R', name: 'Execute', icon: '⚡', cooldown: 15 },
        ],
        tagline: 'PRECISION OVER POWER',
    },
    {
        id: 2,
        name: 'NEXUS',
        class: 'MAGE',
        emoji: '🔮',
        nick: '"The Mystic"',
        desc: 'A powerful mage casting arcane spells from distance. High damage, medium defense.',
        stats: { atk: 85, def: 55, spd: 70, hp: 80 },
        color: '#3a8fff',
        abilities: [
            { key: 'Q', name: 'Bolt', icon: '⚡', cooldown: 2 },
            { key: 'W', name: 'Shield', icon: '🔵', cooldown: 6 },
            { key: 'E', name: 'Chain', icon: '🌀', cooldown: 8 },
            { key: 'R', name: 'Meteor', icon: '💥', cooldown: 20 },
        ],
        tagline: 'MAGIC IS INEVITABLE',
    },
    {
        id: 3,
        name: 'FORGE',
        class: 'TANK',
        emoji: '🛡️',
        nick: '"The Sentinel"',
        desc: 'An armored tank protecting allies. Low damage, high defense. Controls the fight.',
        stats: { atk: 50, def: 95, spd: 45, hp: 150 },
        color: '#0dde7c',
        abilities: [
            { key: 'Q', name: 'Taunt', icon: '📢', cooldown: 4 },
            { key: 'W', name: 'Fortify', icon: '🔒', cooldown: 8 },
            { key: 'E', name: 'Stomp', icon: '👣', cooldown: 6 },
            { key: 'R', name: 'Wrath', icon: '🔥', cooldown: 18 },
        ],
        tagline: 'UNSTOPPABLE FORCE',
    },
    {
        id: 4,
        name: 'SHADOW',
        class: 'ASSASSIN',
        emoji: '🗡️',
        nick: '"The Phantom"',
        desc: 'A lethal assassin dealing burst damage from stealth. Very high damage, low defense.',
        stats: { atk: 95, def: 40, spd: 95, hp: 70 },
        color: '#7F77DD',
        abilities: [
            { key: 'Q', name: 'Backstab', icon: '🔪', cooldown: 2 },
            { key: 'W', name: 'Cloak', icon: '👤', cooldown: 5 },
            { key: 'E', name: 'Blink', icon: '✨', cooldown: 4 },
            { key: 'R', name: 'Deathmark', icon: '💀', cooldown: 17 },
        ],
        tagline: 'DEATH FROM SHADOWS',
    },
    {
        id: 5,
        name: 'PULSE',
        class: 'MARKSMAN',
        emoji: '🏹',
        nick: '"The Sharpshooter"',
        desc: 'A precise marksman with consistent ranged damage. Medium attack and defense.',
        stats: { atk: 80, def: 65, spd: 75, hp: 90 },
        color: '#0bc4e3',
        abilities: [
            { key: 'Q', name: 'Shot', icon: '🎯', cooldown: 2 },
            { key: 'W', name: 'Ricochet', icon: '⚡', cooldown: 5 },
            { key: 'E', name: 'Explosive', icon: '💣', cooldown: 6 },
            { key: 'R', name: 'Snipe', icon: '🔭', cooldown: 16 },
        ],
        tagline: 'ONE SHOT ONE KILL',
    },
];

// ═══ DOM ELEMENTS ═══
const menuScreen = document.getElementById('menuScreen');
const selectScreen = document.getElementById('selectScreen');
const splashScreen = document.getElementById('splashScreen');
const gameScreen = document.getElementById('gameScreen');

const playBtn = document.getElementById('playBtn');
const rulesBtn = document.getElementById('rulesBtn');
const backBtn = document.getElementById('backBtn');
const confirmBtn = document.getElementById('confirmBtn');

const roster = document.getElementById('roster');
const filters = document.getElementById('filters');

// ═══ INITIALIZATION ═══
window.addEventListener('DOMContentLoaded', () => {
    initializeGame();
});

function initializeGame() {
    renderMenu();
    setupEventListeners();
    populateAgents();
}

function setupEventListeners() {
    playBtn.addEventListener('click', goToSelection);
    rulesBtn.addEventListener('click', showRules);
    backBtn.addEventListener('click', goToMenu);
    confirmBtn.addEventListener('click', confirmSelection);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') goToMenu();
    });
}

// ═══ SCREEN MANAGEMENT ═══
function showScreen(screenName) {
    menuScreen.classList.add('hidden');
    selectScreen.classList.add('hidden');
    splashScreen.classList.remove('active');
    gameScreen.classList.add('hidden');

    switch (screenName) {
        case 'menu':
            menuScreen.classList.remove('hidden');
            gameState.screen = 'menu';
            break;
        case 'select':
            selectScreen.classList.remove('hidden');
            gameState.screen = 'select';
            break;
        case 'splash':
            splashScreen.classList.add('active');
            gameState.screen = 'splash';
            break;
        case 'game':
            gameScreen.classList.remove('hidden');
            gameState.screen = 'game';
            break;
    }
}

function goToMenu() {
    showScreen('menu');
}

function goToSelection() {
    showScreen('select');
}

function showRules() {
    alert('NX LEAGUE - RULES\n\n' +
        '⚔️ DEFEAT ENEMIES\n' +
        '💰 COLLECT GOLD\n' +
        '⬆️ LEVEL UP\n' +
        '🏆 REACH THE BOSS\n\n' +
        'Use Arrow Keys to move\n' +
        'Q, W, E, R for abilities\n' +
        'Mouse Click to attack');
}

// ��══ AGENT SELECTION ═══
function populateAgents() {
    roster.innerHTML = '';
    filters.innerHTML = '';

    // Create class filters
    const classes = [...new Set(AGENTS.map(a => a.class))];
    
    const allBtn = document.createElement('button');
    allBtn.className = 'cf-btn active';
    allBtn.textContent = 'ALL';
    allBtn.addEventListener('click', () => filterAgents('ALL'));
    filters.appendChild(allBtn);

    classes.forEach(cls => {
        const btn = document.createElement('button');
        btn.className = 'cf-btn';
        btn.textContent = cls;
        btn.addEventListener('click', () => filterAgents(cls));
        filters.appendChild(btn);
    });

    // Display all agents initially
    AGENTS.forEach(agent => {
        createAgentCard(agent);
    });
}

function createAgentCard(agent) {
    const card = document.createElement('div');
    card.className = 'agent-card';
    card.innerHTML = `
        <div class="card-icon">${agent.emoji}</div>
        <div class="card-name">${agent.name}</div>
        <div class="card-class">${agent.class}</div>
    `;

    card.addEventListener('click', () => selectAgent(agent));
    roster.appendChild(card);
}

function selectAgent(agent) {
    gameState.selectedAgent = agent;
    
    // Update preview panel
    document.getElementById('prevIcon').textContent = agent.emoji;
    document.getElementById('prevName').textContent = agent.name;
    document.getElementById('prevClass').textContent = agent.class;
    document.getElementById('prevNick').textContent = agent.nick;
    document.getElementById('prevDesc').textContent = agent.desc;

    // Update stats
    const statsHTML = agent.stats.map(stat => `
        <div class="stat-row">
            <div class="stat-label">${stat.label}</div>
            <div class="stat-bar">
                <div class="stat-fill" style="width: ${stat.value}%; background: ${agent.color}44;"></div>
            </div>
        </div>
    `).join('');
    
    const statsContainer = document.getElementById('prevStats');
    statsContainer.innerHTML = '';
    Object.entries(agent.stats).forEach(([key, value]) => {
        const row = document.createElement('div');
        row.className = 'stat-row';
        row.innerHTML = `
            <div class="stat-label">${key.toUpperCase()}</div>
            <div class="stat-bar">
                <div class="stat-fill" style="width: ${value}%; background: var(--cyan);"></div>
            </div>
        `;
        statsContainer.appendChild(row);
    });

    // Update abilities
    const abilitiesHTML = agent.abilities.map(ab => `
        <div class="pabil">
            <div class="pabil-key">${ab.key}</div>
            <div><strong>${ab.name}</strong> ${ab.icon}</div>
        </div>
    `).join('');
    
    const abilitiesContainer = document.getElementById('prevAbils');
    abilitiesContainer.innerHTML = agent.abilities.map(ab => `
        <div class="pabil">
            <div class="pabil-key">${ab.key}</div>
            <div><strong>${ab.name}</strong> ${ab.icon}</div>
        </div>
    `).join('');

    // Highlight selected card
    document.querySelectorAll('.agent-card').forEach(c => c.classList.remove('selected'));
    event.currentTarget.classList.add('selected');

    // Update CSS variable for color
    document.documentElement.style.setProperty('--splash-color', agent.color);
}

function filterAgents(className) {
    // Update filter buttons
    document.querySelectorAll('.cf-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    // Filter agents
    roster.innerHTML = '';
    const filtered = className === 'ALL' ? AGENTS : AGENTS.filter(a => a.class === className);
    filtered.forEach(agent => createAgentCard(agent));
}

function confirmSelection() {
    if (!gameState.selectedAgent) {
        alert('Please select an agent first!');
        return;
    }

    showScreen('splash');
    showSplashScreen();
}

function showSplashScreen() {
    const agent = gameState.selectedAgent;
    
    document.getElementById('splashEmoji').textContent = agent.emoji;
    document.getElementById('splashClass').textContent = agent.class;
    document.getElementById('splashName').textContent = agent.name;
    document.getElementById('splashNick').textContent = agent.nick;
    document.getElementById('splashTagline').textContent = agent.tagline;

    const abilitiesHtml = agent.abilities.map(ab => `
        <div class="splash-ab">
            <div class="splash-ab-key">${ab.key}</div>
            <div class="splash-ab-icon">${ab.icon}</div>
            <div class="splash-ab-name">${ab.name}</div>
        </div>
    `).join('');
    document.getElementById('splashAbils').innerHTML = abilitiesHtml;

    // Auto-transition to game after 3.5 seconds
    setTimeout(() => {
        startGame();
    }, 3500);

    // Allow skip on click/key
    splashScreen.addEventListener('click', startGame, { once: true });
    document.addEventListener('keydown', (e) => {
        if (e.key === ' ' || e.key === 'Enter') startGame();
    }, { once: true });
}

// ═══ GAME START ═══
function startGame() {
    const agent = gameState.selectedAgent;
    
    // Set game stats
    gameState.gameStarted = true;
    gameState.time = 0;
    gameState.level = 1;
    gameState.gold = 0;
    gameState.kills = 0;
    gameState.wave = 1;
    gameState.hp = agent.stats.hp || 100;
    gameState.maxHp = agent.stats.hp || 100;
    gameState.mp = 50;
    gameState.maxMp = 50;
    gameState.xp = 0;
    gameState.maxXp = 100;

    // Update HUD
    document.getElementById('champPortrait').textContent = agent.emoji;
    document.documentElement.style.setProperty('--champ-color', agent.color);

    showScreen('game');
    initializeCanvas();
    startGameLoop();
}

// ═══ CANVAS SETUP ═══
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const minimapCanvas = document.getElementById('minimapCanvas');
const minimapCtx = minimapCanvas.getContext('2d');

function initializeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener('resize', initializeCanvas);

// ═══ GAME LOOP ═══
let gameLoopId;

function startGameLoop() {
    gameLoopId = setInterval(() => {
        updateGame();
        renderGame();
    }, 1000 / 60); // 60 FPS
}

function stopGameLoop() {
    clearInterval(gameLoopId);
}

function updateGame() {
    if (!gameState.gameStarted) return;

    gameState.time++;

    // Update HUD values
    const minutes = Math.floor(gameState.time / 3600);
    const seconds = Math.floor((gameState.time % 3600) / 60);
    document.getElementById('gameTimer').textContent = 
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    // Simulate gold gain
    if (gameState.time % 30 === 0) {
        gameState.gold += 5;
        document.getElementById('goldStat').textContent = `⚡ ${gameState.gold}`;
    }

    // Update resource bars
    updateResourceBars();
    updateMinimap();
}

function updateResourceBars() {
    const hpPercent = (gameState.hp / gameState.maxHp) * 100;
    const mpPercent = (gameState.mp / gameState.maxMp) * 100;
    const xpPercent = (gameState.xp / gameState.maxXp) * 100;

    document.getElementById('hpFill').style.width = hpPercent + '%';
    document.getElementById('mpFill').style.width = mpPercent + '%';
    document.getElementById('xpFill').style.width = xpPercent + '%';

    document.getElementById('hpVal').textContent = `${gameState.hp}/${gameState.maxHp}`;
    document.getElementById('mpVal').textContent = `${gameState.mp}/${gameState.maxMp}`;
    document.getElementById('xpVal').textContent = `${gameState.xp}/${gameState.maxXp}`;
}

function updateMinimap() {
    minimapCtx.fillStyle = '#050d0a';
    minimapCtx.fillRect(0, 0, minimapCanvas.width, minimapCanvas.height);

    // Border
    minimapCtx.strokeStyle = '#1a3020';
    minimapCtx.lineWidth = 1;
    minimapCtx.strokeRect(0, 0, minimapCanvas.width, minimapCanvas.height);

    // Draw player (center)
    minimapCtx.fillStyle = '#0dde7c';
    minimapCtx.beginPath();
    minimapCtx.arc(minimapCanvas.width / 2, minimapCanvas.height / 2, 3, 0, Math.PI * 2);
    minimapCtx.fill();
}

function renderGame() {
    // Clear canvas
    ctx.fillStyle = '#050d0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid background
    ctx.strokeStyle = '#0a1a0a';
    ctx.lineWidth = 1;
    const gridSize = 50;
    for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }

    // Draw agent emoji in center
    const agent = gameState.selectedAgent;
    ctx.font = 'bold 120px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(agent.emoji, canvas.width / 2, canvas.height / 2);

    // Draw game info
    ctx.fillStyle = '#0dde7c';
    ctx.font = '20px Orbitron';
    ctx.textAlign = 'left';
    ctx.fillText(`WAVE ${gameState.wave}`, 20, 80);
    ctx.fillText(`LEVEL ${gameState.level}`, 20, 110);
}

// ═══ KEYBOARD INPUT ═══
const keys = {};

document.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;

    // Ability shortcuts
    if (gameState.gameStarted) {
        switch (e.key.toLowerCase()) {
            case 'q':
            case 'w':
            case 'e':
            case 'r':
                useAbility(e.key.toUpperCase());
                break;
        }
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
});

function useAbility(key) {
    const agent = gameState.selectedAgent;
    const ability = agent.abilities.find(a => a.key === key);
    
    if (ability) {
        // Visual feedback
        console.log(`Used ${ability.name}!`);
        
        // Damage/Heal logic would go here
        if (gameState.xp < gameState.maxXp) {
            gameState.xp += 5;
        } else {
            gameState.level++;
            gameState.xp = 0;
            gameState.maxXp += 20;
            document.getElementById('levelStat').textContent = `LV ${gameState.level}`;
        }
    }
}

// ═══ MOUSE INPUT ═══
canvas.addEventListener('click', (e) => {
    if (!gameState.gameStarted) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Attack logic would go here
    gameState.kills++;
    gameState.gold += 10;
    document.getElementById('killStat').textContent = `⚔ ${gameState.kills}`;
    document.getElementById('goldStat').textContent = `⚡ ${gameState.gold}`;
});

// ═══ STATS OBJECT ═══
// Fixed: agents stats are properties, not array
AGENTS.forEach(agent => {
    // Convert stats object for display if needed
});
