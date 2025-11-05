/**
 * MusicCore Frontend Application
 * Professional music search and playback interface.
 */

// DOM Elements.
const songInput = document.getElementById('songInput');
const artistInput = document.getElementById('artistInput');
const searchBtn = document.getElementById('searchBtn');
const loadingIndicator = document.getElementById('loadingIndicator');
const searchResults = document.getElementById('searchResults');
const resultsList = document.getElementById('resultsList');
const resultsCount = document.getElementById('resultsCount');
const emptyState = document.getElementById('emptyState');

// Player Elements.
const playerBar = document.getElementById('playerBar');
const playerAlbumArt = document.getElementById('playerAlbumArt');
const playerTrackName = document.getElementById('playerTrackName');
const playerTrackArtist = document.getElementById('playerTrackArtist');
const playPauseBtn = document.getElementById('playPauseBtn');
const progressBar = document.getElementById('progressBar');
const currentTime = document.getElementById('currentTime');
const duration = document.getElementById('duration');
const volumeBar = document.getElementById('volumeBar');
const closePlayer = document.getElementById('closePlayer');
const audioPlayer = document.getElementById('audioPlayer');

// Application state.
let currentTrack = null;
let isPlaying = false;

/**
 * Initializes the application.
 */
function init() {
    // Event listeners.
    searchBtn.addEventListener('click', handleSearch);
    songInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    artistInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    
    closePlayer.addEventListener('click', closePlayerBar);
    playPauseBtn.addEventListener('click', togglePlayPause);
    progressBar.addEventListener('input', handleProgressChange);
    volumeBar.addEventListener('input', handleVolumeChange);
    
    // Audio player events.
    audioPlayer.addEventListener('timeupdate', updateProgress);
    audioPlayer.addEventListener('loadedmetadata', updateDuration);
    audioPlayer.addEventListener('ended', handleTrackEnd);
    audioPlayer.addEventListener('error', handleAudioError);
    audioPlayer.addEventListener('play', () => {
        isPlaying = true;
        updatePlayPauseIcon();
    });
    audioPlayer.addEventListener('pause', () => {
        isPlaying = false;
        updatePlayPauseIcon();
    });
    
    // Set initial volume.
    audioPlayer.volume = volumeBar.value / 100;
    
    // Show empty state initially.
    showEmptyState();
}

/**
 * Handles search button click.
 */
