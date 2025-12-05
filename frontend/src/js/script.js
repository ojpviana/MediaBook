// frontend/src/js/script.js

// --- CONFIGURAÇÃO ---
const TMDB_KEY = '3fd2be6f0c70a2a598f084ddfb75487c';
const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMG = 'https://image.tmdb.org/t/p/w500';

// --- ELEMENTOS ---
const searchInput = document.getElementById('searchInput');
const mediaGrid = document.getElementById('mediaGrid');
const emptyState = document.getElementById('emptyState');
const filterButtons = document.querySelectorAll('.filter-btn');
const navButtons = document.querySelectorAll('.nav-btn');
const summaryCount = document.querySelector('.summary-count');
const viewModeBtns = document.querySelectorAll('.view-mode-btn'); // Botões Grid/List

// --- ESTADO ---
let currentType = 'all';
let currentView = 'grid'; // 'grid' ou 'list'
let currentItems = [];    // Guarda os itens carregados para trocar o visual sem recarregar API

// --- MESSAGE MODAL ---
function showMessage(title, text) {
    const modal = document.getElementById('messageModal');
    if (modal) {
        document.getElementById('messageModalTitle').textContent = title;
        document.getElementById('messageModalText').textContent = text;
        modal.classList.add('show');

        const okBtn = document.getElementById('messageModalOk');
        const closeBtn = document.getElementById('messageModalClose');

        const closeModal = () => modal.classList.remove('show');

        okBtn.onclick = closeModal;
        closeBtn.onclick = closeModal;
        modal.onclick = (e) => {
            if(e.target === modal) {
                closeModal();
            }
        }
    }
}

// --- 1. CONTROLE DE VISUALIZAÇÃO (GRID vs LIST) ---
viewModeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Atualiza estado
        currentView = btn.dataset.view;

        // Atualiza botões (quem está ativo?)
        viewModeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Renderiza de novo com o novo visual
        renderResults(currentItems);
    });
});

// --- 2. FILTROS ---
function setActiveFilter(type) {
    currentType = type;
    [...filterButtons, ...navButtons].forEach(btn => {
        if (btn.dataset.type === type) btn.classList.add('active');
        else btn.classList.remove('active');
    });

    if (searchInput && searchInput.value.trim() !== '') {
        searchMedia(searchInput.value);
    } else {
        loadPopularMedia(type);
    }
}

[...filterButtons, ...navButtons].forEach(btn => {
    btn.addEventListener('click', (e) => setActiveFilter(e.currentTarget.dataset.type));
});

// --- 3. APIs E BUSCA ---
async function loadPopularMedia(type = 'all') {
    if(mediaGrid) mediaGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 20px;">Carregando populares...</p>';
    if(emptyState) emptyState.style.display = 'none';

    try {
        let items = [];
        switch (type) {
            case 'movie': items = await fetchTMDBTrending('movie'); break;
            case 'series': items = await fetchTMDBTrending('tv'); break;
            case 'book': items = await fetchGoogleBooks('best sellers'); break;
            case 'anime': items = await fetchJikanTop(); break;
            default: items = await fetchTMDBTrending('all'); break;
        }
        
        updateSummaryTitle(type);
        renderResults(items);
    } catch (error) {
        console.error(error);
        if(mediaGrid) mediaGrid.innerHTML = '<p>Erro ao carregar.</p>';
    }
}

async function searchMedia(query) {
    if (!query) return;
    try {
        let items = [];
        switch (currentType) {
            case 'movie': items = await fetchTMDB(query, 'movie'); break;
            case 'series': items = await fetchTMDB(query, 'tv'); break;
            case 'book': items = await fetchGoogleBooks(query); break;
            case 'anime': items = await fetchJikanAnime(query); break;
            default: items = await fetchTMDB(query, 'multi'); break;
        }
        if(summaryCount) summaryCount.textContent = `${items.length} resultados encontrados`;
        renderResults(items);
    } catch (error) {
        console.error(error);
    }
}

