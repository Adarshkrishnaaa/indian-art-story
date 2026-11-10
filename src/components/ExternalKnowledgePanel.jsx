import { useEffect, useMemo, useState } from 'react';
import {
  getWikipediaSummary,
  searchWikidata,
  searchCommonsImages,
} from '../services/wikimedia.js';

function cleanHtml(value = '') {
  const element = document.createElement('div');
  element.innerHTML = value;
  return element.textContent || element.innerText || '';
}

export default function ExternalKnowledgePanel({ selection }) {
  const [wiki, setWiki] = useState(null);
  const [wikidata, setWikidata] = useState(null);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState([]);

  const subject = useMemo(() => {
    if (!selection) return '';
    return selection.title || selection.data?.title || selection.data?.name || '';
  }, [selection]);

  useEffect(() => {
    if (!subject) {
      setWiki(null);
      setWikidata(null);
      setImages([]);
      setErrors([]);
      return undefined;
    }

    let active = true;
    setLoading(true);
    setWiki(null);
    setWikidata(null);
    setImages([]);
    setErrors([]);

    Promise.allSettled([
      getWikipediaSummary(subject),
      searchWikidata(subject),
      searchCommonsImages(subject, 4),
    ]).then((results) => {
      if (!active) return;
      const nextErrors = [];
      if (results[0].status === 'fulfilled') setWiki(results[0].value);
      else nextErrors.push('Wikipedia summary could not be retrieved.');
      if (results[1].status === 'fulfilled') setWikidata(results[1].value);
      else nextErrors.push('Wikidata information could not be retrieved.');
      if (results[2].status === 'fulfilled') setImages(results[2].value);
      else nextErrors.push('Wikimedia Commons images could not be retrieved.');
      setErrors(nextErrors);
    }).finally(() => {
      if (active) setLoading(false);
    });

    return () => { active = false; };
  }, [subject]);

  if (!selection || !subject) return null;

  return (
    <section className="external-knowledge" aria-labelledby="external-knowledge-title">
      <div className="external-heading">
        <div>
          <div className="eyebrow small">CONNECTED KNOWLEDGE SOURCES</div>
          <h3 id="external-knowledge-title">Explore further</h3>
        </div>
        <span className="external-live">LIVE API</span>
      </div>

      {loading && <p className="external-status">Retrieving related information from Wikimedia…</p>}
      {errors.map((error) => <p className="external-error" key={error}>{error}</p>)}

      {wiki && (
        <article className="external-source-card">
          <div className="external-source-label">WIKIPEDIA · {wiki.lang?.toUpperCase() || 'EN'}</div>
          {wiki.thumbnail?.source && (
            <img className="external-wiki-thumb" src={wiki.thumbnail.source} alt={wiki.title || subject} loading="lazy" />
          )}
          <h4>{wiki.title}</h4>
          {wiki.description && <p className="external-description">{wiki.description}</p>}
          <p className="external-extract">{wiki.extract}</p>
          <a href={wiki.content_urls?.desktop?.page || wiki.content_urls?.mobile?.page} target="_blank" rel="noreferrer">
            Read the Wikipedia article ↗
          </a>
        </article>
      )}

      {wikidata && (
        <article className="external-source-card">
          <div className="external-source-label">WIKIDATA · STRUCTURED ENTITY</div>
          <h4>{wikidata.label}</h4>
          {wikidata.description && <p className="external-description">{wikidata.description}</p>}
          <a href={wikidata.concepturi || `https://www.wikidata.org/wiki/${wikidata.id}`} target="_blank" rel="noreferrer">
            View Wikidata record ({wikidata.id}) ↗
          </a>
        </article>
      )}

      {images.length > 0 && (
        <div className="commons-block">
          <div className="external-source-label">WIKIMEDIA COMMONS · IMAGE RESULTS</div>
          <div className="commons-grid">
            {images.map((image) => (
              <figure className="commons-item" key={image.pageUrl || image.imageUrl}>
                <a href={image.pageUrl || image.imageUrl} target="_blank" rel="noreferrer">
                  <img src={image.imageUrl} alt={image.title || subject} loading="lazy" />
                </a>
                <figcaption>
                  <strong>{image.title}</strong>
                  <span>{cleanHtml(image.artist || image.credit || 'Creator not identified in returned metadata')}</span>
                  <span>Licence: {cleanHtml(image.license)}</span>
                  {image.licenseUrl && <a href={image.licenseUrl} target="_blank" rel="noreferrer">Licence details ↗</a>}
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="external-caution">Image results are discovery leads, not automatic permission to reuse. Verify each file's licence, attribution requirements and source page before publishing it in the collection.</p>
        </div>
      )}

      {!loading && !wiki && !wikidata && images.length === 0 && errors.length === 0 && (
        <p className="external-status">No matching Wikimedia records were returned for “{subject}”. Try a more specific title.</p>
      )}
      <p className="external-footnote">External descriptions are supplementary and may contain omissions or errors. Indian Art Story's curated research record remains separate.</p>
    </section>
  );
}
