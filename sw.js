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

  // Tangkap gambar yang dibagikan dari menu Bagikan (Share) Android
  if (event.request.method === "POST" && url.searchParams.has("share-target")) {
    event.respondWith(
      (async function () {
        try {
          var formData = await event.request.formData();
          var file = formData.get("image");
          if (file) {
            var cache = await caches.open(SHARE_CACHE);
            await cache.put(
              "/shared-receipt-image",
              new Response(file, {
                headers: { "Content-Type": file.type || "image/jpeg" }
              })
            );
          }
        } catch (err) {
          // Tetap alihkan ke aplikasi utama meski gagal menyimpan cache
        }
        return Response.redirect("./?shared=1", 303);
      })()
    );
  }
});