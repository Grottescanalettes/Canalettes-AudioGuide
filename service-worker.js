
const APP_CACHE = "canalettes-app-v38";
const LANGUAGE_CACHE_PREFIX = "canalettes-lang-";

/*
  RESSOURCES ESSENTIELLES DE L'APPLICATION

  Les fichiers JSON des autres langues et les audios
  ne sont volontairement pas téléchargés ici.
*/

const FILES_TO_CACHE = [
  "/",
  "/index.html",

  "/style.css",
  "/script.js",
  "/langue.js",
  "/manifest.json",

  "/langues/francais.html",
  "/langues/anglais.html",
  "/langues/espagnol.html",
  "/langues/catalan.html",
  "/langues/allemand.html",
  "/langues/italien.html",
  "/langues/russe.html",

  "/salles/salle.html",

  "/textes/fr.json",

  "/images/icon-192.png",
  "/images/icon-152.png",
  "/images/grotte.jpg"
];


/* ==================================================
   INSTALLATION
================================================== */

self.addEventListener("install", event => {

  event.waitUntil(
    caches.open(APP_CACHE).then(async cache => {
      await cache.addAll(FILES_TO_CACHE);
      await self.skipWaiting();
    })
  );

});


/* ==================================================
   ACTIVATION
================================================== */

self.addEventListener("activate", event => {

  event.waitUntil(

    caches.keys().then(async cacheNames => {

      const oldCaches = cacheNames.filter(name => {

        const isCanalettesCache = name.startsWith("canalettes-");

        const isCurrentAppCache = name === APP_CACHE;

        const isLanguageCache = name.startsWith(
          LANGUAGE_CACHE_PREFIX
        );

        return (
          isCanalettesCache &&
          !isCurrentAppCache &&
          !isLanguageCache
        );

      });

      await Promise.all(
        oldCaches.map(name => caches.delete(name))
      );

      await self.clients.claim();

    })

  );

});


/* ==================================================
   RECHERCHE DANS LES CACHES DE LANGUES
================================================== */

async function trouverDansCachesLangues(request) {

  const cacheNames = await caches.keys();

  const languageCaches = cacheNames.filter(name =>
    name.startsWith(LANGUAGE_CACHE_PREFIX)
  );

  const requestCache = new Request(request.url, {
    method: "GET"
  });

  for (const cacheName of languageCaches) {

    const cache = await caches.open(cacheName);

    const response = await cache.match(
      requestCache,
      { ignoreSearch: true }
    );

    if (response) {
      return response;
    }

  }

  return null;

}


/* ==================================================
   RESSOURCES TEXTES ET AUDIOS
================================================== */

async function gererRessourceLangue(request) {

  try {

    const response = await fetch(request);

    if (response.ok) {
      return response;
    }

    const cachedResponse =
      await trouverDansCachesLangues(request);

    if (cachedResponse) {
      return cachedResponse;
    }

    return response;

  } catch (error) {

    const cachedResponse =
      await trouverDansCachesLangues(request);

    if (cachedResponse) {
      return cachedResponse;
    }

    /*
      Le JSON français est aussi présent dans
      le cache principal pour afficher l'accueil.
    */

    const appCache = await caches.open(APP_CACHE);

    const appResponse = await appCache.match(
      new Request(request.url, { method: "GET" }),
      { ignoreSearch: true }
    );

    if (appResponse) {
      return appResponse;
    }

    return new Response(
      "Cette ressource n'est pas disponible hors connexion.",
      {
        status: 503,
        statusText: "Hors connexion",
        headers: {
          "Content-Type": "text/plain; charset=utf-8"
        }
      }
    );

  }

}


/* ==================================================
   INTERCEPTION DES REQUÊTES
================================================== */

self.addEventListener("fetch", event => {

  const request = event.request;

  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);

  /*
    On ne gère que les ressources du même site.
  */

  if (url.origin !== self.location.origin) {
    return;
  }

  /*
    Ne jamais mettre le service worker lui-même
    en cache.
  */

  if (
    url.pathname.endsWith("/service-worker.js")
  ) {
    event.respondWith(fetch(request));
    return;
  }

  /*
    TEXTES : réseau d'abord, puis caches téléchargés.
  */

  if (
    url.pathname.includes("/textes/")
  ) {
    event.respondWith(
      gererRessourceLangue(request)
    );
    return;
  }

  /*
    AUDIOS : réseau d'abord, puis caches téléchargés.
  */

  if (
    url.pathname.includes("/audios/")
  ) {
    event.respondWith(
      gererRessourceLangue(request)
    );
    return;
  }

  /*
    AUTRES RESSOURCES :
    cache principal d'abord, puis réseau.

    ignoreSearch permet de retrouver les pages
    même si leur URL contient des paramètres.
  */

  event.respondWith(

    (async () => {

      const appCache = await caches.open(APP_CACHE);

      const cachedResponse = await appCache.match(
        request,
        { ignoreSearch: true }
      );

      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(request);

    })()

  );

});
