const API_KEY = 'a762ed67'; 
const movieGrid = document.getElementById('movie-grid');
const searchInput = document.getElementById('search-input');
const modal = document.getElementById('movie-modal');
const modalBody = document.getElementById('modal-body');
const closeBtn = document.querySelector('.close-btn');
const watchlistBtn = document.getElementById('watchlist-btn');

// 1. Пошук фільмів (Async/Await + Fetch)
async function fetchMovies(query) {
    if (!query) return;
    renderSkeletons();
    
    try {
        const response = await fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&s=${query}`);
        const data = await response.json();
        
        if (data.Response === "True") {
            renderMovies(data.Search);
        } else {
            movieGrid.innerHTML = `<p>Фільм не знайдено: ${data.Error}</p>`;
        }
    } catch (error) {
        movieGrid.innerHTML = `<p>Помилка з'єднання з сервером</p>`;
    }
}

// 2. Детальна інформація
async function showDetails(id) {
    modal.classList.remove('hidden');
    modalBody.innerHTML = 'Завантаження...';
    
    try {
        const response = await fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&i=${id}`);
        const movie = await response.json();
        
        modalBody.innerHTML = `
            <div style="display: flex; gap: 20px;">
                <img src="${movie.Poster}" style="width: 200px; border-radius: 10px;">
                <div>
                    <h2>${movie.Title} (${movie.Year})</h2>
                    <p><strong>Рейтинг:</strong> ⭐ ${movie.imdbRating}</p>
                    <p><strong>Актори:</strong> ${movie.Actors}</p>
                    <p><strong>Опис:</strong> ${movie.Plot}</p>
                    <button onclick="addToWatchlist('${movie.imdbID}', '${movie.Title.replace(/'/g, "")}')">Додати у Watchlist</button>
                </div>
            </div>
        `;
    } catch (e) { modalBody.innerHTML = 'Помилка завантаження деталей.'; }
}

// 3. Debounce (затримка 500мс)
function debounce(func, delay = 500) {
    let timeout;
    return (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), delay);
    };
}

searchInput.addEventListener('input', debounce((e) => {
    fetchMovies(e.target.value);
}, 500));

// 4. Рендеринг
function renderMovies(movies) {
    movieGrid.innerHTML = movies.map(m => `
        <div class="card" onclick="showDetails('${m.imdbID}')">
            <img src="${m.Poster !== 'N/A' ? m.Poster : 'https://via.placeholder.com/300x450'}" alt="${m.Title}">
            <div class="card-info">
                <h4>${m.Title}</h4>
                <p>${m.Year}</p>
            </div>
        </div>
    `).join('');
}

function renderSkeletons() {
    movieGrid.innerHTML = Array(8).fill('<div class="skeleton"></div>').join('');
}

// 5. Watchlist (LocalStorage)
function addToWatchlist(id, title) {
    let list = JSON.parse(localStorage.getItem('watchlist')) || [];
    if (!list.find(m => m.id === id)) {
        list.push({ id, title });
        localStorage.setItem('watchlist', JSON.stringify(list));
        alert('Додано!');
    } else {
        alert('Вже у списку');
    }
}

watchlistBtn.onclick = () => {
    const list = JSON.parse(localStorage.getItem('watchlist')) || [];
    if (list.length === 0) return alert('Список порожній');
    alert('Ваш Watchlist: ' + list.map(m => m.title).join(', '));
};

// Закриття модалки
closeBtn.onclick = () => modal.classList.add('hidden');
window.onclick = (e) => { if(e.target === modal) modal.classList.add('hidden'); };