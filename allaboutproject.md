# MusicCore Project Documentation

## 📋 Project Overview

**Project Name**: MusicCore  
**Version**: 1.1.0  
**Created**: 2025-11-03  
**Updated**: 2025-11-04  
**Purpose**: A full-stack music search and playback service with web interface, powered by Spotify Web API

## 🏗️ Architecture

### Technology Stack

**Backend**:
- **Runtime**: Node.js
- **Framework**: Express.js
- **HTTP Client**: Axios
- **Authentication**: OAuth 2.0 Client Credentials Flow
- **Environment Management**: dotenv

**Frontend**:
- **HTML5**: Semantic markup and audio player
- **CSS3**: Modern responsive design with gradients and animations
- **JavaScript**: Vanilla ES6+ for application logic
- **Audio API**: HTML5 Audio API for music playback

### System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Web Browser Client                    │
│  (HTML5 Interface + JavaScript + Audio Player)          │
└───────────────────────┬─────────────────────────────────┘
                        │
                        │ HTTP Request
                        ↓
┌─────────────────────────────────────────────────────────┐
│              Express Server (server.js)                  │
│  - Static File Serving (public/)                        │
│  - API Routes (/api/*)                                  │
└───────────────────────┬─────────────────────────────────┘
                        │
                        ↓
┌─────────────────────────────────────────────────────────┐
│           Search Router (routes/search.js)               │
│  - Input Validation                                      │
│  - Request Handling                                      │
└───────────────────────┬─────────────────────────────────┘
                        │
                        ↓
┌─────────────────────────────────────────────────────────┐
│        Spotify Service (services/spotify.js)             │
│  - OAuth Token Management                                │
│  - API Request Handling                                  │
└───────────────────────┬─────────────────────────────────┘
                        │
                        ↓
┌─────────────────────────────────────────────────────────┐
│                  Spotify Web API                         │
│  - Music Search                                          │
│  - Audio Preview URLs                                    │
└─────────────────────────────────────────────────────────┘
```

## 🎯 Core Features

### 1. Web Interface
- **Modern UI Design**: Purple gradient theme with smooth animations
- **Responsive Layout**: Works seamlessly on desktop, tablet, and mobile
- **Search Interface**: 
  - Song name input (required)
  - Artist name filter (optional)
  - Real-time search with loading indicators
- **Search Results Display**:
  - Album artwork thumbnails
  - Track name, artist, and album information
  - Visual play button for each track
  - Preview availability indicators

### 2. Music Playback
- **HTML5 Audio Player**:
  - 30-second preview playback via Spotify API
  - Play/pause controls
  - Progress bar with seek functionality
  - Volume control slider
  - Current time and duration display
- **Track Information**:
  - Large album artwork display
  - Track name, artist, and album details
  - Real-time playback progress
- **User Feedback**:
  - Error messages for unavailable previews
  - Visual indicators for playing state
  - Smooth transitions between tracks

### 3. Music Search API
- Search for tracks, artists, and albums
- Support for multiple search types simultaneously
- Configurable result limits (1-50 items)
- Returns preview URLs for playback

### 4. Authentication Management
- Automatic OAuth token acquisition
- Token caching and auto-refresh
- Client Credentials flow (app-level access)

### 5. API Design
- RESTful endpoints
- JSON request/response format
- Comprehensive error handling
- Static file serving for web interface

## 📁 Project Structure

```
MusicCore/
├── server.js              # Main server entry point and middleware configuration
├── routes/
│   └── search.js          # Search endpoint handler with validation
├── services/
│   └── spotify.js         # Spotify API integration and auth management
├── public/                # Frontend static files
│   ├── index.html         # Main web interface
│   ├── style.css          # UI styling and responsive design
│   └── app.js             # Frontend application logic
├── ai-docs/               # AI task documentation and execution plans
├── package.json           # Project dependencies and scripts
├── .env.example           # Environment variables template
├── .env                   # Environment variables (not committed)
├── .gitignore            # Git ignore rules
├── README.md             # User-facing documentation
├── allaboutproject.md    # This file - comprehensive project documentation
└── changelog.md          # Version history and changes
```

## 🔧 Module Details

### server.js
Main application entry point.

**Responsibilities**:
- Express app initialization
- Middleware configuration (CORS, JSON parsing)
- Route registration
- Error handling
- Server startup

**Key Endpoints**:
- `GET /` - Web interface (serves index.html)
- `GET /api/health` - Health check and API information
- `GET /api/search` - Music search endpoint

**Static Files**:
- Serves all files from `public/` directory
- Supports HTML, CSS, JavaScript, and media files

### routes/search.js
Search endpoint implementation.

**Function**: `GET /api/search`

**Parameters**:
| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| q | string | Yes | - | Search query |
| type | string | No | "track" | Item types (track, artist, album) |
| limit | number | No | 10 | Results per type (1-50) |

**Response**:
```json
{
  "success": true,
  "query": "search term",
  "type": "track",
  "results": { /* Spotify API response */ }
}
```

**Validation**:
- Query parameter `q` is required
- Limit must be between 1 and 50

### services/spotify.js
Spotify API integration service.

**Class**: `SpotifyService`

**Properties**:
- `clientId`: Spotify application client ID
- `clientSecret`: Spotify application client secret
- `accessToken`: Cached OAuth access token
- `tokenExpiry`: Token expiration timestamp
- `baseURL`: Spotify API base URL

**Methods**:

#### `getAccessToken()`
Obtains and caches Spotify access token.

**Returns**: `Promise<string>` - Valid access token

**Features**:
- Token caching to reduce API calls
- Automatic refresh before expiry
- Base64 encoding of credentials

#### `search(query, type, limit)`
Searches Spotify catalog.

**Parameters**:
- `query` (string): Search term
- `type` (string): Item types to search
- `limit` (number): Maximum results per type

**Returns**: `Promise<Object>` - Spotify search results

**Error Handling**:
- 401: Authentication failure
- Other: API-specific errors

## 🔐 Authentication Flow

1. Service requests access token from Spotify
2. Credentials sent via Basic Auth header (Base64 encoded)
3. Access token received with expiry time
4. Token cached and reused for subsequent requests
5. Token automatically refreshed 5 minutes before expiry

## 🌐 Web Interface Usage

### Accessing the Application
1. Open browser and navigate to: `http://localhost:3000/`
2. Enter a song name in the search field
3. Optionally add an artist name to filter results
4. Click "搜索" or press Enter
5. Browse search results and click any track to play

