// Service Worker untuk Kasir Struk PWA & Web Share Target
const SHARE_CACHE = "kasir-share-cache";

self.addEventListener("install", function () {
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", function (event) {
  var url = new URL(event.request.url);

  // Tangkap gambar atau teks yang dibagikan dari menu Bagikan (Share) Android
  if (event.request.method === "POST" && url.searchParams.has("share-target")) {
    event.respondWith(
      (async function () {
        try {
          var formData = await event.request.formData();
          var cache = await caches.open(SHARE_CACHE);
          var file = formData.get("image");
          var sharedText = [
            formData.get("title"),
            formData.get("text"),
            formData.get("url")
          ].filter(Boolean).join("\n").trim();

          if (file && file.size > 0) {
            await cache.put(
              "/shared-receipt-image",
              new Response(file, {
                headers: { "Content-Type": file.type || "image/jpeg" }
              })
            );
          } else if (sharedText) {
            await cache.put(
              "/shared-receipt-text",
              new Response(sharedText, {
                headers: { "Content-Type": "text/plain; charset=utf-8" }
              })
            );
          }
        } catch (err) {
          // Tetap lanjutkan pengalihan meski cache gagal
        }
        var redirectUrl = new URL("./?shared=1", self.location.href).href;
        return Response.redirect(redirectUrl, 303);
      })()
    );
    return;
  }

  // Biarkan permintaan GET berjalan normal lewat jaringan
  if (event.request.method === "GET") {
    event.respondWith(fetch(event.request));
  }
});