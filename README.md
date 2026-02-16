# Dubbed Anime Priority Filter for Stremio

A Stremio add-on that automatically prioritizes dubbed anime torrents and notifies you when no dubbed versions are available.

## Features

- ✅ **Automatically sorts dubbed content to the top** - No more scrolling through subbed torrents
- 🔍 **Smart keyword detection** - Recognizes "Dub", "Dubbed", "Dual Audio", "English Dub", etc.
- ⚠️ **No dubs notification** - Shows a clear message when only subbed versions are available
- 📊 **Quality-aware** - Still considers quality (1080p, 720p, etc.) and seeders
- 🎯 **Works with existing add-ons** - Filters streams from your installed anime sources

## How It Works

The add-on analyzes torrent titles and scores them based on:

1. **Dub Status** (highest priority)
   - Dubbed content: +1000 points
   - Dual audio: +500 points
   - Sub-only: -500 points

2. **Quality** (medium priority)
   - 4K/2160p: +40 points
   - 1080p: +30 points
   - 720p: +20 points

3. **Seeders** (lowest priority)
   - Up to +100 points based on seeder count

## Installation

### Method 1: Local Installation (Recommended for Development)

1. **Install Node.js** (if not already installed)
   - Download from https://nodejs.org/ (LTS version recommended)

2. **Set up the add-on**
   ```bash
   # Navigate to the add-on directory
   cd /path/to/dubbed-anime-filter

   # Install dependencies
   npm install

   # Start the add-on
   npm start
   ```

3. **Add to Stremio**
   - Open Stremio
   - Click the puzzle piece icon (Add-ons)
   - Scroll to bottom and click "Add-on Repository URL"
   - Enter: `http://127.0.0.1:7000/manifest.json`
   - Click "Install"

### Method 2: Deploy Online (For Permanent Use)

You can deploy this to a free hosting service like:
- **Heroku** (free tier)
- **Railway** (free tier)
- **Render** (free tier)
- **Glitch** (free)

Once deployed, use your deployment URL instead of localhost.

## Usage

1. **Install your favorite anime torrent add-ons** (e.g., Torrentio, Juan Carlos, etc.)
2. **Install this filter add-on**
3. **Watch anime as normal** - streams will automatically be sorted with:
   - A notice at the top showing how many dubbed versions were found
   - Dubbed content appearing first
   - A warning message if no dubbed versions are available

## Customization

You can edit `addon.js` to customize the behavior:

### Add more dub keywords
```javascript
const DUB_KEYWORDS = [
    'dub',
    'dubbed',
    'your-custom-keyword-here'
];
```

### Adjust scoring weights
```javascript
// In the scoreStream function
if (isDubbed(title)) {
    score += 1000; // Change this number to adjust priority
}
```

### Add language-specific filtering
```javascript
// Example: prioritize specific languages
if (title.toLowerCase().includes('spanish dub')) {
    score += 800;
}
```

## Troubleshooting

**Problem: Streams aren't being filtered**
- Make sure you have other anime add-ons installed
- This add-on filters existing streams, it doesn't provide streams itself

**Problem: Add-on won't install**
- Check that the add-on is running (you should see a message in terminal)
- Verify the URL is correct: `http://127.0.0.1:7000/manifest.json`
- Make sure no firewall is blocking port 7000

**Problem: Some dubbed torrents still appear at the bottom**
- Check the torrent title - it might not contain the keywords
- You can add custom keywords to the `DUB_KEYWORDS` array

## Technical Notes

This is a "stream handler" add-on that:
- Intercepts stream requests from Stremio
- Analyzes torrent titles for dub indicators
- Re-sorts the stream list based on scoring
- Adds informational messages about availability

The add-on works as middleware and doesn't actually host or provide any torrents itself.

## Future Improvements

Potential features to add:
- [ ] User preferences (prefer subs vs dubs)
- [ ] Multi-language support (Spanish, French dubs, etc.)
- [ ] Quality filtering options
- [ ] Minimum seeder threshold
- [ ] Integration with MAL/AniList for release type detection

## License

MIT

## Disclaimer

This add-on is for educational purposes. Users are responsible for ensuring their use of torrents complies with local laws and respects content creators' rights.
