const apiKeySetup = document.getElementById('apiKeySetup');
const mainApp = document.getElementById('mainApp');
const apiKeyInput = document.getElementById('apiKeyInput');
const saveApiKeyBtn = document.getElementById('saveApiKey');
const useDemoModeBtn = document.getElementById('useDemoMode');
const changeApiKeyBtn = document.getElementById('changeApiKey');
const apiStatus = document.getElementById('apiStatus');

const searchForm = document.getElementById('searchForm');
const toggleFiltersBtn = document.getElementById('toggleFiltersBtn'); // NOVO
const advancedFilters = document.getElementById('advancedFilters');   // NOVO
const searchInput = document.getElementById('searchInput');
const platformSelect = document.getElementById('platformSelect');
const genreSelect = document.getElementById('genreSelect');
const orderingSelect = document.getElementById('orderingSelect');
const startDate = document.getElementById('startDate');
const endDate = document.getElementById('endDate');
const searchBtn = document.getElementById('searchBtn');
const searchText = document.getElementById('searchText');
const searchLoading = document.getElementById('searchLoading');

const genreButtons = document.querySelectorAll('.genre-btn');
const errorMessage = document.getElementById('errorMessage');
const loadingIndicator = document.getElementById('loadingIndicator');
const resultsSection = document.getElementById('resultsSection');
const resultsTitle = document.getElementById('resultsTitle');
const resultsCount = document.getElementById('resultsCount');
const gamesContainer = document.getElementById('gamesContainer');
const noResults = document.getElementById('noResults');
const clearFiltersBtn = document.getElementById('clearFilters');

const gridViewBtn = document.getElementById('gridViewBtn');
const listViewBtn = document.getElementById('listViewBtn');

const prevPageBtn = document.getElementById('prevPage');
const nextPageBtn = document.getElementById('nextPage');
const pageInfo = document.getElementById('pageInfo');

const gameModal = document.getElementById('gameModal');
const modalTitle = document.getElementById('modalTitle');
const modalContent = document.getElementById('modalContent');
const closeModalBtn = document.getElementById('closeModal');

let apiKey = '';
let isDemoMode = false;
let isLoading = false;
let currentPage = 1;
let totalResults = 0;
let resultsPerPage = 20;
let currentQuery = {};
let currentViewMode = 'grid';

const demoGames = [
    {
        id: 1,
        name: "The Witcher 3: Wild Hunt",
        background_image: "https://via.placeholder.com/300x200/667eea/ffffff?text=The+Witcher+3",
        rating: 4.66,
        metacritic: 93,
        released: "2015-05-19",
        genres: [{ name: "RPG" }, { name: "Aventura" }],
        platforms: [{ platform: { name: "PC" } }, { platform: { name: "PlayStation 4" } }],
        description_raw: "Um RPG épico de mundo aberto com uma história envolvente e personagens memoráveis."
    },
    {
        id: 2,
        name: "Cyberpunk 2077",
        background_image: "https://via.placeholder.com/300x200/764ba2/ffffff?text=Cyberpunk+2077",
        rating: 4.1,
        metacritic: 86,
        released: "2020-12-10",
        genres: [{ name: "RPG" }, { name: "Ação" }],
        platforms: [{ platform: { name: "PC" } }, { platform: { name: "PlayStation 5" } }],
        description_raw: "Um RPG de ação futurista ambientado em Night City, uma megalópole obcecada por poder, glamour e modificações corporais."
    },
    {
        id: 3,
        name: "Grand Theft Auto V",
        background_image: "https://via.placeholder.com/300x200/27ae60/ffffff?text=GTA+V",
        rating: 4.47,
        metacritic: 96,
        released: "2013-09-17",
        genres: [{ name: "Ação" }, { name: "Aventura" }],
        platforms: [{ platform: { name: "PC" } }, { platform: { name: "Xbox One" } }],
        description_raw: "Um jogo de ação-aventura em mundo aberto que permite aos jogadores explorar Los Santos livremente."
    },
    {
        id: 4,
        name: "Red Dead Redemption 2",
        background_image: "https://via.placeholder.com/300x200/e74c3c/ffffff?text=RDR2",
        rating: 4.59,
        metacritic: 97,
        released: "2018-10-26",
        genres: [{ name: "Ação" }, { name: "Aventura" }],
        platforms: [{ platform: { name: "PC" } }, { platform: { name: "PlayStation 4" } }],
        description_raw: "Uma épica aventura no Velho Oeste americano sobre lealdade, sobrevivência e o fim de uma era."
    },
    {
        id: 5,
        name: "Minecraft",
        background_image: "https://via.placeholder.com/300x200/f39c12/ffffff?text=Minecraft",
        rating: 4.4,
        metacritic: 93,
        released: "2011-11-18",
        genres: [{ name: "Indie" }, { name: "Simulação" }],
        platforms: [{ platform: { name: "PC" } }, { platform: { name: "Nintendo Switch" } }],
        description_raw: "Um jogo sandbox que permite aos jogadores construir e explorar mundos infinitos feitos de blocos."
    },
    {
        id: 6,
        name: "Among Us",
        background_image: "https://via.placeholder.com/300x200/9b59b6/ffffff?text=Among+Us",
        rating: 3.9,
        metacritic: 85,
        released: "2018-06-15",
        genres: [{ name: "Indie" }, { name: "Casual" }],
        platforms: [{ platform: { name: "PC" } }, { platform: { name: "Android" } }],
        description_raw: "Um jogo multiplayer online de dedução social ambientado no espaço."
    }
]

