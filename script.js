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
    player: null,
    enemies: [],
    turrets: [],
    projectiles: [],
};

// ═══ GAME ENTITIES ═══
class Player {
    constructor(x, y, agent) {
        this.x = x;
        this.y = y;
        this.agent = agent;
        this.width = 40;
        this.height = 40;
        this.speed = 3;
        this.radius = 20;
        this.hp = agent.stats.hp;
        this.maxHp = agent.stats.hp;
        this.attackRange = 100;
        this.attackDamage = agent.stats.atk;
    }

    update(keys) {
        // Movement
        if (keys['arrowup'] || keys['w']) this.y -= this.speed;
        if (keys['arrowdown'] || keys['s']) this.y += this.speed;
        if (keys['arrowleft'] || keys['a']) this.x -= this.speed;
        if (keys['arrowright'] || keys['d']) this.x += this.speed;

        // Keep player in bounds
        const padding = 50;
        if (this.x < padding) this.x = padding;
        if (this.x > canvas.width - padding) this.x = canvas.width - padding;
        if (this.y < padding) this.y = padding;
        if (this.y > canvas.height - padding) this.y = canvas.height - padding;
    }

    draw(ctx) {
        // Draw player
        ctx.fillStyle = this.agent.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // Draw emoji
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.agent.emoji, this.x, this.y);

        // Draw HP bar
        const barWidth = 50;
        const barHeight = 4;
        ctx.fillStyle = '#333';
        ctx.fillRect(this.x - barWidth / 2, this.y - this.radius - 15, barWidth, barHeight);

        const healthPercent = this.hp / this.maxHp;
        ctx.fillStyle = '#0dde7c';
        ctx.fillRect(this.x - barWidth / 2, this.y - this.radius - 15, barWidth * healthPercent, barHeight);
    }

    distanceTo(entity) {
        const dx = this.x - entity.x;
        const dy = this.y - entity.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
}

class Enemy {
    constructor(x, y, type = 'minion') {
        this.x = x;
        this.y = y;
        this.type = type; // 'minion', 'knight', 'mage'
        this.width = 30;
        this.height = 30;
        this.radius = 15;
        this.speed = 1.5;
        this.hp = type === 'minion' ? 20 : type === 'knight' ? 40 : 30;
        this.maxHp = this.hp;
        this.damage = type === 'minion' ? 5 : type === 'knight' ? 10 : 8;
        this.attackRange = 60;
        this.attackCooldown = 0;
        this.color = '#e84057';
        this.emoji = type === 'minion' ? '👹' : type === 'knight' ? '🗡️' : '🔮';
        this.gold = type === 'minion' ? 10 : type === 'knight' ? 25 : 20;
    }

    update(player) {
        // Simple AI: move towards player
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 0) {
            this.x += (dx / distance) * this.speed;
            this.y += (dy / distance) * this.speed;
        }

        // Attack cooldown
        if (this.attackCooldown > 0) this.attackCooldown--;
    }

    draw(ctx) {
        // Draw enemy circle
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // Draw emoji
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.emoji, this.x, this.y);

        // Draw HP bar
        const barWidth = 40;
        const barHeight = 3;
        ctx.fillStyle = '#333';
        ctx.fillRect(this.x - barWidth / 2, this.y - this.radius - 12, barWidth, barHeight);

        const healthPercent = this.hp / this.maxHp;
        ctx.fillStyle = '#e84057';
        ctx.fillRect(this.x - barWidth / 2, this.y - this.radius - 12, barWidth * healthPercent, barHeight);
    }

    canAttack() {
        return this.attackCooldown <= 0;
    }

    attack() {
        this.attackCooldown = 60; // 1 second at 60 FPS
    }
}

class Turret {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 35;
        this.height = 35;
        this.radius = 17;
        this.hp = 150;
        this.maxHp = 150;
        this.attackRange = 250;
        this.attackDamage = 15;
        this.attackCooldown = 0;
        this.color = '#c89b3c';
    }

    update() {
        if (this.attackCooldown > 0) this.attackCooldown--;
    }

    draw(ctx) {
        // Draw tower base
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // Draw outline
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.stroke();

        // Draw tower emoji
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#000';
        ctx.fillText('🏯', this.x, this.y);

        // Draw attack range (faint)
        ctx.strokeStyle = 'rgba(200, 155, 60, 0.1)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.attackRange, 0, Math.PI * 2);
        ctx.stroke();

        // Draw HP bar
        const barWidth = 40;
        const barHeight = 3;
        ctx.fillStyle = '#333';
        ctx.fillRect(this.x - barWidth / 2, this.y - this.radius - 12, barWidth, barHeight);

        const healthPercent = this.hp / this.maxHp;
        ctx.fillStyle = '#c89b3c';
        ctx.fillRect(this.x - barWidth / 2, this.y - this.radius - 12, barWidth * healthPercent, barHeight);
    }

    canAttack() {
        return this.attackCooldown <= 0;
    }

    attack() {
        this.attackCooldown = 90; // 1.5 seconds at 60 FPS
    }
}

