/** Cloudflare Worker: serve the website directory through Workers Static Assets.
 * Bind the static-assets directory "website/" as ASSETS.
 */
export default {
  fetch(request, env) {
    return env.ASSETS.fetch(request);
  }
};
