// src/utils/posterEnricher.js

const toHttps = (u = '') => String(u).replace(/^http:\/\//i, 'https://');
const isPlaceholder = (u = '') =>
  /(?:via\.placeholder\.com|placehold\.co)/i.test(u);
const isDirectImageUrl = (u = '') =>
  /^https?:\/\/.+\.(?:png|jpe?g|webp)(?:\?.*)?$/i.test(u);

export async function enrichPostersForList(items = [], { type } = {}) {
  const jobs = items.map(async (it) => {
    const title = it.title || it.name;
    if (!title) return it;

    // Elinde geçerli poster URL'i varsa onu kullan
    if (typeof it.poster === 'string' && isDirectImageUrl(it.poster) && !isPlaceholder(it.poster)) {
      return { ...it, poster: toHttps(it.poster), __posterSource: 'existing' };
    }

    // API olmadan, mevcut poster'ı kullan veya güzel placeholder oluştur
    const fallbackPoster = `https://placehold.co/300x450/1a1a2e/ffffff?text=${encodeURIComponent(title)}`;
    
    return { 
      ...it, 
      poster: it.poster && isDirectImageUrl(it.poster) ? toHttps(it.poster) : fallbackPoster,
      __posterSource: 'local' 
    };
  });

  return Promise.all(jobs);
}
