/**
 * Runs once when the server starts, not during the build. Without SITE_URL a live shop would put
 * localhost links in its canonical addresses and in customers' WhatsApp messages.
 */
export function register() {
  // The runtime test also keeps process.exit out of the Edge build.
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.NODE_ENV === "production" && !process.env.SITE_URL) {
    console.error("SITE_URL is not set. Set it to this shop's public address, for example https://www.example.com");
    // Throwing is only logged by Next, which then goes on listening.
    process.exit(1);
  }
}
