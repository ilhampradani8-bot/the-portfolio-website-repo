/**
 * Cloudflare Pages Middleware
 * Routes:
 * - admin.ilhampradani.me & /admin -> /admin-portfolio.html
 * - tryout.ilhampradani.me & /tryout -> /tryout/index.html
 */

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const hostname = url.hostname.toLowerCase();

  // 0. Pass-through all API requests directly to Pages Functions backend
  if (url.pathname.startsWith("/api/")) {
    return context.next();
  }

  // 1. If accessed via tryout subdomain (e.g. tryout.ilhampradani.me)
  if (hostname.startsWith("tryout.")) {
    if (url.pathname === "/" || url.pathname === "") {
      url.pathname = "/tryout/index.html";
      return context.env.ASSETS.fetch(url);
    }
    // Clean URL for sumber / pustaka PDF
    if (url.pathname === "/sumber" || url.pathname === "/sumber/" || url.pathname === "/pustaka" || url.pathname === "/pustaka/") {
      url.pathname = "/tryout/sumber.html";
      return context.env.ASSETS.fetch(url);
    }
    // Clean URLs for tabs without #
    const cleanTabs = ["/simulasi", "/peringkat", "/riwayat", "/analitik", "/pengaturan", "/konfirmasi", "/hasil"];
    if (cleanTabs.includes(url.pathname) || cleanTabs.some(t => url.pathname === t + "/")) {
      url.pathname = "/tryout/index.html";
      return context.env.ASSETS.fetch(url);
    }

    // If relative assets accessed from root on tryout subdomain
    if (!url.pathname.startsWith("/tryout/")) {
      url.pathname = "/tryout" + url.pathname;
      return context.env.ASSETS.fetch(url);
    }
  }

  // 2. Direct clean URL alias: /tryout or /tryout/
  if (url.pathname === "/tryout" || url.pathname === "/tryout/") {
    url.pathname = "/tryout/index.html";
    return context.env.ASSETS.fetch(url);
  }
  if (url.pathname === "/tryout/sumber" || url.pathname === "/tryout/sumber/" || url.pathname === "/tryout/pustaka") {
    url.pathname = "/tryout/sumber.html";
    return context.env.ASSETS.fetch(url);
  }

  // 3. If accessed via admin subdomain (e.g. admin.ilhampradani.me)
  if (hostname.startsWith("admin.")) {
    // If root or /admin, rewrite directly to /admin-portfolio.html
    if (url.pathname === "/" || url.pathname === "" || url.pathname === "/admin" || url.pathname === "/admin/") {
      url.pathname = "/admin-portfolio.html";
      return context.env.ASSETS.fetch(url);
    }
  }

  // 4. Direct clean URL alias: /admin or /admin/
  if (url.pathname === "/admin" || url.pathname === "/admin/") {
    url.pathname = "/admin-portfolio.html";
    return context.env.ASSETS.fetch(url);
  }

  // 5. Amazon Book Direct Redirects (Optimized for Instagram Bio / Story without 3rd-party shortener issues)
  const AMAZON_BOOK_URL = "https://a.co/d/0hJJ36Rg";
  const directAmzPaths = [
    "/amazon", "/amazon/",
    "/amz", "/amz/",
    "/kindle", "/kindle/",
    "/buy", "/buy/",
    "/book", "/book/",
    "/ig", "/ig/",
    "/ig/buku", "/ig/buku/",
    "/buku/buy", "/buku/buy/",
    "/buku/amazon", "/buku/amazon/"
  ];
  if (directAmzPaths.includes(url.pathname.toLowerCase())) {
    return Response.redirect(AMAZON_BOOK_URL, 302);
  }

  // If visiting /buku or /ebook with parameter like ?buy=1 or ?go=amazon or ?amz=1
  if ((url.pathname === "/buku" || url.pathname === "/buku/" || url.pathname === "/ebook" || url.pathname === "/ebook/") &&
      (url.searchParams.has("buy") || url.searchParams.has("amazon") || url.searchParams.has("go") || url.searchParams.has("amz"))) {
    return Response.redirect(AMAZON_BOOK_URL, 302);
  }

  // 6. Direct clean URL alias: /ebook -> /buku
  if (url.pathname === "/ebook" || url.pathname === "/ebook/") {
    url.pathname = "/buku";
    return context.env.ASSETS.fetch(url);
  }

  return context.next();
}