document.addEventListener('DOMContentLoaded', () => {
    loadApiKey()
    setupEventListeners()
    setDefaultDates()
})

function setupEventListeners() {
    saveApiKeyBtn.addEventListener('click', saveApiKey);
    useDemoModeBtn.addEventListener('click', enableDemoMode);
    changeApiKeyBtn.addEventListener('click', showApiKeySetup);
    searchForm.addEventListener('submit', handleSearch);
    clearFiltersBtn.addEventListener('click', clearFilters);
    
    // NOVO: Adiciona o evento de clique para mostrar/esconder os filtros
    toggleFiltersBtn.addEventListener('click', () => {
        advancedFilters.classList.toggle('show');
    });
    
    genreButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const genre = btn.dataset.genre;
            genreSelect.value = genre;
            searchInput.value = '';
            // Opcional: fecha o painel de filtros se estiver aberto ao clicar em um gênero rápido
            if (advancedFilters.classList.contains('show')) {
                advancedFilters.classList.remove('show');
            }
            handleSearch(new Event('submit'));
        });
    });
    
    gridViewBtn.addEventListener('click', () => setViewMode('grid'));
    listViewBtn.addEventListener('click', () => setViewMode('list'));
    
    prevPageBtn.addEventListener('click', () => changePage(currentPage - 1));
    nextPageBtn.addEventListener('click', () => changePage(currentPage + 1));
    
    closeModalBtn.addEventListener('click', closeModal);
    gameModal.addEventListener('click', (e) => {
        if (e.target === gameModal) closeModal();
    });
    
    apiKeyInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            saveApiKey();
        }
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !gameModal.classList.contains('hidden')) {
            closeModal();
        }
    });
}

function setDefaultDates() {
    const today = new Date();
    const twoYearsAgo = new Date(today.getFullYear() - 2, today.getMonth(), today.getDate());
    
    endDate.value = today.toISOString().split('T')[0];
    startDate.value = twoYearsAgo.toISOString().split('T')[0];
}

function loadApiKey() {
    const savedApiKey = localStorage.getItem('rawg_api_key');
    const savedDemoMode = localStorage.getItem('rawg_demo_mode');
    
    if (savedDemoMode === 'true') {
        enableDemoMode();
    } else if (savedApiKey) {
        apiKey = savedApiKey;
        showMainApp();
        updateApiStatus();
    } else {
        showApiKeySetup();
    }
}

function saveApiKey() {
    const key = apiKeyInput.value.trim();
    if (!key) {
        showError('Por favor, insira uma chave de API válida.');
        return;
    }
    
    apiKey = key;
    isDemoMode = false;
    localStorage.setItem('rawg_api_key', key);
    localStorage.removeItem('rawg_demo_mode');
    
    showMainApp();
    updateApiStatus();
}

// Habilitar modo demo
function enableDemoMode() {
    isDemoMode = true;
    apiKey = '';
    localStorage.setItem('rawg_demo_mode', 'true');
    localStorage.removeItem('rawg_api_key');
    
    showMainApp();
    updateApiStatus();
    
    // Mostrar jogos demo
    displayDemoGames();
}

// Mostrar configuração da API key
function showApiKeySetup() {
    apiKeySetup.classList.remove('hidden');
    mainApp.classList.add('hidden');
    apiKeyInput.value = '';
    apiKeyInput.focus();
}

