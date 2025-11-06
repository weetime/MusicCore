/**
 * MusicCore - Frontend Application
 * Spotify-style music search and playback interface
 */

// ============================================
// State Management
// ============================================
let currentTrack = null;
let isPlaying = false;
let audioPlayer = null;

// Accent colors for card labels
const ACCENT_COLORS = ['yellow', 'blue', 'pink', 'purple', 'orange', 'teal'];

// ============================================
// DOM Elements
// ============================================
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const loadingIndicator = document.getElementById('loadingIndicator');
const resultsContainer = document.getElementById('resultsContainer');
const resultsGrid = document.getElementById('resultsGrid');
const resultsCount = document.getElementById('resultsCount');
const emptyState = document.getElementById('emptyState');
const playerBar = document.getElementById('playerBar');
const playPauseBtn = document.getElementById('playPauseBtn');
const progressBar = document.getElementById('progressBar');
const progressFill = document.getElementById('progressFill');
const currentTimeDisplay = document.getElementById('currentTime');
const durationDisplay = document.getElementById('duration');
const volumeBar = document.getElementById('volumeBar');
const volumeFill = document.getElementById('volumeFill');
const playerAlbumArt = document.getElementById('playerAlbumArt');
const playerTrackName = document.getElementById('playerTrackName');
const playerArtistName = document.getElementById('playerArtistName');

// ============================================
// Initialization
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    audioPlayer = document.getElementById('audioPlayer');
    
    // Event Listeners
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    
    playPauseBtn.addEventListener('click', togglePlayPause);
    progressBar.addEventListener('click', handleProgressClick);
    volumeBar.addEventListener('click', handleVolumeClick);
    
    // Audio player events
    audioPlayer.addEventListener('timeupdate', updateProgress);
    audioPlayer.addEventListener('loadedmetadata', updateDuration);
    audioPlayer.addEventListener('ended', handleTrackEnd);
    audioPlayer.addEventListener('error', handleAudioError);
});