class Projectile {
    constructor(x, y, targetX, targetY, damage, color = '#0dde7c') {
        this.x = x;
        this.y = y;
        this.targetX = targetX;
        this.targetY = targetY;
        this.damage = damage;
        this.color = color;
        this.speed = 5;
        this.radius = 5;

        const dx = targetX - x;
        const dy = targetY - y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        this.vx = (dx / dist) * this.speed;
        this.vy = (dy / dist) * this.speed;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
    }

    reachedTarget() {
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        return Math.sqrt(dx * dx + dy * dy) < 10;
    }
}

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

// ═══ CANVAS SETUP ═══
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const minimapCanvas = document.getElementById('minimapCanvas');
const minimapCtx = minimapCanvas.getContext('2d');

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

function renderMenu() {
    // Menu is already rendered in HTML
}

function goToMenu() {
    showScreen('menu');
    stopGameLoop();
    gameState.gameStarted = false;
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
        'Arrow Keys or WASD to move\n' +
        'Q, W, E, R for abilities\n' +
        'Click to attack\n' +
        'Destroy turrets, defeat waves of enemies!');
}

// ═══ AGENT SELECTION ═══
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
    
    // Reset game state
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
    gameState.enemies = [];
    gameState.turrets = [];
    gameState.projectiles = [];

    // Create player
    gameState.player = new Player(canvas.width / 2, canvas.height / 2, agent);

    // Create turrets on map
    gameState.turrets.push(new Turret(150, 150));
    gameState.turrets.push(new Turret(canvas.width - 150, 150));
    gameState.turrets.push(new Turret(150, canvas.height - 150));
    gameState.turrets.push(new Turret(canvas.width - 150, canvas.height - 150));

    // Update HUD
    document.getElementById('champPortrait').textContent = agent.emoji;
    document.documentElement.style.setProperty('--champ-color', agent.color);

    showScreen('game');
    initializeCanvas();
    spawnWave();
    startGameLoop();
}

function initializeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    minimapCanvas.width = 120;
    minimapCanvas.height = 120;
}

window.addEventListener('resize', initializeCanvas);

// ═══ WAVE SPAWNING ═══
function spawnWave() {
    const waveSize = 3 + gameState.wave;
    const enemyTypes = ['minion', 'minion', 'knight', 'mage'];

    for (let i = 0; i < waveSize; i++) {
        const angle = (i / waveSize) * Math.PI * 2;
        const distance = 300;
        const x = canvas.width / 2 + Math.cos(angle) * distance;
        const y = canvas.height / 2 + Math.sin(angle) * distance;
        const type = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
        
        gameState.enemies.push(new Enemy(x, y, type));
    }
}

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
    if (!gameState.gameStarted || !gameState.player) return;

    gameState.time++;

    // Update player
    gameState.player.update(keys);

    // Update enemies
    gameState.enemies.forEach(enemy => {
        enemy.update(gameState.player);

        // Enemy attacks player
        const distance = gameState.player.distanceTo(enemy);
        if (distance < enemy.attackRange && enemy.canAttack()) {
            gameState.player.hp -= enemy.damage;
            if (gameState.player.hp < 0) gameState.player.hp = 0;
            enemy.attack();
        }
    });

    // Update turrets
    gameState.turrets.forEach(turret => {
        turret.update();

        // Turret targets closest enemy
        let closestEnemy = null;
        let closestDist = turret.attackRange;

        gameState.enemies.forEach(enemy => {
            const dist = Math.sqrt((turret.x - enemy.x) ** 2 + (turret.y - enemy.y) ** 2);
            if (dist < closestDist) {
                closestEnemy = enemy;
                closestDist = dist;
            }
        });

        // Turret shoots
        if (closestEnemy && turret.canAttack()) {
            gameState.projectiles.push(new Projectile(turret.x, turret.y, closestEnemy.x, closestEnemy.y, turret.attackDamage, '#c89b3c'));
            turret.attack();
        }
    });

    // Update projectiles
    gameState.projectiles = gameState.projectiles.filter(proj => {
        proj.update();

        // Check collision with enemies
        gameState.enemies.forEach(enemy => {
            const dist = Math.sqrt((proj.x - enemy.x) ** 2 + (proj.y - enemy.y) ** 2);
            if (dist < proj.radius + enemy.radius) {
                enemy.hp -= proj.damage;
                proj.x = -1000; // Remove projectile
            }
        });

        return proj.x > -100 && proj.x < canvas.width + 100;
    });

    // Remove dead enemies
    gameState.enemies = gameState.enemies.filter(enemy => {
        if (enemy.hp <= 0) {
            gameState.gold += enemy.gold;
            gameState.kills++;
            gameState.xp += 10;
            return false;
        }
        return true;
    });

    // Remove dead turrets
    gameState.turrets = gameState.turrets.filter(turret => turret.hp > 0);

    // Spawn new wave if all enemies defeated
    if (gameState.enemies.length === 0 && gameState.time % 300 === 0) {
        gameState.wave++;
        document.getElementById('waveTag').textContent = `WAVE ${gameState.wave}`;
        spawnWave();
    }

    // Level up
    if (gameState.xp >= gameState.maxXp) {
        gameState.level++;
        gameState.xp = 0;
        gameState.maxXp += 20;
        gameState.player.hp = gameState.player.maxHp;
    }

    // Check if player died
    if (gameState.player.hp <= 0) {
        endGame();
    }

    // Update HUD
    const minutes = Math.floor(gameState.time / 3600);
    const seconds = Math.floor((gameState.time % 3600) / 60);
    document.getElementById('gameTimer').textContent = 
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    document.getElementById('goldStat').textContent = `⚡ ${gameState.gold}`;
    document.getElementById('killStat').textContent = `⚔ ${gameState.kills}`;
    document.getElementById('levelStat').textContent = `LV ${gameState.level}`;

    updateResourceBars();
    updateMinimap();
}