// Mostrar aplicativo principal
function showMainApp() {
    apiKeySetup.classList.add('hidden');
    mainApp.classList.remove('hidden');
    searchInput.focus();
}

// Atualizar status da API
function updateApiStatus() {
    if (isDemoMode) {
        apiStatus.textContent = '🎭 Modo Demo';
        apiStatus.className = 'status-demo';
    } else {
        apiStatus.textContent = '🔑 API Conectada';
        apiStatus.className = 'status-api';
    }
}

// Lidar com busca
function handleSearch(e) {
    e.preventDefault();
    
    if (isLoading) return;
    
    const query = buildQuery();
    if (!query.search && !query.genres && !query.platforms && !query.dates) {
        // Remove a exigência para permitir buscar por "mais recentes", por exemplo.
        // Se quiser manter, descomente a linha abaixo.
        // showError('Por favor, insira pelo menos um critério de busca.');
        // return;
    }
    
    currentQuery = query;
    performSearch(query, 1);
}

// Construir query de busca
function buildQuery() {
    const query = {};
    
    if (searchInput.value.trim()) {
        query.search = searchInput.value.trim();
    }
    
    if (platformSelect.value) {
        query.platforms = platformSelect.value;
    }
    
    if (genreSelect.value) {
        query.genres = genreSelect.value;
    }
    
    if (startDate.value && endDate.value) {
        query.dates = `${startDate.value},${endDate.value}`;
    }
    
    query.ordering = orderingSelect.value || '-rating';
    
    return query;
}

// Realizar busca
async function performSearch(query, page = 1) {
    showLoading();
    currentPage = page;
    
    try {
        if (isDemoMode) {
            // Simular delay da API
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Filtrar dados demo baseado na query
            let filteredGames = [...demoGames];
            
            if (query.search) {
                const searchTerm = query.search.toLowerCase();
                filteredGames = filteredGames.filter(game => 
                    game.name.toLowerCase().includes(searchTerm)
                );
            }
            
            if (query.genres) {
                filteredGames = filteredGames.filter(game => 
                    game.genres.some(genre => 
                        genre.name.toLowerCase().replace(' ', '-').includes(query.genres.replace('role-playing-games-rpg', 'rpg'))
                    )
                );
            }
            
            // Simular paginação
            const startIndex = (page - 1) * resultsPerPage;
            const endIndex = startIndex + resultsPerPage;
            const paginatedGames = filteredGames.slice(startIndex, endIndex);
            
            displayResults(paginatedGames, filteredGames.length, page);
            return;
        }
        
        // Construir URL da API
        const params = new URLSearchParams();
        params.append('key', apiKey);
        params.append('page_size', resultsPerPage.toString());
        params.append('page', page.toString());
        
        Object.keys(query).forEach(key => {
            if (query[key] && key !== 'ordering') {
                params.append(key, query[key]);
            }
        });
        
        if (query.ordering) {
            params.append('ordering', query.ordering);
        }
        
        const response = await fetch(`https://api.rawg.io/api/games?${params}`);
        
        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('Chave de API inválida. Verifique sua chave.');
            } else if (response.status === 429) {
                throw new Error('Limite de requisições excedido. Tente novamente mais tarde.');
            } else {
                throw new Error('Erro ao buscar jogos. Tente novamente.');
            }
        }
        
        const data = await response.json();
        displayResults(data.results || [], data.count || 0, page);
        
    } catch (error) {
        console.error('Error searching games:', error);
        showError(error.message);
    } finally {
        hideLoading();
    }
}

// Mostrar loading
function showLoading() {
    isLoading = true;
    searchBtn.disabled = true;
    searchText.classList.add('hidden');
    searchLoading.classList.remove('hidden');
    
    loadingIndicator.classList.remove('hidden');
    resultsSection.classList.add('hidden');
    noResults.classList.add('hidden');
    errorMessage.classList.add('hidden');
}

// Esconder loading
function hideLoading() {
    isLoading = false;
    searchBtn.disabled = false;
    searchText.classList.remove('hidden');
    searchLoading.classList.add('hidden');
    
    loadingIndicator.classList.add('hidden');
}

