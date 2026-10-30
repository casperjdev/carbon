'use server';

const USER_AGENT = 'Carbon/1.0 (https://localhost:3000)'; 

interface WikiPageImage {
  pageid: number;
  title: string;
  index?: number;
  thumbnail?: {
    source: string;
    width: number;
    height: number;
  };
  original?: {
    source: string;
  };
}

const imageCache = new Map<string, Promise<string | null>>();

async function fetchFromWikipedia(make: string, model: string): Promise<string | null> {
  try {
    const cleanModel = model.replace(/\(.*\)/g, '').trim();
    const searchQuery = encodeURIComponent(`${make.trim()} ${cleanModel} motorcycle`);

    const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${searchQuery}&gsrlimit=3&prop=pageimages&piprop=thumbnail|original&pithumbsize=800&format=json`;

    const response = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT },
      next: { revalidate: 86400 },
    });

    if (!response.ok) return null;

    const data = await response.json();
    const pages: Record<string, WikiPageImage> | undefined = data?.query?.pages;

    if (!pages) return null;
    const sortedPages = Object.values(pages).sort((a, b) => (a.index ?? 99) - (b.index ?? 99));

    for (const page of sortedPages) {
      if (page.thumbnail?.source) return page.thumbnail.source;
      if (page.original?.source) return page.original.source;
    }

    return null;
  } catch {
    return null;
  }
}

async function fetchFromWikimediaCommons(make: string, model: string): Promise<string | null> {
  try {
    const cleanModel = model.replace(/\(.*\)/g, '').trim();
    const query = encodeURIComponent(`${make.trim()} ${cleanModel} motorcycle filetype:bitmap`);
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${query}&gsrnamespace=6&gsrlimit=5&prop=imageinfo&iiprop=url|mime&iiurlwidth=800&format=json`;

    const response = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT },
      next: { revalidate: 86400 },
    });

    if (!response.ok) return null;

    const data = await response.json();
    const pages = data?.query?.pages;
    if (!pages) return null;

    for (const page of Object.values(pages) as any[]) {
      const info = page?.imageinfo?.[0];
      if (
        info &&
        (info.mime === 'image/jpeg' || info.mime === 'image/png' || info.mime === 'image/webp')
      ) {
        return info.thumburl || info.url;
      }
    }

    return null;
  } catch {
    return null;
  }
}

export async function fetchMotorcycleImage(
  make: string,
  model: string
): Promise<string | null> {
  if (!make?.trim() && !model?.trim()) return null;

  const cacheKey = `${make.trim().toLowerCase()}-${model.trim().toLowerCase()}`;

  if (!imageCache.has(cacheKey)) {
    const lookupPromise = (async () => {
      const wikiImage = await fetchFromWikipedia(make, model);
      if (wikiImage) return wikiImage;

      return fetchFromWikimediaCommons(make, model);
    })();

    imageCache.set(cacheKey, lookupPromise);
  }

  return (await imageCache.get(cacheKey)) ?? null;
}