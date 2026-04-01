let currentUser = null;
let currentFavorites = []; // Stores list of {place_id}

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Authenticate user
    currentUser = await window.auth.requireAuth();
    if (!currentUser) return; // Wait for redirect
    
    // 2. Setup Profile Info
    const profileEmail = document.getElementById('profile-email');
    if (profileEmail) {
        let name = currentUser.user_metadata?.full_name;
        if (!name) {
            name = currentUser.email.split('@')[0];
        }
        profileEmail.textContent = name;
    }
    
    const welcomeMessage = document.getElementById('welcome-message');
    if (welcomeMessage) {
        let name = currentUser.user_metadata?.full_name;
        if (!name) {
            name = currentUser.email.split('@')[0];
        }
        welcomeMessage.textContent = `Welcome, ${name}!`;
    }

    // 3. Setup Logout
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            await window.auth.logout();
        });
    }

    // 4. Initial Fetch of user favorites to sync UI state
    const favs = await window.favoritesAPI.getFavorites(currentUser);
    currentFavorites = favs.map(f => String(f.place_id));

    // 6. Setup Search & Initial render
    setupSearch();
    
    // Render initial "Top Destinations" if we are on the Home Page and results grid exists
    const resultsContainer = document.getElementById('results-grid');
    if (resultsContainer) {
        // Clear loader
        resultsContainer.innerHTML = '';
        
        const isExplore = window.location.pathname.includes('explore.html');
        let initialData = window.destinationsData || [];
        
        if (!isExplore) {
            // Home page: Just show top destinations
            initialData = initialData.filter(d => d.isTop);
            
            const titleRow = document.createElement('div');
            titleRow.style.gridColumn = "1 / -1";
            titleRow.innerHTML = `<h3 style="margin-bottom:10px;"><i class="fa-solid fa-fire"></i> Trending Popular Destinations</h3>`;
            resultsContainer.appendChild(titleRow);
        }
        
        // Render static data
        initialData.forEach(place => renderCard(place, resultsContainer, true));
    }
});

function setupSearch() {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    
    if (!searchInput) return;

    // Use strictly Click/Enter for live API to prevent rate limits
    if (searchBtn) {
        searchBtn.addEventListener('click', () => performLiveSearch(searchInput.value));
    }
    
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            performLiveSearch(e.target.value);
        }
    });
}

async function performLiveSearch(query) {
    const resultsContainer = document.getElementById('results-grid');
    if (!resultsContainer) return;
    
    const q = query.trim();
    if (!q) return;

    resultsContainer.innerHTML = '<div class="loader" style="grid-column: 1 / -1; margin: 4rem auto;"></div>';
    
    try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}`);
        const data = await res.json();
        
        resultsContainer.innerHTML = '';
        
        if (data.length === 0) {
            resultsContainer.innerHTML = `
                <div class="empty-state" style="grid-column: 1 / -1;">
                    <i class="fa-solid fa-earth-africa"></i>
                    <h3>No locations found</h3>
                    <p style="margin-top:10px;">We couldn't locate "${q}" on the globe. Try a different city or country.</p>
                </div>
            `;
            return;
        }

        // Add title row for API results
        const titleRow = document.createElement('div');
        titleRow.style.gridColumn = "1 / -1";
        titleRow.innerHTML = `<h3 style="margin-bottom:10px;"><i class="fa-solid fa-satellite-dish"></i> Live Global Results for "${q}"</h3>`;
        resultsContainer.appendChild(titleRow);

        data.forEach(place => renderCard(place, resultsContainer, false));

    } catch (err) {
        console.error("API Search failed:", err);
        resultsContainer.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1; color: var(--danger);">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <h3>Search Failed</h3>
                <p style="margin-top:10px;">Failed to fetch live API data. Please try again later.</p>
            </div>
        `;
    }
}

