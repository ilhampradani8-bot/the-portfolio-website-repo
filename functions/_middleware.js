/**
 * Cloudflare Pages Middleware
 * Routes:
 * - admin.ilhampradani.me & /admin -> /admin-portfolio.html
 * - tryout.ilhampradani.me & /tryout -> /tryout/index.html
 */

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const hostname = url.hostname.toLowerCase();

  // 0a. Canonical host enforcement: 301 redirect www -> apex domain
  if (hostname === "www.ilhampradani.me") {
    return Response.redirect(`https://ilhampradani.me${url.pathname}${url.search}`, 301);
  }

  // 0b. Serve MTA-STS policy for ImprovMX
  if (url.pathname === "/.well-known/mta-sts.txt") {
    const mtaStsPolicy = [
      "version: STSv1",
      "mode: enforce",
      "mx: mx1.improvmx.com",
      "mx: mx2.improvmx.com",
      "max_age: 604800"
    ].join("\n") + "\n";
    return new Response(mtaStsPolicy, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=3600"
      }
    });
  }

  // 0b. Pass-through all API requests directly to Pages Functions backend
  if (url.pathname.startsWith("/api/")) {
    return context.next();
  }

  // 1. Redirect clean URL alias /tryout or /tryout/* to standalone subdomain tryout.ilhampradani.me
  if (url.pathname === "/tryout" || url.pathname.startsWith("/tryout/")) {
    const targetSubPath = url.pathname.replace(/^\/tryout\/?/, "/");
    return Response.redirect(`https://tryout.ilhampradani.me${targetSubPath}${url.search}`, 301);
  }

  // 2. If accessed via admin subdomain (e.g. admin.ilhampradani.me)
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

  const response = await context.next();
  if (!response.headers.has("Last-Modified") && !response.headers.has("ETag")) {
    const newHeaders = new Headers(response.headers);
    newHeaders.set("Last-Modified", "Tue, 15 Dec 2026 03:25:00 GMT");
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: newHeaders
    });
  }
  return response;
}