// ============================================
// Search Functionality
// ============================================
async function handleSearch() {
    const query = searchInput.value.trim();
    
    if (!query) {
        alert('Please enter a song name or artist');
        return;
    }
    
    showLoading();
    hideEmptyState();
    hideResults();
    
    try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&type=track&limit=30`);
        const data = await response.json();
        
        hideLoading();
        
        if (data.success && data.results.tracks && data.results.tracks.items.length > 0) {
            displayResults(data.results.tracks.items);
        } else {
            showEmptyState();
        }
    } catch (error) {
        hideLoading();
        console.error('Search error:', error);
        alert('Failed to search. Please try again.');
    }
}

function displayResults(tracks) {
    resultsGrid.innerHTML = '';
    resultsCount.textContent = `${tracks.length} results`;
    
    tracks.forEach((track, index) => {
        const card = createTrackCard(track, index);
        resultsGrid.appendChild(card);
    });
    
    showResults();
}

function createTrackCard(track, index) {
    const card = document.createElement('div');
    card.className = 'track-card';
    
    // Get album art URL (sanitized)
    const albumArt = track.album.images[0]?.url || 'https://via.placeholder.com/300?text=No+Image';
    
    // Get artist names
    const artists = track.artists.map(artist => artist.name).join(', ');
    
    // Assign accent color cycling through options
    const accentColor = ACCENT_COLORS[index % ACCENT_COLORS.length];
    
    // Create elements using DOM API (prevents XSS)
    const imageContainer = document.createElement('div');
    imageContainer.className = 'track-card-image-container';
    
    // Spotify badge
    const spotifyBadge = document.createElement('div');
    spotifyBadge.className = 'spotify-badge';
    spotifyBadge.innerHTML = `
        <svg viewBox="0 0 24 24" fill="white">
            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
        </svg>
    `;
    
    // Album image (secure: using property assignment)
    const img = document.createElement('img');
    img.src = albumArt; // Safe: property assignment, not innerHTML.
    img.alt = track.name; // Safe: property assignment.
    img.className = 'track-card-image';
    
    // Play button overlay
    const playButton = document.createElement('div');
    playButton.className = 'play-button-overlay';
    
    imageContainer.appendChild(spotifyBadge);
    imageContainer.appendChild(img);
    imageContainer.appendChild(playButton);
    
    // Track label with accent color
    const label = document.createElement('div');
    label.className = `track-card-label label-${accentColor}`;
    label.textContent = track.name; // Safe: textContent auto-escapes.
    
    // Track info
    const info = document.createElement('div');
    info.className = 'track-card-info';
    
    const artistsDiv = document.createElement('div');
    artistsDiv.className = 'track-card-artists';
    artistsDiv.textContent = artists; // Safe: textContent auto-escapes.
    
    info.appendChild(artistsDiv);
    
    // Assemble card
    card.appendChild(imageContainer);
    card.appendChild(label);
    card.appendChild(info);
    
    // Add click handler to play track
    card.addEventListener('click', () => {
        if (track.preview_url) {
            playTrack(track);
        } else {
            alert('Preview not available for this track. Try opening in Spotify.');
            openInSpotify(track);
        }
    });
    
    return card;
}

// ============================================
// Playback Controls
// ============================================
function playTrack(track) {
    currentTrack = track;
    
    // Update player UI
    playerAlbumArt.src = track.album.images[0]?.url || 'https://via.placeholder.com/56';
    playerTrackName.textContent = track.name;
    playerArtistName.textContent = track.artists.map(a => a.name).join(', ');
    
    // Load and play audio
    audioPlayer.src = track.preview_url;
    audioPlayer.load();
    
    audioPlayer.play()
        .then(() => {
            isPlaying = true;
            updatePlayPauseButton();
            showPlayer();
        })
        .catch(error => {
            console.error('Playback error:', error);
            alert('Failed to play audio. Try opening in Spotify.');
        });
}

function togglePlayPause() {
    if (!audioPlayer.src) return;
    
    if (isPlaying) {
        audioPlayer.pause();
        isPlaying = false;
    } else {
        audioPlayer.play();
        isPlaying = true;
    }
    
    updatePlayPauseButton();
}

function updatePlayPauseButton() {
    if (isPlaying) {
        playPauseBtn.classList.add('playing');
    } else {
        playPauseBtn.classList.remove('playing');
    }
}

function updateProgress() {
    if (!audioPlayer.duration) return;
    
    const progress = (audioPlayer.currentTime / audioPlayer.duration) * 100;
    progressFill.style.width = `${progress}%`;
    
    currentTimeDisplay.textContent = formatTime(audioPlayer.currentTime);
}

function updateDuration() {
    durationDisplay.textContent = formatTime(audioPlayer.duration);
}

function handleProgressClick(e) {
    if (!audioPlayer.duration) return;
    
    const rect = progressBar.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const newTime = percent * audioPlayer.duration;
    
    audioPlayer.currentTime = newTime;
}

function handleVolumeClick(e) {
    const rect = volumeBar.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    
    audioPlayer.volume = Math.max(0, Math.min(1, percent));
    volumeFill.style.width = `${percent * 100}%`;
}

function handleTrackEnd() {
    isPlaying = false;
    updatePlayPauseButton();
    audioPlayer.currentTime = 0;
    updateProgress();
}

function handleAudioError(e) {
    console.error('Audio error:', e);
    alert('Audio playback error. The track may not be available.');
    isPlaying = false;
    updatePlayPauseButton();
}

// ============================================
// Spotify Integration
// ============================================
function openInSpotify(track) {
    if (track.external_urls && track.external_urls.spotify) {
        window.open(track.external_urls.spotify, '_blank', 'noopener,noreferrer');
    }
}

// ============================================
// UI State Management
// ============================================
function showLoading() {
    loadingIndicator.classList.add('active');
}

function hideLoading() {
    loadingIndicator.classList.remove('active');
}

function showResults() {
    resultsContainer.style.display = 'block';
}

function hideResults() {
    resultsContainer.style.display = 'none';
}

function showEmptyState() {
    emptyState.classList.add('active');
}

function hideEmptyState() {
    emptyState.classList.remove('active');
}

function showPlayer() {
    playerBar.classList.add('active');
}

function hidePlayer() {
    playerBar.classList.remove('active');
}

// ============================================
// Utility Functions
// ============================================
function formatTime(seconds) {
    if (isNaN(seconds) || !isFinite(seconds)) {
        return '0:00';
    }
    
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// Keyboard Shortcuts
// ============================================
document.addEventListener('keydown', (e) => {
    // Space bar to play/pause
    if (e.code === 'Space' && currentTrack && document.activeElement.tagName !== 'INPUT') {
        e.preventDefault();
        togglePlayPause();
    }
});

