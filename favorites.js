document.addEventListener('DOMContentLoaded', async () => {
    // 1. Authenticate user
    const currentUser = await window.auth.requireAuth();
    if (!currentUser) return;
    
    // 2. Setup Profile Info
    const profileEmail = document.getElementById('profile-email');
    if (profileEmail) {
        profileEmail.textContent = currentUser.email;
    }

    // 3. Render Favorites
    await loadFavorites(currentUser);
});

async function loadFavorites(user) {
    const grid = document.getElementById('favorites-grid');
    grid.innerHTML = '<div class="loader"></div>';

    const favs = await window.favoritesAPI.getFavorites(user);
    grid.innerHTML = '';

    if (favs.length === 0) {
        grid.innerHTML = '<div class="empty-state" style="grid-column: 1 / -1;"><i class="fa-solid fa-heart-crack"></i><h3>No Favorites Yet</h3><p style="margin-top:10px;">Start exploring and add some places to your favorites!</p></div>';
        return;
    }

    favs.forEach(place => renderFavoriteCard(place, grid, user));
}

function renderFavoriteCard(place, container, user) {
    const card = document.createElement('div');
    card.className = 'glass-card fade-in';

    const placeId = String(place.place_id);
    const title = place.name;
    const locationStr = place.location;
    const imageSrc = place.image || window.utils.DEFAULT_IMAGE;
    
    // We didn't save lat/lon/category in Supabase previously, so we mock or extract what we can
    const categoryOrType = "Saved Location";
    const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(title + " " + locationStr)}`;

    card.innerHTML = `
        <div class="card-img-container" style="height: 180px;">
            <img src="${imageSrc}" alt="${title}" class="card-img" style="object-position: center; filter: brightness(0.8);">
            <span style="position:absolute; top:12px; left:12px; background:rgba(0,0,0,0.6); backdrop-filter:blur(4px); color:white; padding:4px 12px; border-radius:12px; font-size:0.8rem; border:1px solid rgba(255,255,255,0.2);">
                <i class="fa-solid fa-bookmark"></i> ${categoryOrType}
            </span>
            <button class="favorite-btn active" data-id="${placeId}" title="Remove Favorite">
                <i class="fa-solid fa-heart"></i>
            </button>
        </div>
        <div class="card-content" style="padding: 1.5rem;">
            <h3 class="card-title" style="margin-bottom: 0.5rem; font-size:1.3rem;">${title}</h3>
            <p class="card-location" style="font-size:0.9rem; margin-bottom: 0.8rem; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">
                <i class="fa-solid fa-map-pin"></i> ${locationStr}
            </p>

            <div class="card-footer" style="padding-top: 1rem; border-top: 1px solid var(--glass-border); justify-content: flex-end;">
                <a href="${mapLink}" target="_blank" class="btn-primary" style="width:100%; text-align:center; text-decoration:none; padding: 10px; font-weight: 600;">
                    <i class="fa-solid fa-map"></i> View on Map
                </a>
            </div>
        </div>
    `;

    // Handle heart click (Remove)
    const favBtn = card.querySelector('.favorite-btn');
    favBtn.addEventListener('click', async (e) => {
        e.preventDefault(); 
        
        const result = await window.favoritesAPI.toggleFavorite(user, {
            place_id: placeId,
            name: title,
            location: locationStr,
            image: imageSrc,
            rating: 5.0
        });
        
        if (result.error) {
            window.utils.showToast(result.error, 'error');
        } else {
            // Remove the card visually
            card.remove();
            window.utils.showToast('Removed from favorites!', 'success');
            
            // Check if grid is empty
            if (container.children.length === 0) {
                container.innerHTML = '<div class="empty-state" style="grid-column: 1 / -1;"><i class="fa-solid fa-heart-crack"></i><h3>No Favorites Yet</h3><p style="margin-top:10px;">Start exploring and add some places to your favorites!</p></div>';
            }
        }
    });

    container.appendChild(card);
}
