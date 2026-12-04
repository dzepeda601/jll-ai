/* eslint-disable */
/* global WebImporter */
// Points a page's media (img/source src and srcset, links to media files) at the copies stored in
// the project's /media folder, using tools/importer/media-map.json, which
// tools/importer/localize-media.mjs writes when it downloads them. Media that isn't in the map yet
// stays remote: run localize-media.mjs for the page to store it.
//
// Call it as the import's last step, after WebImporter.rules.adjustImageUrls (which makes URLs
// absolute again), with the page's document path.
import mediaMap from './media-map.json';

// Local copy -> source URL, so a copy stored for one page can be re-pointed to another page's
// copy (e.g. a draft copy of a page, which has its own media folder).
const sourceOf = {};
Object.values(mediaMap).forEach((pageMap) => {
  Object.entries(pageMap).forEach(([url, local]) => { sourceOf[local] = url; });
});

const docKey = (path) => String(path).replace(/^\/+/, '').replace(/\.plain\.html$/, '');

export default function localizeMedia(element, path) {
  const pageMap = mediaMap[docKey(path)];
  if (!element || !pageMap) return;
  const resolve = (value) => {
    const url = value && (sourceOf[value] || value);
    return (url && pageMap[url]) || null;
  };
  element.querySelectorAll('img[src], source[src]').forEach((el) => {
    const local = resolve(el.getAttribute('src'));
    if (local) el.setAttribute('src', local);
  });
  element.querySelectorAll('img[srcset], source[srcset]').forEach((el) => {
    const next = el.getAttribute('srcset').split(',').map((part) => {
      const [u, ...rest] = part.trim().split(/\s+/);
      const local = resolve(u);
      return local ? [local, ...rest].join(' ') : part.trim();
    }).join(', ');
    el.setAttribute('srcset', next);
  });
  element.querySelectorAll('a[href]').forEach((a) => {
    const local = resolve(a.getAttribute('href'));
    if (local) a.setAttribute('href', local);
  });
}
