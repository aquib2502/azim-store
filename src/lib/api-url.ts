/** Where the Azim API listens. Read by the server only; rewrites fix it when the app is built. */
export const apiUrl = () => (process.env.API_URL || "http://127.0.0.1:4000").replace(/\/+$/, "");