// Exibir resultados
function displayResults(games, total, page) {
    totalResults = total;
    currentPage = page;
    
    if (games.length === 0) {
        showNoResults();
        return;
    }
    
    resultsTitle.textContent = '🎮 Resultados da Busca';
    resultsCount.textContent = `${total} jogo${total !== 1 ? 's' : ''} encontrado${total !== 1 ? 's' : ''}`;
    
    gamesContainer.innerHTML = '';
    
    games.forEach(game => {
        const gameElement = createGameElement(game);
        gamesContainer.appendChild(gameElement);
    });
    
    updatePagination();
    
    resultsSection.classList.remove('hidden');
    noResults.classList.add('hidden');
}

// Criar elemento de jogo
function createGameElement(game) {
    const gameDiv = document.createElement('div');
    gameDiv.className = `game-card ${currentViewMode === 'list' ? 'list-view' : ''}`;
    
    const releaseDate = new Date(game.released || Date.now());
    const formattedDate = releaseDate.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
    
    const imageUrl = game.background_image || `https://via.placeholder.com/300x200/667eea/ffffff?text=${encodeURIComponent(game.name)}`;
    const rating = game.rating || 0;
    const metacritic = game.metacritic || 0;
    
    let ratingClass = 'medium';
    if (rating >= 4.5) ratingClass = '';
    else if (rating < 3.5) ratingClass = 'low';
    
    const genres = game.genres ? game.genres.slice(0, 3).map(g => g.name) : [];
    const platforms = game.platforms ? game.platforms.slice(0, 3).map(p => p.platform.name) : [];
    
    gameDiv.innerHTML = `
        <img src="${imageUrl}" alt="${game.name}" class="game-image" onerror="this.src='https://via.placeholder.com/300x200/667eea/ffffff?text=Jogo'">
        <div class="game-content">
            <h3 class="game-title">${game.name}</h3>
            <div class="game-rating">
                <span class="rating-score ${ratingClass}">${rating.toFixed(1)} ⭐</span>
                ${metacritic > 0 ? `<span class="metacritic-score">${metacritic} MC</span>` : ''}
            </div>
            <div class="game-genres">
                ${genres.map(genre => `<span class="genre-tag">${genre}</span>`).join('')}
            </div>
            <div class="game-platforms">
                ${platforms.map(platform => `<span class="platform-tag">${platform}</span>`).join('')}
            </div>
            <div class="game-meta">
                <span class="release-date">📅 ${formattedDate}</span>
            </div>
        </div>
    `;
    
    gameDiv.addEventListener('click', () => openGameModal(game));
    
    return gameDiv;
}

// Abrir modal do jogo
async function openGameModal(game) {
    modalTitle.textContent = game.name;
    modalContent.innerHTML = '<div class="loading-spinner" style="margin: 40px auto;"></div>';
    
    gameModal.classList.remove('hidden');
    
    if (!isDemoMode && apiKey) {
        try {
            const response = await fetch(`https://api.rawg.io/api/games/${game.id}?key=${apiKey}`);
            if (response.ok) {
                const detailedGame = await response.json();
                modalContent.innerHTML = createGameModalContent(detailedGame, true);
            } else {
                 modalContent.innerHTML = createGameModalContent(game, false);
            }
        } catch (error) {
            console.error('Error fetching game details:', error);
            modalContent.innerHTML = createGameModalContent(game, false);
        }
    } else {
        modalContent.innerHTML = createGameModalContent(game, false);
    }
}

