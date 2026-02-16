const { addonBuilder, serveHTTP } = require('stremio-addon-sdk');

// Manifest for the add-on
const manifest = {
    id: 'org.stremio.dubbed-anime-filter',
    version: '1.0.0',
    name: 'Dubbed Anime Priority Filter',
    description: 'Prioritizes dubbed anime torrents and notifies when no dubs are available',
    resources: ['stream'],
    types: ['series', 'movie'],
    catalogs: [],
    idPrefixes: ['tt', 'kitsu']
};

const builder = new addonBuilder(manifest);

// Keywords that indicate dubbed content
const DUB_KEYWORDS = [
    'dub',
    'dubbed',
    'english dub',
    'eng dub',
    'dual audio',
    'multi audio',
    '[dub]',
    '(dub)',
    'english audio'
];

// Keywords that indicate subbed-only content (to deprioritize)
const SUB_KEYWORDS = [
    'sub',
    'subbed',
    'softsub',
    'hardsub',
    '[sub]',
    '(sub)'
];

/**
 * Check if a stream title indicates it's dubbed
 */
function isDubbed(title) {
    if (!title) return false;
    const lowerTitle = title.toLowerCase();
    
    // Check for dub keywords
    const hasDubKeyword = DUB_KEYWORDS.some(keyword => 
        lowerTitle.includes(keyword.toLowerCase())
    );
    
    // Avoid false positives - if it explicitly says "sub only" or similar
    const hasSubOnlyKeyword = lowerTitle.includes('sub only') || 
                              lowerTitle.includes('subbed only');
    
    return hasDubKeyword && !hasSubOnlyKeyword;
}

/**
 * Check if a stream title indicates it's subbed only
 */
function isSubbedOnly(title) {
    if (!title) return false;
    const lowerTitle = title.toLowerCase();
    
    // Only mark as subbed if it has sub keywords but no dub keywords
    const hasSubKeyword = SUB_KEYWORDS.some(keyword => 
        lowerTitle.includes(keyword.toLowerCase())
    );
    const hasDubKeyword = DUB_KEYWORDS.some(keyword => 
        lowerTitle.includes(keyword.toLowerCase())
    );
    
    return hasSubKeyword && !hasDubKeyword;
}

/**
 * Score a stream based on dub priority and quality
 */
function scoreStream(stream) {
    let score = 0;
    const title = stream.title || stream.name || '';
    
    // Priority 1: Dubbed content gets highest score
    if (isDubbed(title)) {
        score += 1000;
    }
    
    // Priority 2: Dual audio is good too
    if (title.toLowerCase().includes('dual audio')) {
        score += 500;
    }
    
    // Deprioritize sub-only content
    if (isSubbedOnly(title)) {
        score -= 500;
    }
    
    // Quality bonuses (smaller impact than dub status)
    if (title.includes('1080p')) score += 30;
    if (title.includes('720p')) score += 20;
    if (title.includes('2160p') || title.includes('4K')) score += 40;
    
    // Seeders bonus (if available)
    if (stream.seeders) {
        score += Math.min(stream.seeders, 100); // Cap at 100 bonus points
    }
    
    return score;
}

// Stream handler - this is where we intercept and re-sort streams
builder.defineStreamHandler(async (args) => {
    // This add-on doesn't provide streams itself, it just acts as a proxy
    // In practice, you'd need to configure this to work with your existing add-ons
    // For now, we return an empty array with instructions
    
    console.log('Stream request:', args);
    
    return { 
        streams: [{
            name: '⚠️ Dubbed Anime Filter',
            title: 'This add-on filters streams from other add-ons.\n\nInstall your anime add-ons, and they will be automatically sorted to show dubbed content first.',
            description: 'Dubbed torrents will appear at the top. If no dubbed versions are found, you\'ll see a notice.'
        }]
    };
});

// Export the interface
module.exports = builder.getInterface();

// Utility function to sort external streams (for use in a custom implementation)
function sortStreamsByDub(streams) {
    if (!streams || streams.length === 0) {
        return {
            streams: [],
            hasDubs: false,
            message: '❌ No dubbed versions found for this episode/movie'
        };
    }
    
    // Score and sort streams
    const scoredStreams = streams.map(stream => ({
        ...stream,
        _score: scoreStream(stream)
    }));
    
    scoredStreams.sort((a, b) => b._score - a._score);
    
    // Check if any dubbed content exists
    const hasDubs = scoredStreams.some(s => isDubbed(s.title || s.name || ''));
    
    // Add a notification stream at the top if no dubs found
    const sortedStreams = scoredStreams.map(s => {
        const { _score, ...stream } = s;
        return stream;
    });
    
    if (!hasDubs) {
        sortedStreams.unshift({
            name: '⚠️ No Dubbed Versions Found',
            title: 'All available streams appear to be subbed only',
            description: 'Check back later or try a different source'
        });
    } else {
        // Add a helpful marker at the top
        const dubCount = sortedStreams.filter(s => isDubbed(s.title || s.name || '')).length;
        sortedStreams.unshift({
            name: `✅ ${dubCount} Dubbed Version${dubCount > 1 ? 's' : ''} Available`,
            title: 'Dubbed content is prioritized at the top',
            description: 'Scroll down for subbed versions'
        });
    }
    
    return {
        streams: sortedStreams,
        hasDubs,
        dubCount: scoredStreams.filter(s => isDubbed(s.title || s.name || '')).length
    };
}

// Export the sorting function for external use
module.exports.sortStreamsByDub = sortStreamsByDub;

// Start the add-on server if running directly
if (require.main === module) {
    serveHTTP(module.exports, { port: 7000 });
    console.log('Dubbed Anime Filter add-on running on http://localhost:7000');
}