function updateResourceBars() {
    if (!gameState.player) return;

    const hpPercent = (gameState.player.hp / gameState.player.maxHp) * 100;
    const mpPercent = (gameState.mp / gameState.maxMp) * 100;
    const xpPercent = (gameState.xp / gameState.maxXp) * 100;

    document.getElementById('hpFill').style.width = hpPercent + '%';
    document.getElementById('mpFill').style.width = mpPercent + '%';
    document.getElementById('xpFill').style.width = xpPercent + '%';

    document.getElementById('hpVal').textContent = `${Math.ceil(gameState.player.hp)}/${gameState.player.maxHp}`;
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

    // Draw turrets on minimap
    minimapCtx.fillStyle = '#c89b3c';
    gameState.turrets.forEach(turret => {
        const mmX = (turret.x / canvas.width) * minimapCanvas.width;
        const mmY = (turret.y / canvas.height) * minimapCanvas.height;
        minimapCtx.beginPath();
        minimapCtx.arc(mmX, mmY, 3, 0, Math.PI * 2);
        minimapCtx.fill();
    });

    // Draw enemies on minimap
    minimapCtx.fillStyle = '#e84057';
    gameState.enemies.forEach(enemy => {
        const mmX = (enemy.x / canvas.width) * minimapCanvas.width;
        const mmY = (enemy.y / canvas.height) * minimapCanvas.height;
        minimapCtx.beginPath();
        minimapCtx.arc(mmX, mmY, 2, 0, Math.PI * 2);
        minimapCtx.fill();
    });

    // Draw player on minimap
    if (gameState.player) {
        minimapCtx.fillStyle = '#0dde7c';
        const mmX = (gameState.player.x / canvas.width) * minimapCanvas.width;
        const mmY = (gameState.player.y / canvas.height) * minimapCanvas.height;
        minimapCtx.beginPath();
        minimapCtx.arc(mmX, mmY, 4, 0, Math.PI * 2);
        minimapCtx.fill();
    }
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

    // Draw turrets
    gameState.turrets.forEach(turret => turret.draw(ctx));

    // Draw enemies
    gameState.enemies.forEach(enemy => enemy.draw(ctx));

    // Draw projectiles
    gameState.projectiles.forEach(proj => proj.draw(ctx));

    // Draw player
    if (gameState.player) {
        gameState.player.draw(ctx);
    }

    // Draw enemy count
    ctx.fillStyle = '#e84057';
    ctx.font = '16px Orbitron';
    ctx.textAlign = 'left';
    ctx.fillText(`ENEMIES: ${gameState.enemies.length}`, 20, 140);
    ctx.fillText(`WAVE: ${gameState.wave}`, 20, 160);
}

function endGame() {
    stopGameLoop();
    gameState.gameStarted = false;
    const stats = `GAME OVER\n\nWave: ${gameState.wave}\nKills: ${gameState.kills}\nGold: ${gameState.gold}\nLevel: ${gameState.level}`;
    alert(stats);
    goToMenu();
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
    if (!gameState.selectedAgent) return;

    const agent = gameState.selectedAgent;
    const ability = agent.abilities.find(a => a.key === key);
    
    if (ability) {
        console.log(`Used ${ability.name}!`);
        gameState.mp -= 10;
        if (gameState.mp < 0) gameState.mp = 0;
    }
}

// ═══ MOUSE INPUT ═══
canvas.addEventListener('click', (e) => {
    if (!gameState.gameStarted || !gameState.player) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Attack closest enemy
    let closestEnemy = null;
    let closestDist = gameState.player.attackRange;

    gameState.enemies.forEach(enemy => {
        const dist = gameState.player.distanceTo(enemy);
        if (dist < closestDist) {
            closestEnemy = enemy;
            closestDist = dist;
        }
    });

    if (closestEnemy) {
        closestEnemy.hp -= gameState.player.attackDamage;
    }
});
