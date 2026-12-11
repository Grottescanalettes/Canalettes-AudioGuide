
/* ==================================================
   MÉMORISATION DE LA LANGUE
================================================== */

function choisirLangue(langue) {
    localStorage.setItem("langue", langue);
}


/* ==================================================
   CONFIGURATION DES TÉLÉCHARGEMENTS
================================================== */

const PREFIXE_CACHE_LANGUE = "canalettes-lang-";

const TRADUCTIONS_TELECHARGEMENT = {

    fr: {
        titre: "Télécharger cette langue",
        description: "Conservez les textes et les audios disponibles pour visiter les grottes hors connexion.",
        bouton: "Télécharger cette langue",
        supprimer: "Supprimer le téléchargement",
        pret: "Prêt à être téléchargé",
        enCours: "Téléchargement en cours...",
        termine: "Téléchargement terminé. Cette langue est disponible hors connexion.",
        deja: "Cette langue est disponible hors connexion.",
        suppression: "Téléchargement supprimé.",
        erreur: "Le téléchargement a échoué. Vérifiez votre connexion et réessayez.",
        horsLigne: "Une connexion Internet est nécessaire pour télécharger cette langue.",
        fichiers: "Fichiers traités",
        audioManquant: "Certains audios ne sont pas disponibles sur le serveur."
    },

    en: {
        titre: "Download this language",
        description: "Save the available texts and audio files to visit the caves offline.",
        bouton: "Download this language",
        supprimer: "Delete download",
        pret: "Ready to download",
        enCours: "Downloading...",
        termine: "Download complete. This language is available offline.",
        deja: "This language is available offline.",
        suppression: "Download deleted.",
        erreur: "Download failed. Check your connection and try again.",
        horsLigne: "An Internet connection is required to download this language.",
        fichiers: "Files processed",
        audioManquant: "Some audio files are unavailable on the server."
    },

    es: {
        titre: "Descargar este idioma",
        description: "Guarde los textos y audios disponibles para visitar las cuevas sin conexión.",
        bouton: "Descargar este idioma",
        supprimer: "Eliminar descarga",
        pret: "Listo para descargar",
        enCours: "Descargando...",
        termine: "Descarga completada. Este idioma está disponible sin conexión.",
        deja: "Este idioma está disponible sin conexión.",
        suppression: "Descarga eliminada.",
        erreur: "La descarga ha fallado. Compruebe su conexión e inténtelo de nuevo.",
        horsLigne: "Se necesita conexión a Internet para descargar este idioma.",
        fichiers: "Archivos procesados",
        audioManquant: "Algunos archivos de audio no están disponibles en el servidor."
    },

    ca: {
        titre: "Descarregar aquesta llengua",
        description: "Deseu els textos i els àudios disponibles per visitar les coves sense connexió.",
        bouton: "Descarregar aquesta llengua",
        supprimer: "Suprimir la descàrrega",
        pret: "A punt per descarregar",
        enCours: "S'està descarregant...",
        termine: "Descàrrega completada. Aquesta llengua està disponible sense connexió.",
        deja: "Aquesta llengua està disponible sense connexió.",
        suppression: "Descàrrega suprimida.",
        erreur: "La descàrrega ha fallat. Comproveu la connexió i torneu-ho a provar.",
        horsLigne: "Cal una connexió a Internet per descarregar aquesta llengua.",
        fichiers: "Fitxers processats",
        audioManquant: "Alguns fitxers d'àudio no estan disponibles al servidor."
    },

    de: {
        titre: "Diese Sprache herunterladen",
        description: "Speichern Sie die verfügbaren Texte und Audiodateien für einen Besuch ohne Internetverbindung.",
        bouton: "Diese Sprache herunterladen",
        supprimer: "Download löschen",
        pret: "Bereit zum Herunterladen",
        enCours: "Download läuft...",
        termine: "Download abgeschlossen. Diese Sprache ist offline verfügbar.",
        deja: "Diese Sprache ist offline verfügbar.",
        suppression: "Download gelöscht.",
        erreur: "Download fehlgeschlagen. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.",
        horsLigne: "Zum Herunterladen dieser Sprache ist eine Internetverbindung erforderlich.",
        fichiers: "Verarbeitete Dateien",
        audioManquant: "Einige Audiodateien sind auf dem Server nicht verfügbar."
    },

    it: {
        titre: "Scarica questa lingua",
        description: "Salva i testi e gli audio disponibili per visitare le grotte senza connessione.",
        bouton: "Scarica questa lingua",
        supprimer: "Elimina il download",
        pret: "Pronto per il download",
        enCours: "Download in corso...",
        termine: "Download completato. Questa lingua è disponibile offline.",
        deja: "Questa lingua è disponibile offline.",
        suppression: "Download eliminato.",
        erreur: "Download non riuscito. Controlla la connessione e riprova.",
        horsLigne: "È necessaria una connessione Internet per scaricare questa lingua.",
        fichiers: "File elaborati",
        audioManquant: "Alcuni file audio non sono disponibili sul server."
    },

    ru: {
        titre: "Скачать этот язык",
        description: "Сохраните доступные тексты и аудиозаписи для посещения пещер без подключения к интернету.",
        bouton: "Скачать этот язык",
        supprimer: "Удалить загрузку",
        pret: "Готово к загрузке",
        enCours: "Загрузка...",
        termine: "Загрузка завершена. Этот язык доступен без подключения к интернету.",
        deja: "Этот язык доступен без подключения к интернету.",
        suppression: "Загрузка удалена.",
        erreur: "Не удалось выполнить загрузку. Проверьте подключение и повторите попытку.",
        horsLigne: "Для загрузки этого языка необходимо подключение к интернету.",
        fichiers: "Обработано файлов",
        audioManquant: "Некоторые аудиофайлы недоступны на сервере."
    }

};


