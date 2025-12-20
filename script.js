let currentPage = 1;
let currentSearch = "";
// 1. SELECTORS
const searchInput = document.getElementById('search-input');
const searchButton = document.getElementById('search-button');
const movieGrid = document.getElementById('movie-grid');
const errorMessage = document.getElementById('error-message');
const modal = document.getElementById('movie-modal');
const modalContent = document.getElementById('modal-content');
const closeModal = document.getElementById('close-modal');
const loadingSpinner = document.getElementById('loading-spinner');
const clearButton = document.getElementById('clear-button');

const API_KEY = '381ea060'; // Your OMDb key

// 2. FUNCTIONS
async function fetchMovies(query, page = 1) {
    currentSearch = query;
    currentPage = page;
    
    // If it's a new search, clear the grid. If it's "Load More", don't clear!
    if (page === 1) movieGrid.innerHTML = ''; 

    try {
        const response = await fetch(`https://www.omdbapi.com/?s=${query}&page=${page}&apikey=${API_KEY}`);
        const data = await response.json();

        if (data.Response === "True") {
            // Use += to ADD movies to the list instead of replacing them
            displayMovies(data.Search, page > 1);
            
            // Show a "Load More" button if there are more results
            renderLoadMoreButton(data.totalResults);
        }
    } catch (error) {
        console.error("Error:", error);
    }
}

async function getMovieDetails(id) {
    // Show modal immediately with a loading state
    modalContent.innerHTML = `<div class="p-20 w-full text-center text-indigo-400 animate-pulse">Loading movie details...</div>`;
    modal.classList.remove('hidden');

    try {
        const response = await fetch(`https://www.omdbapi.com/?i=${id}&apikey=${API_KEY}`);
        const movie = await response.json();
        renderModal(movie); // This replaces the loading text with actual data
    } catch (error) {
        modalContent.innerHTML = `<p class="p-20 text-red-500">Failed to load details.</p>`;
    }
}

function renderModal(movie) {
    // We check if data exists before injecting
    if (!movie) return;

    modalContent.innerHTML = `
        <div class="w-full md:w-2/5">
            <img src="${movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/400x600'}" 
                 class="w-full h-full object-cover min-h-[300px]" alt="${movie.Title}">
        </div>

        <div class="w-full md:w-3/5 p-6 md:p-10 space-y-4 text-white">
            <h2 class="text-3xl md:text-4xl font-bold text-indigo-400 leading-tight">${movie.Title}</h2>
            
            <div class="flex flex-wrap gap-3 text-sm text-slate-400 font-medium">
                <span class="bg-slate-700 px-2 py-1 rounded">${movie.Year}</span>
                <span class="bg-slate-700 px-2 py-1 rounded">${movie.Rated}</span>
                <span class="bg-slate-700 px-2 py-1 rounded">${movie.Runtime}</span>
            </div>

            <p class="text-slate-300 text-lg leading-relaxed italic border-l-4 border-indigo-500 pl-4">
                "${movie.Plot}"
            </p>

            <div class="space-y-3 pt-4 border-t border-slate-700">
                <p><span class="text-indigo-400 font-semibold">Starring:</span> ${movie.Actors}</p>
                <p><span class="text-indigo-400 font-semibold">Director:</span> ${movie.Director}</p>
                <p><span class="text-indigo-400 font-semibold">Genre:</span> ${movie.Genre}</p>
                <div class="flex items-center gap-2 mt-4">
                    <span class="text-yellow-500 text-2xl">★</span>
                    <span class="text-2xl font-bold">${movie.imdbRating}</span>
                    <span class="text-slate-500 text-sm">/ 10 (IMDb)</span>
                </div>
            </div>
        </div>
    `;

    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden'; // Freeze background
}

function displayMovies(movies, isAppending) {
    const html = movies.map(movie => `
        <div onclick="getMovieDetails('${movie.imdbID}')" class="bg-slate-800 rounded-lg overflow-hidden cursor-pointer hover:scale-105 transition">
            <img src="${movie.Poster}" class="w-full h-80 object-cover">
            <div class="p-4">
                <h3 class="font-bold truncate text-white">${movie.Title}</h3>
                <p class="text-slate-400 text-sm">${movie.Year}</p>
            </div>
        </div>
    `).join('');

    if (isAppending) {
        movieGrid.innerHTML += html; // Add to existing
    } else {
        movieGrid.innerHTML = html; // Start fresh
    }
}

// 3. EVENT LISTENERS
searchButton.addEventListener('click', () => { if(searchInput.value) fetchMovies(searchInput.value); });
searchInput.addEventListener('keypress', (e) => { if(e.key === 'Enter' && searchInput.value) fetchMovies(searchInput.value); });
closeModal.addEventListener('click', () => modal.classList.add('hidden'));
window.addEventListener('click', (e) => { if(e.target === modal) modal.classList.add('hidden'); });

// Show/Hide Clear button based on input text
searchInput.addEventListener('input', () => {
    if (searchInput.value.length > 0) {
        clearButton.classList.remove('hidden');
    } else {
        clearButton.classList.add('hidden');
    }
});

// Clear Logic
clearButton.addEventListener('click', () => {
    searchInput.value = ''; // Clear text
    clearButton.classList.add('hidden'); // Hide the X
    movieGrid.innerHTML = `
        <div class="text-slate-500 text-center col-span-full py-20">
            <p class="text-xl">Search for a movie to see results...</p>
        </div>
    `; // Reset the grid
    errorMessage.classList.add('hidden'); // Hide any errors
    searchInput.focus(); // Put the cursor back in the box

});


