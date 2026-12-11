/** Where the Azim API listens. Read by the server only; rewrites fix it when the app is built. */
export const apiUrl = () => (process.env.API_URL || "http://127.0.0.1:4000").replace(/\/+$/, "");

/** This store's public address, for absolute links. Read by the server only. */
export const siteUrl = () => (process.env.SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