### Playing Music
1. Click on any track from search results
2. Music player appears with album artwork and track info
3. Use play/pause button to control playback
4. Adjust progress bar to seek within the track
5. Use volume slider to adjust playback volume
6. Close player with the ✕ button

## 📚 API Examples

### Search for Tracks
```bash
curl "http://localhost:3000/api/search?q=Bohemian%20Rhapsody&type=track&limit=5"
```

### Search for Artists
```bash
curl "http://localhost:3000/api/search?q=Queen&type=artist&limit=10"
```

### Search Multiple Types
```bash
curl "http://localhost:3000/api/search?q=Beatles&type=track,artist,album&limit=5"
```

### Health Check
```bash
curl "http://localhost:3000/api/health"
```

## 🚀 Deployment Guide

### Environment Setup
1. Create `.env` file from `.env.example`
2. Add Spotify credentials:
   ```
   SPOTIFY_CLIENT_ID=your_client_id
   SPOTIFY_CLIENT_SECRET=your_client_secret
   PORT=3000
   ```

### Installation
```bash
npm install
```

### Development
```bash
npm run dev  # Uses nodemon for auto-reload
```

### Production
```bash
npm start
```

## 🐛 Troubleshooting

### Common Issues

**Issue**: "Spotify credentials not configured"  
**Solution**: Ensure `.env` file exists with valid `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET`

**Issue**: "Authentication failed"  
**Solution**: Verify credentials are correct in Spotify Dashboard

**Issue**: "Failed to search on Spotify"  
**Solution**: Check network connectivity and Spotify API status

## 📈 Future Enhancements

Potential features for future versions:
- User authentication (Authorization Code flow) for full track playback
- Playlist creation and management
- Advanced playback controls (repeat, shuffle)
- Lyrics display integration
- User favorites and history
- Rate limiting middleware
- Response caching (Redis)
- Request logging and analytics
- TypeScript migration
- Progressive Web App (PWA) support
- Dark/light theme toggle
- Multi-language support

## 🔗 External Resources

- [Spotify Web API Documentation](https://developer.spotify.com/documentation/web-api)
- [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
- [Client Credentials Flow](https://developer.spotify.com/documentation/web-api/tutorials/client-credentials-flow)

## 📝 Notes

- This implementation uses Client Credentials flow, suitable for server-to-server authentication
- For user-specific operations (playlists, playback), Authorization Code flow is required
- Spotify API rate limits apply (typically 180 requests per minute)
- Token expiry is set to 1 hour by Spotify, but we refresh 5 minutes early

---

**Last Updated**: 2025-11-04  
**Version**: 1.1.0

