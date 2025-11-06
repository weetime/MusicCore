# MusicCore Project Documentation

## 📋 Project Overview

**Project Name**: MusicCore  
**Version**: 2.0.0  
**Created**: 2025-11-03  
**Updated**: 2025-11-05  
**Purpose**: A full-stack music search and playback service with Spotify-style UI and industry-standard API compliance, powered by Spotify Web API

## 🏗️ Architecture

### Technology Stack

**Backend**:
- **Runtime**: Node.js
- **Framework**: Express.js
- **HTTP Client**: Axios
- **Authentication**: OAuth 2.0 Client Credentials Flow
- **Environment Management**: dotenv
- **Rate Limiting**: Custom sliding window implementation (180 req/min)
- **Logging**: Structured logging system with 4 levels
- **Retry Logic**: Exponential backoff with 3 attempts
- **Security**: XSS prevention, CSP-ready

**Frontend**:
- **HTML5**: Semantic markup and audio player
- **CSS3**: Spotify-style design with CSS Grid, custom properties, and smooth animations
- **JavaScript**: Vanilla ES6+ with secure DOM API usage
- **Audio API**: HTML5 Audio API for music playback
- **Icon System**: Pure CSS icons + Spotify logo SVG
- **Design System**: Spotify brand colors, typography, and spacing
- **Security**: DOM API instead of innerHTML (XSS prevention)
- **Branding**: Spotify logo badges, colored labels, attribution footer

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

