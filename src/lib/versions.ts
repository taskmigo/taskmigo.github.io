import registry from '../../versions.json' with { type: 'json' };

export interface DocsVersion {
  /** Folder name under `content/docs` and first URL segment after `/docs`. */
  id: string;
  /** Product version that the pages describe. */
  product: string;
  /** Branch or tag of the product repository that the API reference is read from. */
  ref: string;
  /** Product commit that the pages were last checked against. */
  documented: string;
  /** Short label shown beside the version, such as "Pre-release". */
  note?: string;
}

export const versions: DocsVersion[] = registry.versions;
export const latestVersion = registry.latest;

export function docsPath(path = '', version = latestVersion) {
  return path ? `/docs/${version}/${path}` : `/docs/${version}`;
}
