document.addEventListener('DOMContentLoaded', () => {
    const API_URL = "http://localhost:3000/api/library";
    const mediaGrid = document.getElementById('mediaGrid');
    const searchInput = document.getElementById('librarySearch');
    let allMedia = []; 

    const statusMap = {
        'Planejando': 'planning',
        'Em Andamento': 'watching',
        'Concluído': 'completed',
        'Abandonado': 'paused'
    };

    // --- CARREGAR DADOS ---
    async function loadLibrary() {
        const userId = localStorage.getItem('userId');
        
        if (!userId) {
            console.log("Usuário não logado.");
            return;
        }

        try {
            const res = await fetch(`${API_URL}/${userId}`);
            
            if (res.ok) {
                allMedia = await res.json();
                
                if (allMedia.length === 0) {
                    if (mediaGrid) mediaGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">Sua biblioteca está vazia.</p>';
                } else {
                    renderLibrary(allMedia);
                }
            } else {
                console.error("Erro do servidor:", res.status);
            }
        } catch (error) {
            console.error("Erro de conexão:", error);
        }
    }

    // --- RENDERIZAR ---
    function renderLibrary(items) {
        if (!mediaGrid) return;
        mediaGrid.innerHTML = '';

        if (items.length === 0) {
            mediaGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">Nenhum item encontrado.</p>';
            return;
        }

        items.forEach(item => {
            const card = document.createElement('div');
            // Verifica se está em modo lista
            const isListView = mediaGrid.classList.contains('list-view');
            card.className = `media-card ${isListView ? 'list-view' : ''}`;
            
            const typeMap = { 'movie': 'Filme', 'tv': 'Série', 'book': 'Livro', 'anime': 'Anime' };

            const displayStatus = item.status; // Directly use the portuguese status
            const statusClass = statusMap[item.status] || 'planning';
            const displayType = typeMap[item.media_type] || item.media_type;

            let posterUrl;
            if (item.poster_url) {
                // Se for um caminho relativo (começa com '/'), é do TMDB.
                if (item.poster_url.startsWith('/')) {
                    posterUrl = `https://image.tmdb.org/t/p/w200${item.poster_url}`;
                } else { // Senão, é uma URL completa (Google Books, Jikan, etc).
                    posterUrl = item.poster_url;
                }
            } else { // Se não houver poster_url, usa o placeholder.
                posterUrl = 'https://via.placeholder.com/200x300';
            }

            card.innerHTML = `
                <div class="card-poster" onclick="openDetails(${item.user_media_id})" style="cursor: pointer;">
                    <img src="${posterUrl}" alt="${item.title}">
                    <div class="card-type-badge">${displayType}</div>
                </div>
                <div class="card-content">
                    <h3 class="card-title">${item.title}</h3>
                    <p class="card-year">${item.release_year || '????'}</p>
                    <div class="status-badge status-${statusClass}">${displayStatus}</div>
                    ${item.user_rating ? `<p>⭐ ${item.user_rating}/5</p>` : ''}
                </div>
            `;
            mediaGrid.appendChild(card);
        });
    }

    // --- FILTROS ---
    function applyFilters() {
        const activeBtn = document.querySelector('.filter-btn.active');
        const status = activeBtn ? activeBtn.dataset.status : 'all';
        const term = searchInput ? searchInput.value.toLowerCase() : '';

        const filtered = allMedia.filter(item => {
            const itemStatus = statusMap[item.status];
            const matchStatus = status === 'all' || itemStatus === status;
            const matchSearch = item.title.toLowerCase().includes(term);
            return matchStatus && matchSearch;
        });
        renderLibrary(filtered);
    }

    // Eventos dos Botões de Filtro
    const filterBtns = document.querySelectorAll('.filter-btn');
    if (filterBtns) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                filterBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                applyFilters();
            });
        });
    }

    if(searchInput) {
        searchInput.addEventListener('input', applyFilters);
    }

    // --- VISUALIZAÇÃO (GRID/LISTA) ---
    const viewBtns = document.querySelectorAll('.view-mode-btn');
    if(viewBtns) {
        viewBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                viewBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                if (btn.dataset.view === 'list') {
                    mediaGrid.classList.add('list-view');
                } else {
                    mediaGrid.classList.remove('list-view');
                }
                // Re-renderiza para aplicar estilo nos cards
                applyFilters(); 
            });
        });
    }

    // --- MODAL E AÇÕES ---
    window.openDetails = (id) => {
        const item = allMedia.find(m => m.user_media_id === id);
        const modal = document.getElementById('detailsModal');
        
        if(item && modal) {
            const feStatus = statusMap[item.status] || item.status;

            document.getElementById('modalTitle').textContent = item.title;
            document.getElementById('modalMediaId').value = item.user_media_id;
            document.getElementById('modalStatus').value = feStatus;
            document.getElementById('modalComment').value = item.user_notes || '';
            document.getElementById('ratingValue').value = item.user_rating || 0;
            
            updateStars(item.user_rating || 0);
            modal.classList.add('show');
        }
    };

    function updateStars(val) {
        document.querySelectorAll('.star-rating i').forEach(s => {
            s.classList.toggle('active', s.dataset.value <= val);
            s.style.color = s.dataset.value <= val ? '#ffc107' : '#ddd';
        });
    }

    const stars = document.querySelectorAll('.star-rating i');
    if (stars) {
        stars.forEach(star => {
            star.addEventListener('click', (e) => {
                const val = e.target.dataset.value;
                document.getElementById('ratingValue').value = val;
                updateStars(val);
            });
        });
    }

    // UPDATE (Salvar)
    const ratingForm = document.getElementById('ratingForm');
    if (ratingForm) {
        ratingForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('modalMediaId').value;
            
            const data = {
                status: document.getElementById('modalStatus').value,
                rating: document.getElementById('ratingValue').value,
                comment: document.getElementById('modalComment').value,
            };

            try {
                const res = await fetch(`${API_URL}/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });

                if (res.ok) {
                    alert('Atualizado!');
                    document.getElementById('detailsModal').classList.remove('show');
                    loadLibrary();
                }
            } catch (err) { console.error(err); }
        });
    }

    // DELETE (Remover)
    const deleteBtn = document.getElementById('deleteBtn');
    if (deleteBtn) {
        deleteBtn.addEventListener('click', async () => {
            const id = document.getElementById('modalMediaId').value;
            
            if (confirm("Remover este item?")) {
                try {
                    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
                    if (res.ok) {
                        alert('Removido!');
                        document.getElementById('detailsModal').classList.remove('show');
                        loadLibrary();
                    }
                } catch (err) { console.error(err); }
            }
        });
    }

    // Fechar Modal
    const closeBtn = document.getElementById('closeDetails');
    if(closeBtn) {
        closeBtn.addEventListener('click', () => {
            document.getElementById('detailsModal').classList.remove('show');
        });
    }

    // Inicia tudo
    loadLibrary();
});