/* ==================================================
   OUTILS
================================================== */

function formaterTaille(octets) {

    if (octets < 1024) {
        return octets + " o";
    }

    if (octets < 1024 * 1024) {
        return (octets / 1024).toFixed(1) + " Ko";
    }

    return (octets / (1024 * 1024)).toFixed(1) + " Mo";
}


function obtenirNomCache(langue) {
    return PREFIXE_CACHE_LANGUE + langue;
}


async function telechargementEstTermine(langue) {

    const nomCache = obtenirNomCache(langue);

    const cacheExiste = await caches.has(nomCache);

    if (!cacheExiste) {
        return false;
    }

    const cache = await caches.open(nomCache);

    const marqueur = await cache.match(
        "/__canalettes_download_complete__"
    );

    return Boolean(marqueur);
}


/* ==================================================
   CRÉATION DE L'INTERFACE
================================================== */

async function initialiserTelechargementLangue(langue) {

    const traductions = TRADUCTIONS_TELECHARGEMENT[langue];

    if (!traductions) {
        return;
    }

    const listeEtapes = document.querySelector(".languages");

    if (!listeEtapes) {
        return;
    }

    if (document.getElementById("bloc-telechargement")) {
        return;
    }

    const bloc = document.createElement("div");

    bloc.id = "bloc-telechargement";

    bloc.style.cssText = `
        margin: 20px auto;
        padding: 18px;
        max-width: 520px;
        background: rgba(0,0,0,0.55);
        border: 1px solid rgba(200,169,107,0.7);
        border-radius: 12px;
        color: white;
        text-align: center;
        box-sizing: border-box;
    `;

    const titre = document.createElement("h3");
    titre.textContent = traductions.titre;

    const description = document.createElement("p");
    description.textContent = traductions.description;

    const bouton = document.createElement("button");

    bouton.type = "button";
    bouton.style.cssText = `
        padding: 12px 20px;
        margin: 10px 0;
        border: 0;
        border-radius: 7px;
        background: #c8a96b;
        color: #241d14;
        font-size: 15px;
        font-weight: bold;
        cursor: pointer;
    `;

    const statut = document.createElement("p");
    statut.setAttribute("aria-live", "polite");

    const progression = document.createElement("progress");

    progression.max = 100;
    progression.value = 0;
    progression.style.cssText = `
        width: 100%;
        height: 12px;
        display: none;
        margin: 12px 0;
        accent-color: #c8a96b;
    `;

    const details = document.createElement("p");

    details.style.fontSize = "13px";

    bloc.append(
        titre,
        description,
        bouton,
        progression,
        statut,
        details
    );

    listeEtapes.parentNode.insertBefore(bloc, listeEtapes);

    let telechargementEnCours = false;


    /* ----------------------------------------------
       MISE À JOUR DE L'INTERFACE
    ---------------------------------------------- */

    async function actualiserEtat() {

        const termine = await telechargementEstTermine(langue);

        if (termine) {

            bouton.textContent = traductions.supprimer;
            bouton.disabled = false;
            progression.style.display = "none";
            statut.textContent = traductions.deja;

        } else {

            bouton.textContent = traductions.bouton;
            bouton.disabled = false;
            statut.textContent = traductions.pret;

        }

    }


    /* ----------------------------------------------
       TÉLÉCHARGEMENT D'UN FICHIER
    ---------------------------------------------- */

    async function telechargerFichier(cache, url, obligatoire) {

        const adresse = new URL(url, window.location.origin);

        if (adresse.origin !== window.location.origin) {
            throw new Error("Adresse de fichier externe refusée.");
        }

        const requete = new Request(adresse.href, {
            method: "GET",
            cache: "no-store"
        });

        const reponse = await fetch(requete);

        if (reponse.status === 404 && !obligatoire) {
            return {
                telecharge: false,
                taille: 0
            };
        }

        if (!reponse.ok) {
            throw new Error("Fichier indisponible : " + adresse.pathname);
        }

        const taille = Number(
            reponse.headers.get("content-length")
        ) || 0;

        await cache.put(
            new Request(adresse.href),
            reponse.clone()
        );

        return {
            telecharge: true,
            taille: taille
        };

    }


    /* ----------------------------------------------
       TÉLÉCHARGEMENT D'UNE LANGUE
    ---------------------------------------------- */

    async function lancerTelechargement() {

        if (!navigator.onLine) {
            statut.textContent = traductions.horsLigne;
            return;
        }

        telechargementEnCours = true;
        bouton.disabled = true;
        bouton.textContent = traductions.enCours;

        progression.style.display = "block";
        progression.value = 0;

        statut.textContent = traductions.enCours;
        details.textContent = "";

        const nomCache = obtenirNomCache(langue);

        try {

            /*
              On repart d'un cache propre pour éviter
              de conserver un téléchargement incomplet.
            */

            await caches.delete(nomCache);

            const cache = await caches.open(nomCache);

            const urlJSON = "/textes/" + langue + ".json";

            /*
              On mémorise également la page HTML
              de la langue actuellement affichée.
            */

            const urlPageLangue = window.location.pathname;

            const resultatJSON = await telechargerFichier(
                cache,
                urlJSON,
                true
            );

            if (!resultatJSON.telecharge) {
                throw new Error("JSON de langue indisponible.");
            }

            const reponseJSON = await cache.match(urlJSON);

            const donnees = await reponseJSON.json();

            if (
                !donnees.salles ||
                typeof donnees.salles !== "object"
            ) {
                throw new Error("Structure JSON invalide.");
            }

            /*
              On récupère les audios déclarés dans
              le JSON. Les étapes sans audio sont ignorées.
            */

            const audios = [];

            Object.values(donnees.salles).forEach(salle => {

                if (
                    salle &&
                    typeof salle.audio === "string" &&
                    salle.audio.trim() !== ""
                ) {
                    audios.push(salle.audio);
                }

            });

            const audiosUniques = [...new Set(audios)];

            const fichiers = [
                urlJSON,
                urlPageLangue,
                ...audiosUniques
            ];

            let fichiersTraites = 1;
            let tailleTotale = resultatJSON.taille;
            let audiosIndisponibles = 0;

            progression.value =
                (fichiersTraites / fichiers.length) * 100;

            details.textContent =
                traductions.fichiers + " : " +
                fichiersTraites + " / " + fichiers.length +
                " — " + formaterTaille(tailleTotale);


            /*
              On télécharge la page HTML du parcours.
              Elle est obligatoire pour utiliser la langue
              hors connexion.
            */

            const resultatPage = await telechargerFichier(
                cache,
                urlPageLangue,
                true
            );

            if (!resultatPage.telecharge) {
                throw new Error("Page HTML de langue indisponible.");
            }

            tailleTotale += resultatPage.taille;
            fichiersTraites++;

            progression.value =
                (fichiersTraites / fichiers.length) * 100;

            details.textContent =
                traductions.fichiers + " : " +
                fichiersTraites + " / " + fichiers.length +
                " — " + formaterTaille(tailleTotale);


            /*
              Téléchargement des audios disponibles.
              Les audios absents du serveur sont ignorés.
            */

            for (const audio of audiosUniques) {

                const resultat = await telechargerFichier(
                    cache,
                    audio,
                    false
                );

                if (resultat.telecharge) {
                    tailleTotale += resultat.taille;
                } else {
                    audiosIndisponibles++;
                }

                fichiersTraites++;

                progression.value =
                    (fichiersTraites / fichiers.length) * 100;

                details.textContent =
                    traductions.fichiers + " : " +
                    fichiersTraites + " / " + fichiers.length +
                    " — " + formaterTaille(tailleTotale);

            }


            /*
              Le marqueur est ajouté uniquement lorsque
              le téléchargement des ressources est terminé.
            */

            await cache.put(
                "/__canalettes_download_complete__",
                new Response(
                    JSON.stringify({
                        langue: langue,
                        date: new Date().toISOString(),
                        fichiers: fichiersTraites,
                        taille: tailleTotale
                    }),
                    {
                        headers: {
                            "Content-Type": "application/json"
                        }
                    }
                )
            );

            statut.textContent = traductions.termine;

            if (audiosIndisponibles > 0) {
                statut.textContent += " " + traductions.audioManquant;
            }

            details.textContent +=
                " — " + formaterTaille(tailleTotale);

            progression.value = 100;

        } catch (erreur) {

            await caches.delete(nomCache);

            console.error(
                "Erreur de téléchargement :",
                erreur
            );

            statut.textContent = traductions.erreur;

            details.textContent = "";

            progression.value = 0;

        } finally {

            telechargementEnCours = false;

            bouton.disabled = false;

            await actualiserEtat();

        }

    }


    /* ----------------------------------------------
       SUPPRESSION D'UNE LANGUE
    ---------------------------------------------- */

    async function supprimerTelechargement() {

        if (telechargementEnCours) {
            return;
        }

        bouton.disabled = true;

        await caches.delete(
            obtenirNomCache(langue)
        );

        statut.textContent = traductions.suppression;
        details.textContent = "";

        progression.value = 0;
        progression.style.display = "none";

        await actualiserEtat();

    }


    /* ----------------------------------------------
       ACTION DU BOUTON
    ---------------------------------------------- */

    bouton.addEventListener("click", async () => {

        if (telechargementEnCours) {
            return;
        }

        const termine = await telechargementEstTermine(langue);

        if (termine) {
            await supprimerTelechargement();
        } else {
            await lancerTelechargement();
        }

    });


    await actualiserEtat();

}
