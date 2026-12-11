const cacheName = "huntzilla-app";
const filesToCache = [
    'index.html',
    'app.html',
    "heuristicEvaluation.html",
    "HTML-Structure-Template.html",
    "leaderboard.html",
    "LeaderboardTest.html",
    "navbar-template.html",
    "notes.html",
    "question.html",
    "question-unit-test.html",
    "references.html",
    "scoretest.html",
    "test.html",
    "UnitTesting.html",
    "UserAcceptance.html",
    "Stories/Ali-Adnan-Story.html",
    "Stories/Andreas-Sotiriou-Story.html",
    "Stories/Andreas-Williiam-Stavri-Story.html",
    "Stories/Emmanuel-Nwajei-Story.html",
    "Stories/Jeffers-Oneil-Aburime-Story.html",
    "css/app.css",
    "css/index.css",
    "css/leaderboard.css",
    "css/navbar-template.css",
    "css/notes.css",
    "css/question.css",
    "css/reference.css",
    "css/shrek.css",
    "css/stories.css",
    "css/Template.css",
    "css/test.css",
    "css/user-acceptance.css",
    "media/blue-yellow.jpg",
    "media/blue_two",
    "media/heuristics.png",
    "media/jingle.mp3",
    "media/logo.png",
    "media/logo2.png",
    "media/logo2.webp",
    "media/map_x.png",
    "media/navigation_background_1.jpg",
    "media/navigation_background_2.avif",
    "media/navigation_background_2.jpg",
    "media/new-effect.mp3",
    "media/sky_ground.png",
    "media/Teal Pixel City Banner with Yellow Streaks.png",
    "media/try100.png",
    "scripts/app.js",
    "scripts/index.js",
    "scripts/instascan.min.js",
    "scripts/leaderboard.js",
    "scripts/leaderboard_test.js",
    "scripts/question.js",
    "scripts/question-test.js",
    "scripts/score-test.js",
    "scripts/timer.js",
    "scripts/util.js",
    "media/google-analytics-1.png",
    "media/google-analytics-2.png"
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(cacheName).then((cache) => {
            return cache.addAll(filesToCache);
        })
    );
});
self.addEventListener("fetch", (event) => {
    event.respondWith(
        caches.match(event.request).then((response) => {
            return response || fetch(event.request);
        })
    );
});