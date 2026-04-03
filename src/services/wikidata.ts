const WIKIDATA_URL = 'https://www.wikidata.org/wiki/Special:EntityData';

interface WikidataDetails {
  description: string;
  thumbnail: string | null;
  wikipediaUrl: string | null;
}

export async function fetchWikidataDetails(wikidataId: string): Promise<WikidataDetails | null> {
  try {
    const response = await fetch(`${WIKIDATA_URL}/${wikidataId}.json`);
    if (!response.ok) return null;

    const data = await response.json();
    const entity = data.entities?.[wikidataId];
    if (!entity) return null;

    const description = entity.descriptions?.en?.value ?? '';

    const imageFile = entity.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
    const thumbnail = imageFile
      ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(imageFile)}?width=400`
      : null;

    const wikiTitle = entity.sitelinks?.enwiki?.title;
    const wikipediaUrl = wikiTitle
      ? `https://en.wikipedia.org/wiki/${encodeURIComponent(wikiTitle)}`
      : null;

    return { description, thumbnail, wikipediaUrl };
  } catch {
    return null;
  }
}
