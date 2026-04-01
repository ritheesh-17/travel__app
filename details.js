document.addEventListener('DOMContentLoaded', async () => {
    // 1. Authenticate user
    const currentUser = await window.auth.requireAuth();
    if (!currentUser) return;
    
    // 2. Read URL Parameters
    const urlParams = new URLSearchParams(window.location.search);
    const placeId = urlParams.get('id');
    const name = urlParams.get('name') || 'Beautiful Destination';
    const loc = urlParams.get('loc') || 'World';
    const rate = urlParams.get('rate') || '4.5';
    
    if (!placeId) {
        document.getElementById('details-container').innerHTML = '<h2>Error: No Location ID provided.</h2>';
        return;
    }

    // 3. Render Static details (simulate fetch)
    const titleEl = document.getElementById('detail-title');
    const locEl = document.getElementById('detail-location');
    const rateEl = document.getElementById('detail-rating');
    const descEl = document.getElementById('detail-description');
    const banner = document.getElementById('detail-banner');
    
    titleEl.textContent = name;
    locEl.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${loc}`;
    rateEl.innerHTML = `<i class="fa-solid fa-star"></i> ${rate}`;
    descEl.textContent = `Discover the wonders of ${name}, located in ${loc}. This destination offers an incredible experience with breathtaking views, rich culture, and amazing local cuisine. Plan your perfect trip and ensure your safety using our smart travel dashboard. Whether you are traveling solo, with family, or friends, ${name} ensures memories that last a lifetime.`;
    banner.src = window.utils.DEFAULT_IMAGE;

    // 4. Setup Favorite Button
    const favBtn = document.getElementById('detail-fav-btn');
    
    // Check initial state
    const favs = await window.favoritesAPI.getFavorites(currentUser);
    let isFav = favs.some(f => String(f.place_id) === String(placeId));
    
    if (isFav) {
        favBtn.classList.add('active');
        favBtn.innerHTML = '<i class="fa-solid fa-heart"></i> Remove Favorite';
    }

    favBtn.addEventListener('click', async () => {
        const placeData = {
            place_id: placeId,
            name: name,
            location: loc,
            image: window.utils.DEFAULT_IMAGE,
            rating: parseFloat(rate)
        };
        
        // Optimistic toggle
        favBtn.classList.toggle('active');
        isFav = !isFav;
        favBtn.innerHTML = isFav ? '<i class="fa-solid fa-heart"></i> Remove Favorite' : '<i class="fa-regular fa-heart"></i> Add to Favorites';
        
        const result = await window.favoritesAPI.toggleFavorite(currentUser, placeData);
        
        if (result.error) {
            window.utils.showToast(result.error, 'error');
            // Revert
            favBtn.classList.toggle('active');
            isFav = !isFav;
            favBtn.innerHTML = isFav ? '<i class="fa-solid fa-heart"></i> Remove Favorite' : '<i class="fa-regular fa-heart"></i> Add to Favorites';
        } else {
            window.utils.showToast(result.isFavorite ? 'Added to favorites!' : 'Removed from favorites!', 'success');
        }
    });

});
