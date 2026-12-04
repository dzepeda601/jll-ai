/* eslint-disable */
/* global WebImporter */

// Imports extra reference copies of service detail pages under /drafts/, using the regular
// service detail importer unchanged. Only the saved path differs, so the original page keeps
// importing to its own path with import-service-detail.js.
import serviceDetailImport from './import-service-detail.js';

// Source path (no trailing slash) -> path of the draft copy.
const DRAFT_PATHS = {
  '/en-us/services/leasing-for-owners/property-marketing': '/drafts/property-marketing-reference',
};

export default {
  ...serviceDetailImport,
  transform: (payload) => {
    const [page, ...fragments] = serviceDetailImport.transform(payload);
    const { pathname } = new URL(payload.params.originalURL);
    const draftPath = DRAFT_PATHS[pathname.replace(/\/$/, '')];
    if (!draftPath) throw new Error(`No draft path set for ${pathname} in import-service-detail-drafts.js`);
    return [{ ...page, path: WebImporter.FileUtils.sanitizePath(draftPath) }, ...fragments];
  },
};
