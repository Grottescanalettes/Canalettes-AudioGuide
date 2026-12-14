
const APP_CACHE = "canalettes-app-v42";
const LANGUAGE_CACHE_PREFIX = "canalettes-lang-";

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


/* RECHERCHE AVEC ADRESSES ALTERNATIVES */

function obtenirAdressesAlternatives(request) {

  const url = new URL(request.url);
  const adresses = [];

  if (url.pathname === "/salles/salle") {

    url.pathname = "/salles/salle.html";
    adresses.push(url.href);

  } else if (url.pathname === "/salles/salle.html") {

    url.pathname = "/salles/salle";
    adresses.push(url.href);

  }

  return adresses;
}


async function rechercherDansCache(cache, request) {

  // Recherche avec l'adresse demandée.

  let response = await cache.match(
    request,
    { ignoreSearch: true }
  );

  if (response) {
    return response;
  }

  // Recherche avec l'adresse alternative.

  const adressesAlternatives =
    obtenirAdressesAlternatives(request);

  for (const adresse of adressesAlternatives) {

    response = await cache.match(
      adresse,
      { ignoreSearch: true }
    );

    if (response) {
      return response;
    }
  }

  return null;
}


/* INSTALLATION */

self.addEventListener("install", event => {

  event.waitUntil(

    caches.open(APP_CACHE).then(async cache => {

      await cache.addAll(FILES_TO_CACHE);

      await self.skipWaiting();

    })

  );

});


/* ACTIVATION */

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


/* RECHERCHE DANS LES CACHES DE LANGUES */

async function trouverDansCachesLangues(request) {

  try {

    const cacheNames = await caches.keys();

    const languageCaches = cacheNames.filter(
      name => name.startsWith(LANGUAGE_CACHE_PREFIX)
    );

    for (const cacheName of languageCaches) {

      const cache = await caches.open(cacheName);

      const response = await rechercherDansCache(
        cache,
        request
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


/* RÉPONSE HORS CONNEXION */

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


/* TEXTES ET AUDIOS */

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

      const appResponse = await rechercherDansCache(
        appCache,
        request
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


/* AUTRES RESSOURCES ET PAGES HTML */

async function gererRessourceApplication(request) {

  /*
    1. Recherche dans le cache principal,
       avec prise en compte des deux adresses.
  */

  try {

    const appCache = await caches.open(APP_CACHE);

    const cachedResponse = await rechercherDansCache(
      appCache,
      request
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


  /*
    2. Pour une page HTML, recherche dans
       les caches propres aux langues.
  */

  if (request.mode === "navigate") {

    const languageResponse =
      await trouverDansCachesLangues(request);

    if (languageResponse) {
      return languageResponse;
    }

  }


  /*
    3. Si la page n'est pas en cache,
       on essaie Internet.
  */

  try {

    const response = await fetch(request);

    return response;

  } catch (error) {

    console.warn(
      "Ressource indisponible hors connexion :",
      request.url
    );

  }


  /*
    4. En dernier recours, retour à l'accueil
       uniquement si la navigation est hors ligne.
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

    } catch (error) {

      console.error(
        "Impossible de retrouver la page d'accueil :",
        error
      );

    }

  }

  return reponseHorsConnexion();

}


/* INTERCEPTION DES REQUÊTES */

self.addEventListener("fetch", event => {

  const request = event.request;

  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    return;
  }

  if (url.pathname.endsWith("/service-worker.js")) {
    return;
  }

  if (url.pathname.includes("/textes/")) {

    event.respondWith(
      gererRessourceLangue(request)
    );

    return;
  }

  if (url.pathname.includes("/audios/")) {

    event.respondWith(
      gererRessourceLangue(request)
    );

    return;
  }

  event.respondWith(
    gererRessourceApplication(request)
  );

});
