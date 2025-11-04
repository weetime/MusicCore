# MusicCore

A full-stack music search and playback service with modern web interface, powered by Spotify Web API.

## Features

- 🌐 **Modern Web Interface**: Beautiful purple gradient UI for searching and playing music
- 🎵 **Music Search**: Search for tracks, artists, and albums
- ▶️ **Audio Playback**: Play 30-second previews with interactive player controls
- 📱 **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- 🔐 **Automatic Token Management**: Client Credentials flow with caching
- 🚀 **RESTful API**: Simple API for integration with other applications
- ⚡ **Fast and Lightweight**: Zero frontend dependencies, pure vanilla JavaScript

## Quick Start

### 1. Prerequisites

- Node.js (v14 or higher)
- Spotify Developer account

### 2. Get Spotify API Credentials

1. Visit [Spotify Dashboard](https://developer.spotify.com/dashboard)
2. Log in with your Spotify account
3. Create a new app
4. Copy your **Client ID** and **Client Secret**

### 3. Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env and add your Spotify credentials
# SPOTIFY_CLIENT_ID=your_client_id_here
# SPOTIFY_CLIENT_SECRET=your_client_secret_here
```

### 4. Run the Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

## Usage

### Web Interface

1. Open your browser and navigate to: `http://localhost:3000/`
2. Enter a song name in the search field
3. Optionally add an artist name to filter results
4. Click "搜索" (Search) or press Enter
5. Browse search results and click any track to play

**Features:**
- Album artwork display
- Interactive music player with progress bar
- Volume control
- Play/pause functionality
- Real-time playback progress

**Note:** Spotify API provides 30-second audio previews. Full track playback requires user authentication.

## API Usage

### Health Check

```bash
GET http://localhost:3000/api/health
```

### Search for Music

```bash
GET http://localhost:3000/api/search?q=keyword&type=track,artist,album&limit=10
```

**Parameters:**
- `q` (required): Search query string
- `type` (optional): Comma-separated list of types - `track`, `artist`, `album` (default: `track`)
- `limit` (optional): Number of results per type (1-50, default: 10)

**Example:**

```bash
# Search for tracks
curl "http://localhost:3000/api/search?q=Beatles&type=track&limit=5"

# Search for artists and albums
curl "http://localhost:3000/api/search?q=Taylor%20Swift&type=artist,album&limit=10"
```

## Project Structure

```
MusicCore/
├── server.js              # Main server entry point
├── routes/
│   └── search.js          # Search route handler
├── services/
│   └── spotify.js         # Spotify API service
├── public/                # Frontend static files
│   ├── index.html         # Web interface
│   ├── style.css          # UI styling
│   └── app.js             # Frontend logic
├── ai-docs/               # AI development documentation
├── package.json           # Dependencies and scripts
├── .env.example           # Environment variables template
├── .gitignore            # Git ignore rules
├── README.md             # This file
├── allaboutproject.md    # Comprehensive documentation
└── changelog.md          # Version history
```

## API Response Format

### Success Response

```json
{
  "success": true,
  "query": "Beatles",
  "type": "track",
  "results": {
    "tracks": {
      "items": [...],
      "total": 1000
    }
  }
}
```

### Error Response

```json
{
  "error": {
    "message": "Query parameter 'q' is required",
    "status": 400
  }
}
```

## Technical Details

**Backend:**
- **Framework**: Express.js
- **Authentication**: Client Credentials flow (OAuth 2.0)
- **Token Management**: Automatic caching and refresh
- **Rate Limiting**: Follows Spotify's rate limits
- **Error Handling**: Comprehensive error messages

**Frontend:**
- **Architecture**: Vanilla JavaScript (no framework dependencies)
- **Styling**: Modern CSS3 with gradients and animations
- **Audio**: HTML5 Audio API
- **Security**: XSS protection via DOM API (Snyk verified)
- **Responsive**: Mobile-first design

## Documentation

For detailed documentation, see:
- `allaboutproject.md` - Comprehensive project documentation
- `changelog.md` - Version history and changes
- `ai-docs/` - Development task documentation

## Links

- [Spotify Web API Documentation](https://developer.spotify.com/documentation/web-api)
- [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)

## License

ISC