function renderCard(place, container, isStatic = false) {
    const card = document.createElement('div');
    card.className = 'glass-card fade-in';

    const placeId = String(place.place_id);
    const isFav = currentFavorites.includes(placeId);
    
    let title = "";
    let locationStr = "";
    let categoryOrType = "";
    let imageSrc = "";
    let lat = "";
    let lon = "";
    let mapLink = "";

    if (isStatic) {
        title = place.name;
        locationStr = place.location;
        categoryOrType = place.category;
        imageSrc = place.image;
        lat = "0.0000"; // Mock or generic for static
        lon = "0.0000"; // Mock or generic for static
        mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(title + " " + locationStr)}`;
    } else {
        const displayNameArray = place.display_name.split(', ');
        title = displayNameArray[0];
        locationStr = displayNameArray.slice(1).join(', ');
        categoryOrType = place.type ? (place.type.charAt(0).toUpperCase() + place.type.slice(1)) : 'Location';
        imageSrc = window.utils.DEFAULT_IMAGE; // No images from nominatim usually
        lat = parseFloat(place.lat).toFixed(4);
        lon = parseFloat(place.lon).toFixed(4);
        mapLink = `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lon}`;
    }

    card.innerHTML = `
        <div class="card-img-container" style="height: 180px;">
            <img src="${imageSrc}" alt="${title}" class="card-img" style="object-position: center; filter: brightness(0.8);">
            <span style="position:absolute; top:12px; left:12px; background:rgba(0,0,0,0.6); backdrop-filter:blur(4px); color:white; padding:4px 12px; border-radius:12px; font-size:0.8rem; border:1px solid rgba(255,255,255,0.2);">
                <i class="fa-solid fa-tag"></i> ${categoryOrType}
            </span>
            <button class="favorite-btn ${isFav ? 'active' : ''}" data-id="${placeId}" title="Toggle Favorite">
                ${isFav ? '<i class="fa-solid fa-heart"></i>' : '<i class="fa-regular fa-heart"></i>'}
            </button>
        </div>
        <div class="card-content" style="padding: 1.5rem;">
            <h3 class="card-title" style="margin-bottom: 0.5rem; font-size:1.3rem;">${title}</h3>
            <p class="card-location" style="font-size:0.9rem; margin-bottom: 0.8rem; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">
                <i class="fa-solid fa-map-pin"></i> ${locationStr}
            </p>
            
            ${!isStatic ? `
            <div style="background: rgba(255,255,255,0.05); padding: 8px 12px; border-radius: 8px; margin-bottom: 1rem; border: 1px solid var(--glass-border);">
                <div style="font-size: 0.8rem; color: var(--text-secondary); display:flex; justify-content:space-between; margin-bottom: 4px;">
                    <span><i class="fa-solid fa-location-crosshairs"></i> Latitude</span>
                    <span style="color: var(--text-primary); font-family: monospace;">${lat}</span>
                </div>
                <div style="font-size: 0.8rem; color: var(--text-secondary); display:flex; justify-content:space-between;">
                    <span><i class="fa-solid fa-location-crosshairs"></i> Longitude</span>
                    <span style="color: var(--text-primary); font-family: monospace;">${lon}</span>
                </div>
            </div>
            ` : ''}

            <div class="card-footer" style="padding-top: ${isStatic ? '1rem' : '0'}; border-top: ${isStatic ? '1px solid var(--glass-border)' : 'none'}; justify-content: flex-end;">
                <a href="${mapLink}" target="_blank" class="btn-primary" style="width:100%; text-align:center; text-decoration:none; padding: 10px; font-weight: 600;">
                    <i class="fa-solid fa-map"></i> View on Map
                </a>
            </div>
        </div>
    `;

    // Handle heart click
    const favBtn = card.querySelector('.favorite-btn');
    favBtn.addEventListener('click', async (e) => {
        e.preventDefault(); 
        
        const placeData = {
            place_id: placeId,
            name: title,
            location: locationStr,
            image: imageSrc,
            rating: isStatic ? place.rating : 5.0, // Mock rating if api
            lat: isStatic ? 0 : place.lat,
            lon: isStatic ? 0 : place.lon,
            category: categoryOrType
        };
        
        // Optimistic UI update
        const wasFav = favBtn.classList.contains('active');
        favBtn.classList.toggle('active');
        favBtn.innerHTML = wasFav ? '<i class="fa-regular fa-heart"></i>' : '<i class="fa-solid fa-heart"></i>';
        
        const result = await window.favoritesAPI.toggleFavorite(currentUser, placeData);
        
        if (result.error) {
            window.utils.showToast(result.error, 'error');
            favBtn.classList.toggle('active');
            favBtn.innerHTML = wasFav ? '<i class="fa-solid fa-heart"></i>' : '<i class="fa-regular fa-heart"></i>';
        } else {
            if (result.isFavorite) {
                currentFavorites.push(placeId);
                window.utils.showToast('Added to favorites!', 'success');
            } else {
                currentFavorites = currentFavorites.filter(id => id !== placeId);
                window.utils.showToast('Removed from favorites!', 'success');
            }
        }
    });

    container.appendChild(card);
}
