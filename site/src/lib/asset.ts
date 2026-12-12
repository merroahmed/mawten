/** Address of a file in site/public. The site may live in a folder (on GitHub Pages: /<repository>/), not at the root. */
export const asset = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, '');
