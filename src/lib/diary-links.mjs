export const diarySections = {
  orte: 'orte',
  sehenswuerdigkeiten: 'sehenswuerdigkeiten',
  unterkuenfte: 'hotels',
  restaurants: 'restaurants',
  genuss: 'genuss',
  wissen: 'wissen',
  praktisches: 'praktisches',
};

// Use the editorial slug and trip, rather than a file name or a neighbouring place.
export function diaryPageIndex(collections) {
  const index = new Map();
  for (const [collection, entries] of Object.entries(collections)) {
    if (!Object.hasOwn(diarySections, collection)) throw new Error(`Unbekannte Tagebuch-Collection: ${collection}`);
    for (const entry of entries) {
      const data = entry.data ?? entry;
      const key = `${data.trip}:${collection}:${data.slug}`;
      if (index.has(key)) throw new Error(`Doppeltes Tagebuch-Linkziel: ${key}`);
      index.set(key, data);
    }
  }
  return index;
}

export function diaryItemUrl(reference, trip, index, base = '/reisen/') {
  if (!reference) return undefined;
  if (!/^[a-z-]+:[a-z0-9-]+$/.test(reference)) throw new Error(`Ungültiger Tagebuch-Verweis: ${reference}`);
  const [collection, slug] = reference.split(':');
  if (!Object.hasOwn(diarySections, collection) || !index.has(`${trip.slug}:${reference}`)) {
    throw new Error(`Unbekanntes Tagebuch-Linkziel in ${trip.slug}: ${reference}`);
  }
  return `${base.replace(/\/$/, '')}/${trip.routeSlug}/${diarySections[collection]}/${slug}/`;
}
