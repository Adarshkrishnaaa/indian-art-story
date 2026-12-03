
const WIKIPEDIA_API = 'https://en.wikipedia.org/api/rest_v1/page/summary/';

export async function getWikipediaSummary(articleTitle) {
  if (!articleTitle) {
    throw new Error('No Wikipedia article title is available.');
  }

  const url = `${WIKIPEDIA_API}${encodeURIComponent(articleTitle)}`;

  const response = await fetch(url, {
    headers: {
      Accept: 'application/json'
    }
  });

  if (response.status === 404) {
    throw new Error('No Wikipedia article was found for this artist.');
  }

  if (!response.ok) {
    throw new Error(`Wikipedia API error: ${response.status}`);
  }

  const data = await response.json();

  if (data.type === 'disambiguation') {
    throw new Error('The Wikipedia result is ambiguous.');
  }

  return {
    title: data.title,
    description: data.description || '',
    extract: data.extract || '',
    thumbnail: data.thumbnail?.source || '',
    articleUrl: data.content_urls?.desktop?.page || '',
    source: 'English Wikipedia'
  };
}