// Criar conteúdo do modal
function createGameModalContent(game, detailed = false) {
    const imageUrl = game.background_image || `https://via.placeholder.com/400x250/667eea/ffffff?text=${encodeURIComponent(game.name)}`;
    const rating = game.rating || 0;
    const metacritic = game.metacritic || 0;
    const releaseDate = new Date(game.released || Date.now()).toLocaleDateString('pt-BR');
    
    const genres = game.genres ? game.genres.map(g => g.name) : [];
    const platforms = game.platforms ? game.platforms.map(p => p.platform.name) : [];
    const developers = game.developers ? game.developers.map(d => d.name).join(', ') : 'N/A';
    const publishers = game.publishers ? game.publishers.map(p => p.name).join(', ') : 'N/A';
    
    const description = game.description_raw || game.description || 'Descrição não disponível.';
    
    return `
        <div style="text-align: center; margin-bottom: 20px;">
            <img src="${imageUrl}" alt="${game.name}" style="width: 100%; max-width: 400px; border-radius: 10px;" onerror="this.src='https://via.placeholder.com/400x250/667eea/ffffff?text=Jogo'">
        </div>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 20px;">
            <div style="background: #414141ff; padding: 15px; border-radius: 10px;">
                <strong>Avaliação:</strong><br>
                <span style="color: #27ae60; font-size: 1.2rem;">${rating.toFixed(1)} ⭐</span>
                ${metacritic > 0 ? `<br><span style="color: #9b59b6;">Metacritic: ${metacritic}</span>` : ''}
            </div>
            <div style="background: #414141ff; padding: 15px; border-radius: 10px;">
                <strong>Lançamento:</strong><br>
                ${releaseDate}
            </div>
        </div>
        
        <div style="margin-bottom: 20px;">
            <strong>Gêneros:</strong><br>
            <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px;">
                ${genres.map(genre => `<span style="background: #667eea; color: white; padding: 4px 10px; border-radius: 15px; font-size: 0.9rem;">${genre}</span>`).join('')}
            </div>
        </div>
        
        <div style="margin-bottom: 20px;">
            <strong>Plataformas:</strong><br>
            <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px;">
                ${platforms.map(platform => `<span style="background: #764ba2; color: white; padding: 4px 10px; border-radius: 15px; font-size: 0.9rem;">${platform}</span>`).join('')}
            </div>
        </div>
        
        ${detailed && developers !== 'N/A' ? `
        <div style="margin-bottom: 20px;">
            <strong>Desenvolvedores:</strong><br>
            ${developers}
        </div>
        ` : ''}
        
        ${detailed && publishers !== 'N/A' ? `
        <div style="margin-bottom: 20px;">
            <strong>Publicadoras:</strong><br>
            ${publishers}
        </div>
        ` : ''}
        
        <div style="margin-bottom: 20px;">
            <strong>Descrição:</strong><br>
            <p style="line-height: 1.6; margin-top: 10px;">${description}</p>
        </div>
        
        ${game.website ? `
        <div style="text-align: center; margin-top: 20px;">
            <a href="${game.website}" target="_blank" style="display: inline-block; background: #667eea; color: white; padding: 12px 25px; border-radius: 25px; text-decoration: none; font-weight: 600;">
                🌐 Site Oficial
            </a>
        </div>
        ` : ''}
    `;
}

// Fechar modal
function closeModal() {
    gameModal.classList.add('hidden');
}

// Definir modo de visualização
function setViewMode(mode) {
    currentViewMode = mode;
    
    if (mode === 'grid') {
        gamesContainer.classList.remove('list-view');
        gamesContainer.classList.add('grid-view');
        gridViewBtn.classList.add('active');
        listViewBtn.classList.remove('active');
    } else {
        gamesContainer.classList.remove('grid-view');
        gamesContainer.classList.add('list-view');
        listViewBtn.classList.add('active');
        gridViewBtn.classList.remove('active');
    }
    
    const gameCards = gamesContainer.querySelectorAll('.game-card');
    gameCards.forEach(card => {
        if (mode === 'list') {
            card.classList.add('list-view');
        } else {
            card.classList.remove('list-view');
        }
    });
}

// Atualizar paginação
function updatePagination() {
    const totalPages = Math.ceil(totalResults / resultsPerPage);
    
    prevPageBtn.disabled = currentPage <= 1;
    nextPageBtn.disabled = currentPage >= totalPages;
    
    pageInfo.textContent = `Página ${currentPage} de ${totalPages}`;
}

// Mudar página
function changePage(newPage) {
    if (newPage < 1 || newPage > Math.ceil(totalResults / resultsPerPage)) {
        return;
    }
    
    performSearch(currentQuery, newPage);
}

// Mostrar "sem resultados"
function showNoResults() {
    resultsSection.classList.add('hidden');
    noResults.classList.remove('hidden');
}

// Limpar filtros
function clearFilters() {
    searchInput.value = '';
    platformSelect.value = '';
    genreSelect.value = '';
    orderingSelect.value = '-rating';
    setDefaultDates();
    
    resultsSection.classList.add('hidden');
    noResults.classList.add('hidden');
    if (advancedFilters.classList.contains('show')) {
        advancedFilters.classList.remove('show');
    }
}

// Exibir jogos demo
function displayDemoGames() {
    displayResults(demoGames, demoGames.length, 1);
    resultsTitle.textContent = '🎮 Jogos Demo';
}

// Mostrar erro
function showError(message) {
    errorMessage.querySelector('p').textContent = `❌ ${message}`;
    errorMessage.classList.remove('hidden');
    
    setTimeout(() => {
        errorMessage.classList.add('hidden');
    }, 5000);
}