// Funções de Fetch (Mantidas iguais, resumidas aqui)
async function fetchTMDB(query, ep) {
    const url = ep === 'multi' ? `${TMDB_BASE}/search/multi` : `${TMDB_BASE}/search/${ep}`;
    const res = await fetch(`${url}?api_key=${TMDB_KEY}&language=pt-BR&query=${query}`);
    const data = await res.json();
    return formatTMDB(data.results, ep);
}
async function fetchTMDBTrending(type) {
    const res = await fetch(`${TMDB_BASE}/trending/${type}/week?api_key=${TMDB_KEY}&language=pt-BR`);
    const data = await res.json();
    return formatTMDB(data.results, type);
}
function formatTMDB(results, type) {
    return results.filter(i => i.media_type !== 'person').map(item => ({
        mediaId: item.id,
        title: item.title || item.name,
        poster: item.poster_path ? `${TMDB_IMG}${item.poster_path}` : 'https://via.placeholder.com/200x300?text=Sem+Imagem',
        year: (item.release_date || item.first_air_date || '????').split('-')[0],
        type: (type === 'tv' || item.media_type === 'tv') ? 'Série' : 'Filme',
        rating: item.vote_average ? item.vote_average.toFixed(1) : 'N/A'
    }));
}
async function fetchGoogleBooks(q) {
    const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${q}&maxResults=10&langRestrict=pt`);
    const data = await res.json();
    return (data.items || []).map(i => ({
        mediaId: i.id,
        title: i.volumeInfo.title,
        poster: i.volumeInfo.imageLinks?.thumbnail || 'https://via.placeholder.com/200x300',
        year: (i.volumeInfo.publishedDate || '????').split('-')[0],
        type: 'Livro',
        rating: i.volumeInfo.averageRating || 'N/A'
    }));
}
async function fetchJikanAnime(q) {
    const res = await fetch(`https://api.jikan.moe/v4/anime?q=${q}&limit=10`);
    const data = await res.json();
    return formatJikan(data.data);
}
async function fetchJikanTop() {
    const res = await fetch(`https://api.jikan.moe/v4/top/anime?limit=10`);
    const data = await res.json();
    return formatJikan(data.data);
}
function formatJikan(data) {
    return data.map(i => ({
        mediaId: i.mal_id,
        title: i.title,
        poster: i.images?.jpg?.image_url,
        year: i.year || '????',
        type: 'Anime',
        rating: i.score || 'N/A'
    }));
}

// --- 4. RENDERIZAÇÃO INTELIGENTE ---
function renderResults(items) {
    currentItems = items; // Guarda para usar na troca de view
    if (!mediaGrid) return;
    mediaGrid.innerHTML = '';

    if (items.length === 0) {
        mediaGrid.innerHTML = '<p>Nenhum resultado.</p>';
        return;
    }

    // APLICA A CLASSE CERTA NO CONTAINER
    if (currentView === 'list') {
        mediaGrid.classList.add('list-view');
        mediaGrid.style.display = 'flex'; // Força flexbox
    } else {
        mediaGrid.classList.remove('list-view');
        mediaGrid.style.display = 'grid'; // Força grid
    }

    items.forEach(item => {
        const card = document.createElement('div');
        // Adiciona a classe 'list-view' no card também se necessário
        card.className = `media-card ${currentView === 'list' ? 'list-view' : ''}`;
        
        const safeTitle = item.title ? item.title.replace(/'/g, "\\'") : "";
        const safePoster = item.poster || "";

        card.innerHTML = `
            <div class="card-poster">
                <img src="${item.poster}" alt="${item.title}">
                <div class="card-type-badge">${item.type}</div>
            </div>
            <div class="card-content">
                <h3 class="card-title">${item.title}</h3>
                <p class="card-year">${item.year}</p>
                <div class="rating-section">
                    <span style="color:#fbbf24">⭐</span> ${item.rating}
                </div>
                <div class="card-actions">
                    <button class="action-btn primary" 
                        onclick="window.openModalWithData('${safeTitle}', '${item.type}', '${safePoster}', '${item.year}', '${item.mediaId}')">
                        + Adicionar
                    </button>
                </div>
            </div>
        `;
        mediaGrid.appendChild(card);
    });
}

// Auxiliares
function updateSummaryTitle(type) {
    const titles = { 'movie': 'Filmes Populares', 'series': 'Séries Populares', 'book': 'Livros em Destaque', 'anime': 'Animes Populares', 'all': 'Populares da Semana' };
    if(summaryCount) summaryCount.textContent = titles[type] || 'Catálogo';
}

// Init
let timeoutId;
if(searchInput) {
    searchInput.addEventListener('input', (e) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
            if(e.target.value.trim() === '') loadPopularMedia(currentType);
            else searchMedia(e.target.value);
        }, 500);
    });
}
document.addEventListener('DOMContentLoaded', () => loadPopularMedia('all'));