async function handleSearch() {
    const song = songInput.value.trim();
    const artist = artistInput.value.trim();
    
    if (!song) {
        showNotification('请输入歌曲名称', 'warning');
        songInput.focus();
        return;
    }
    
    // Build search query.
    let query = song;
    if (artist) {
        query += ` artist:${artist}`;
    }
    
    // Show loading state.
    showLoading();
    hideResults();
    hideEmptyState();
    
    try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&type=track&limit=20`);
        
        if (!response.ok) {
            throw new Error('搜索失败，请稍后重试');
        }
        
        const data = await response.json();
        
        if (data.success && data.results.tracks && data.results.tracks.items.length > 0) {
            displayResults(data.results.tracks.items);
        } else {
            showNotification('未找到相关歌曲，请尝试其他关键词', 'info');
            hideLoading();
            showEmptyState();
        }
    } catch (error) {
        console.error('Search error:', error);
        showNotification('搜索出错：' + error.message, 'error');
        hideLoading();
        showEmptyState();
    }
}

/**
 * Displays search results.
 */
function displayResults(tracks) {
    hideLoading();
    hideEmptyState();
    
    resultsList.innerHTML = '';
    
    // Update results count.
    resultsCount.textContent = `找到 ${tracks.length} 首歌曲`;
    
    tracks.forEach((track, index) => {
        const resultCard = createResultCard(track);
        
        // Add stagger animation delay.
        resultCard.style.animationDelay = `${index * 30}ms`;
        
        resultsList.appendChild(resultCard);
    });
    
    searchResults.classList.remove('hidden');
}

/**
 * Creates a result card element.
 * Uses DOM API instead of innerHTML to prevent XSS vulnerabilities.
 */
function createResultCard(track) {
    // Card container.
    const card = document.createElement('div');
    card.className = 'result-card';
    card.onclick = () => playTrack(track);
    
    // Album art wrapper.
    const artWrapper = document.createElement('div');
    artWrapper.className = 'result-card-art-wrapper';
    
    // Album art image.
    const img = document.createElement('img');
    img.className = 'result-card-art';
    img.src = track.album.images[0]?.url || 'https://via.placeholder.com/300';
    img.alt = track.name;
    img.loading = 'lazy';
    
    // Play button overlay.
    const playButton = document.createElement('div');
    playButton.className = 'result-card-play';
    
    const playIcon = document.createElement('div');
    playIcon.className = 'icon-play';
    playButton.appendChild(playIcon);
    
    artWrapper.appendChild(img);
    
    // Only add play button if preview is available.
    if (track.preview_url) {
        artWrapper.appendChild(playButton);
    }
    
    // Card info.
    const info = document.createElement('div');
    info.className = 'result-card-info';
    
    // Track name.
    const name = document.createElement('div');
    name.className = 'result-card-name';
    name.textContent = track.name;
    name.title = track.name;
    
    // Artist names.
    const artist = document.createElement('div');
    artist.className = 'result-card-artist';
    artist.textContent = track.artists.map(a => a.name).join(', ');
    artist.title = track.artists.map(a => a.name).join(', ');
    
    info.appendChild(name);
    info.appendChild(artist);
    
    // Assemble card.
    card.appendChild(artWrapper);
    card.appendChild(info);
    
    return card;
}

/**
 * Plays the selected track.
 * Uses textContent to safely set user-controlled data.
 */
function playTrack(track) {
    if (!track.preview_url) {
        showNotification('该歌曲暂无预览音频\n\nSpotify API 限制：部分歌曲不提供预览', 'warning');
        return;
    }
    
    currentTrack = track;
    
    // Update player UI using safe DOM properties.
    playerAlbumArt.src = track.album.images[0]?.url || 'https://via.placeholder.com/56';
    playerAlbumArt.alt = track.name;
    playerTrackName.textContent = track.name;
    playerTrackName.title = track.name;
    playerTrackArtist.textContent = track.artists.map(a => a.name).join(', ');
    playerTrackArtist.title = track.artists.map(a => a.name).join(', ');
    
    // Load and play audio.
    audioPlayer.src = track.preview_url;
    audioPlayer.load();
    audioPlayer.play();
    
    // Show player bar.
    playerBar.classList.remove('hidden');
}

/**
 * Toggles play/pause state.
 */
function togglePlayPause() {
    if (!currentTrack) return;
    
    if (isPlaying) {
        audioPlayer.pause();
    } else {
        audioPlayer.play();
    }
}

/**
 * Updates play/pause button icon.
 */
function updatePlayPauseIcon() {
    const iconContainer = playPauseBtn.querySelector('div');
    
    if (iconContainer) {
        iconContainer.className = isPlaying ? 'icon-pause' : 'icon-play';
    }
}

/**
 * Handles progress bar change.
 */
function handleProgressChange() {
    if (audioPlayer.duration) {
        const time = (progressBar.value / 100) * audioPlayer.duration;
        audioPlayer.currentTime = time;
    }
}

/**
 * Handles volume bar change.
 */
function handleVolumeChange() {
    audioPlayer.volume = volumeBar.value / 100;
}

/**
 * Updates progress bar and current time display.
 */
function updateProgress() {
    if (audioPlayer.duration) {
        const progress = (audioPlayer.currentTime / audioPlayer.duration) * 100;
        progressBar.value = progress;
        progressBar.style.setProperty('--progress', `${progress}%`);
        currentTime.textContent = formatTime(audioPlayer.currentTime);
    }
}

/**
 * Updates duration display.
 */
function updateDuration() {
    if (audioPlayer.duration) {
        duration.textContent = formatTime(audioPlayer.duration);
    }
}

/**
 * Handles track end.
 */
function handleTrackEnd() {
    isPlaying = false;
    updatePlayPauseIcon();
    progressBar.value = 0;
    progressBar.style.setProperty('--progress', '0%');
    currentTime.textContent = '0:00';
}

/**
 * Handles audio loading errors.
 */
function handleAudioError() {
    console.error('Audio playback error');
    showNotification('音频加载失败，请尝试其他歌曲', 'error');
    isPlaying = false;
    updatePlayPauseIcon();
}

/**
 * Closes the player bar.
 */
function closePlayerBar() {
    audioPlayer.pause();
    audioPlayer.src = '';
    playerBar.classList.add('hidden');
    isPlaying = false;
    currentTrack = null;
    progressBar.value = 0;
    progressBar.style.setProperty('--progress', '0%');
}

/**
 * Shows loading indicator.
 */
function showLoading() {
    loadingIndicator.classList.remove('hidden');
}

/**
 * Hides loading indicator.
 */
function hideLoading() {
    loadingIndicator.classList.add('hidden');
}

/**
 * Shows search results.
 */
function showResults() {
    searchResults.classList.remove('hidden');
}

/**
 * Hides search results.
 */
function hideResults() {
    searchResults.classList.add('hidden');
}

/**
 * Shows empty state.
 */
function showEmptyState() {
    emptyState.classList.remove('hidden');
}

/**
 * Hides empty state.
 */
function hideEmptyState() {
    emptyState.classList.add('hidden');
}

/**
 * Shows notification message.
 */
function showNotification(message, type = 'info') {
    // Simple alert for now - can be enhanced with custom toast later.
    alert(message);
}

/**
 * Formats time in seconds to MM:SS format.
 */
function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Initialize on page load.
document.addEventListener('DOMContentLoaded', init);
