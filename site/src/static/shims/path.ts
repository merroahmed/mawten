// Stand-in for node:path, enough for the file names the server code builds.
const join = (...parts: string[]) => parts.filter(Boolean).join('/').replace(/\/+/g, '/');
export default { join, resolve: join, dirname: (p: string) => p.replace(/\/[^/]*$/, '') };