// Modal
window.openModalWithData = function(title, type, poster, year, mediaId) {
    const modal = document.getElementById('addMediaModal');
    if(!modal) return;
    const typeMap = { 'Filme': 'movie', 'Série': 'series', 'Livro': 'book', 'Anime': 'anime' };
    const safeType = typeMap[type] || 'movie';
    if(document.getElementById('mediaTitle')) document.getElementById('mediaTitle').value = title;
    if(document.getElementById('mediaType')) document.getElementById('mediaType').value = safeType;
    if(document.getElementById('mediaPoster')) document.getElementById('mediaPoster').value = poster;
    if(document.getElementById('mediaId')) document.getElementById('mediaId').value = mediaId;

    const safeYear = (year && year !== '????') ? year : new Date().getFullYear();
    if(document.getElementById('mediaYear')) document.getElementById('mediaYear').value = safeYear;

    modal.classList.add('show');
};

// --- LÓGICA DO MODAL E SALVAMENTO ---

document.addEventListener('DOMContentLoaded', () => {
    // Elementos do Modal
    const modal = document.getElementById('addMediaModal');
    const form = document.getElementById('addMediaForm'); // Pegamos o formulário inteiro
    
    // Botões de abrir/fechar
    const addBtn = document.getElementById('addMediaBtn'); 
    const closeBtn = document.getElementById('modalClose');
    const cancelBtn = document.getElementById('cancelBtn');

    // Função para abrir
    if (addBtn && modal) {
        addBtn.addEventListener('click', () => modal.classList.add('show'));
    }

    // Função para fechar
    function closeModal() {
        if(modal) modal.classList.remove('show');
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
    }

    // --- AQUI ESTÁ A CORREÇÃO: OUVIR O FORMULÁRIO ---
    if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();

                const storedUserId = localStorage.getItem('userId'); // PEGA O ID SALVO

                if (!storedUserId) {
                    showMessage("Erro de Autenticação", "Você precisa fazer login novamente.");
                    window.location.href = "login.html";
                    return;
                }

                const posterUrl = document.getElementById('mediaPoster').value;

                const mediaData = {
                    userId: storedUserId,
                    mediaId: document.getElementById('mediaId').value,
                    title: document.getElementById('mediaTitle').value,
                    mediaType: document.getElementById('mediaType').value, 
                    release_year: document.getElementById('mediaYear').value,
                    poster_url: posterUrl,
                    status: document.getElementById('mediaStatus').value
                };

                try {
                    const response = await fetch('http://localhost:3000/api/library', { // <-- URL CORRIGIDA AQUI
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify(mediaData),
                    });

                    const result = await response.json();

                    if (response.ok) {
                        showMessage("Sucesso", "Item salvo com sucesso!");
                        closeModal();
                        form.reset();
                    } else {
                        showMessage("Erro ao Salvar", result.message || "Ocorreu um erro desconhecido.");
                    }
                } catch (error) {
                    console.error("Erro de conexão:", error);
                    showMessage("Erro de Conexão", "Não foi possível conectar ao servidor. Tente novamente mais tarde.");
                }
            });
        }
    else {
        console.error("ERRO: Formulário 'addMediaForm' não encontrado no HTML!");
    }
});

// Mantemos a função global para abrir o modal via cards
window.openModalWithData = function(title, type, poster, year, mediaId) {
    const modal = document.getElementById('addMediaModal');
    if(!modal) return;
    
    const typeMap = { 'Filme': 'movie', 'Série': 'series', 'Livro': 'book', 'Anime': 'anime' };
    const safeType = typeMap[type] || 'movie';

    if(document.getElementById('mediaTitle')) document.getElementById('mediaTitle').value = title;
    if(document.getElementById('mediaType')) document.getElementById('mediaType').value = safeType;
    if(document.getElementById('mediaPoster')) document.getElementById('mediaPoster').value = poster;
    if(document.getElementById('mediaId')) document.getElementById('mediaId').value = mediaId;
    
    // Ano
    const safeYear = (year && year !== '????') ? year : new Date().getFullYear();
    if(document.getElementById('mediaYear')) document.getElementById('mediaYear').value = safeYear;

    modal.classList.add('show');
};