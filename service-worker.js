
const APP_CACHE = "canalettes-app-v39";
const LANGUAGE_CACHE_PREFIX = "canalettes-lang-";

/*
  RESSOURCES ESSENTIELLES DE L'APPLICATION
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

        const isCanalettesCache =
          name.startsWith("canalettes-");

        const isCurrentAppCache =
          name === APP_CACHE;

        const isLanguageCache =
          name.startsWith(LANGUAGE_CACHE_PREFIX);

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

  try {

    const cacheNames = await caches.keys();

    const languageCaches = cacheNames.filter(name =>
      name.startsWith(LANGUAGE_CACHE_PREFIX)
    );

    for (const cacheName of languageCaches) {

      const cache = await caches.open(cacheName);

      const response = await cache.match(
        request,
        { ignoreSearch: true }
      );

      if (response) {
        return response;
      }

    }

  } catch (error) {

    console.error(
      "Erreur de lecture des caches de langues :",
      error
    );

  }

  return null;

}


/* ==================================================
   RÉPONSE HORS CONNEXION
================================================== */

function reponseHorsConnexion() {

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

    try {

      const appCache = await caches.open(APP_CACHE);

      const appResponse = await appCache.match(
        request,
        { ignoreSearch: true }
      );

      if (appResponse) {
        return appResponse;
      }

    } catch (cacheError) {

      console.error(
        "Erreur de lecture du cache principal :",
        cacheError
      );

    }

    return reponseHorsConnexion();

  }

}


/* ==================================================
   AUTRES RESSOURCES DE L'APPLICATION
================================================== */

async function gererRessourceApplication(request) {

  try {

    const appCache = await caches.open(APP_CACHE);

    const cachedResponse = await appCache.match(
      request,
      { ignoreSearch: true }
    );

    if (cachedResponse) {
      return cachedResponse;
    }

  } catch (error) {

    console.error(
      "Erreur de lecture du cache principal :",
      error
    );

  }

  try {

    return await fetch(request);

  } catch (error) {

    console.warn(
      "Ressource indisponible hors connexion :",
      request.url
    );

    /*
      Si le navigateur demande une page,
      on essaie de fournir la page d'accueil.
    */

    if (request.mode === "navigate") {

      try {

        const appCache = await caches.open(APP_CACHE);

        const accueil = await appCache.match("/");

        if (accueil) {
          return accueil;
        }

        const index = await appCache.match("/index.html");

        if (index) {
          return index;
        }

      } catch (cacheError) {

        console.error(
          "Impossible de retrouver la page d'accueil :",
          cacheError
        );

      }

    }

    return reponseHorsConnexion();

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
    Ne pas intercepter le fichier du Service Worker.
  */

  if (url.pathname.endsWith("/service-worker.js")) {
    return;
  }

  /*
    TEXTES
  */

  if (url.pathname.includes("/textes/")) {

    event.respondWith(
      gererRessourceLangue(request)
    );

    return;
  }

  /*
    AUDIOS
  */

  if (url.pathname.includes("/audios/")) {

    event.respondWith(
      gererRessourceLangue(request)
    );

    return;
  }

  /*
    AUTRES RESSOURCES
  */

  event.respondWith(
    gererRessourceApplication(request)
  );

});