### 1. Web Interface (v2.0.0 - Spotify Style)
- **Spotify Brand Design**: Official Spotify green (#1DB954) and black (#121212) color scheme
- **Card-Based Layout**: Professional grid with auto-fill columns (180px minimum)
- **Spotify Logo Badges**: Official Spotify logo on every track card (top-left)
- **Colored Label System**: 6 rotating accent colors (yellow, blue, pink, purple, orange, teal)
- **Play Button Overlays**: Smooth hover animation revealing circular play button
- **Responsive Layout**: Optimized for mobile (2 columns), tablet (3-5 columns), and desktop (5-7 columns)
- **Enhanced Animations**: 
  - Smooth fade-in animations
  - Card elevation on hover (translateY + shadow)
  - Image zoom on hover (scale 1.05)
  - Play button fade-in with slide-up
  - Player bar slide-up animation
- **Search Interface**: 
  - Clean white search box with icon
  - Spotify green search button
  - Single unified search input
  - Sticky header with blur effect
- **Search Results Display**:
  - CSS Grid layout (responsive columns)
  - Album artwork (square 1:1 aspect ratio)
  - Colored track name labels
  - Artist names below
  - Results counter
  - Empty state with icon
  - Loading spinner
  - Professional typography

### 2. Music Playback
- **Bottom Player Bar** (Fixed Position):
  - Always visible when playing (Spotify-style)
  - Full-width progress bar at top
  - Compact horizontal layout
  - Smooth slide-up animation
  
- **Player Components**:
  - Album art thumbnail (56x56px)
  - Track name and artist info
  - CSS-created play/pause button
  - Time display (current / duration)
  - Volume control slider
  - Close button
  
- **Player Controls**:
  - 30-second preview playback via Spotify API
  - CSS play/pause icons (no emoji)
  - Green accent color for controls
  - Smooth transitions and hover effects
  - Real-time progress updates
  
- **User Feedback**:
  - Alert notifications for errors
  - Visual feedback on interactions
  - Smooth state transitions
  - Professional icon animations

### 3. Music Search API
- Search for tracks, artists, and albums
- Support for multiple search types simultaneously
- Configurable result limits (1-50 items)
- Returns preview URLs for playback

### 4. Authentication Management (Enhanced v2.0.0)
- Automatic OAuth token acquisition
- Token caching with 5-minute safety buffer
- Client Credentials flow (app-level access)
- Automatic token refresh on 401 errors
- Structured logging of auth events
- Error handling with detailed messages

### 5. Rate Limiting & Reliability (NEW v2.0.0)
- **Rate Limiter**: Sliding window algorithm (180 requests/minute)
- **Request Queue**: Automatic queuing when limit reached
- **Exponential Backoff**: 3 retry attempts with 2x multiplier
- **Retry-After Support**: Respects Spotify's rate limit headers
- **Statistics API**: Real-time rate limit monitoring
- **Request Tracking**: Timestamp-based request history

### 6. Structured Logging (NEW v2.0.0)
- **Four Log Levels**: ERROR, WARN, INFO, DEBUG
- **ISO 8601 Timestamps**: Precise timing information
- **Structured Metadata**: JSON-formatted context
- **Specialized Loggers**: API, Spotify, Request/Response
- **Configurable**: LOG_LEVEL environment variable
- **Performance Tracking**: Request duration logging

### 7. Spotify Brand Compliance (NEW v2.0.0)
- **Official Logo Display**: Spotify logo SVG on cards and footer
- **Attribution**: "Powered by Spotify" with logo link
- **Disclaimer**: Legal disclaimer about content ownership
- **Open in Spotify**: Direct links to Spotify platform
- **Brand Colors**: Official Spotify green and black
- **Design Guidelines**: Following Spotify's design principles

### 8. Security (Enhanced v2.0.0)
- **XSS Prevention**: DOM API instead of innerHTML
- **Input Sanitization**: Property assignment for attributes
- **Auto-Escaping**: textContent for automatic escaping
- **Security Headers**: X-Powered-By disabled
- **CSP-Ready**: Content Security Policy compatible
- **Snyk Verified**: 0 security vulnerabilities

### 9. API Design (Enhanced v2.0.0)
- RESTful endpoints
- JSON request/response format
- Comprehensive error handling (10+ status codes)
- Rate limiting integrated
- Retry logic with backoff
- Request/response logging
- Static file serving for web interface
- Health endpoint with statistics

## 📁 Project Structure

```
MusicCore/
├── server.js              # Main server entry point and middleware configuration
├── routes/
│   └── search.js          # Search endpoint handler with validation
├── services/
│   └── spotify.js         # Spotify API integration with rate limiting and retry logic
├── utils/                 # Utility modules (NEW in v2.0.0)
│   ├── rateLimiter.js     # Rate limiting service (180 req/min)
│   └── logger.js          # Structured logging service
├── public/                # Frontend static files
│   ├── index.html         # Spotify-style web interface
│   ├── style.css          # Spotify-style UI with colored labels
│   └── app.js             # Secure frontend logic with DOM API
├── ai-docs/               # AI task documentation and execution plans
│   ├── 2025-11-03-initial-setup.md
│   ├── 2025-11-04-web-interface-and-playback.md
│   └── 2025-11-05-spotify-compliance-redesign.md (NEW)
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
- Light/dark theme toggle (currently dark only)
- Multi-language support
- Music visualizer during playback
- Keyboard shortcuts
- Search history
- Drag-and-drop playlist management

## 🔗 External Resources

- [Spotify Web API Documentation](https://developer.spotify.com/documentation/web-api)
- [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
- [Client Credentials Flow](https://developer.spotify.com/documentation/web-api/tutorials/client-credentials-flow)

## 📝 Notes

- This implementation uses Client Credentials flow, suitable for server-to-server authentication
- For user-specific operations (playlists, playback), Authorization Code flow is required
- Spotify API rate limits apply (typically 180 requests per minute)
- Token expiry is set to 1 hour by Spotify, but we refresh 5 minutes early

## 🎨 Design System (v1.4.0 - Professional Modern)

### Color Palette

**Backgrounds**:
- `--color-bg-primary`: #0a0a0a (Deepest Black)
- `--color-bg-secondary`: #121212 (Pure Black)
- `--color-bg-elevated`: #1a1a1a (Elevated)
- `--color-bg-card`: #1e1e1e (Card Background)
- `--color-bg-card-hover`: #252525 (Card Hover)

**Accent Colors** (Green):
- `--color-accent`: #1ed760 (Bright Green)
- `--color-accent-hover`: #1fdf64 (Hover Green)
- `--color-accent-muted`: rgba(30, 215, 96, 0.1) (Muted)
- `--color-accent-glow`: rgba(30, 215, 96, 0.3) (Glow)

**Text Colors**:
- `--color-text-primary`: #ffffff (White)
- `--color-text-secondary`: #b3b3b3 (Light Gray)
- `--color-text-tertiary`: #6a6a6a (Medium Gray)
- `--color-text-muted`: #4a4a4a (Muted Gray)

**Gradients**:
- Page Background: `linear-gradient(180deg, #1a1a1a 0%, #0a0a0a 100%)`
- Card Hover: `linear-gradient(135deg, rgba(30, 215, 96, 0.1) 0%, transparent 100%)`

### Icon System (Pure CSS)

All icons created with CSS (no emoji, no images):

1. **Search Icon**: Circle + angled line
2. **Play Icon**: CSS triangle (border trick)
3. **Pause Icon**: Two vertical bars (pseudo-elements)
4. **Close Icon**: X shape (rotated pseudo-elements)
5. **Volume Icon**: Speaker shape (pseudo-elements)

### Typography Scale

- `--font-display`: 2rem (32px) - Brand/Display
- `--font-h1`: 1.75rem (28px) - Main titles
- `--font-h2`: 1.5rem (24px) - Section titles
- `--font-h3`: 1.25rem (20px) - Card titles
- `--font-body`: 1rem (16px) - Body text
- `--font-small`: 0.875rem (14px) - Secondary text
- `--font-tiny`: 0.75rem (12px) - Captions

### Spacing Scale

- `--space-1`: 4px
- `--space-2`: 8px
- `--space-3`: 12px
- `--space-4`: 16px
- `--space-5`: 24px
- `--space-6`: 32px
- `--space-8`: 48px
- `--space-10`: 64px

### Border Radius

- `--radius-sm`: 4px
- `--radius-md`: 8px
- `--radius-lg`: 12px
- `--radius-full`: 9999px (circular)

### Shadows

- `--shadow-sm`: 0 1px 2px rgba(0, 0, 0, 0.3)
- `--shadow-md`: 0 4px 8px rgba(0, 0, 0, 0.4)
- `--shadow-lg`: 0 8px 16px rgba(0, 0, 0, 0.5)
- `--shadow-xl`: 0 16px 32px rgba(0, 0, 0, 0.6)

### Transitions

- `--transition-fast`: 150ms ease
- `--transition-normal`: 250ms ease
- `--transition-slow`: 350ms ease

### Animation Specifications

**Keyframe Animations**:
1. `fadeInUp`: Opacity 0→1 + translateY(40px→0)
2. `fadeIn`: Simple opacity transition
3. `slideInLeft`: Opacity + translateX(-30px→0)
4. `scaleIn`: Opacity + scale(0.9→1)
5. `spin`: 360° rotation (for loading spinner)
6. `pulse`: Opacity pulsing effect
7. `glowPulse`: Shadow glow pulsing

**Staggered Animations**:
Search result cards use staggered delays (0-450ms) for sequential reveal effect.

### Accessibility Features

**Keyboard Navigation**:
- Full tab order support
- Visible focus indicators
- Enter key triggers

**Screen Readers**:
- Semantic HTML structure
- ARIA-friendly controls
- Descriptive labels

**Visual Accessibility**:
- High contrast ratios (WCAG AA compliant)
- Large touch targets (44px minimum)
- Clear focus states
- Support for reduced motion preference
- High contrast mode support

**Responsive Images**:
- Album art with fallback URLs
- Object-fit for proper aspect ratios
- Smooth loading transitions

### Key Features (v1.4.0)

**Professional Design**:
- Zero emoji icons (all CSS-created)
- Clean, modern aesthetic
- Card-based layout
- Fixed bottom player bar
- Glassmorphism effects

**Responsive Grid**:
- Auto-fill columns (180px minimum)
- Adapts to screen size
- Consistent spacing
- Mobile-optimized

**Smooth Animations**:
- Fade-in effects
- Hover transitions
- Slide-up player
- Staggered card reveals

---

**Last Updated**: 2025-11-05  
**Version**: 2.0.0

## 🎯 What's New in v2.0.0

### Major Features
1. **Spotify-Style UI**: Complete redesign matching Spotify's professional aesthetic
2. **Colored Labels**: 6 rotating accent colors for visual variety
3. **Logo Badges**: Official Spotify logo on every card
4. **Rate Limiting**: 180 requests/minute with automatic queuing
5. **Retry Logic**: Exponential backoff for reliability
6. **Structured Logging**: 4-level logging system
7. **Brand Compliance**: Full Spotify attribution and disclaimers
8. **Security**: XSS vulnerability fixed, 0 Snyk issues

### Breaking Changes
- None - API remains fully backward compatible

### Migration from v1.4.0
- No changes required
- New features automatically available
- Same environment variables
- Run `npm install` to update dependencies

For detailed changelog, see `changelog.md`

