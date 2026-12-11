// Generado automáticamente: guarda la app en el teléfono para usarla sin conexión.
const VERSION = "verita-15944311b5";
const ARCHIVOS = [
  "./",
  "./css/app.css",
  "./ejercicios/Band_Pull_Apart/0.jpg",
  "./ejercicios/Band_Pull_Apart/1.jpg",
  "./ejercicios/Barbell_Bench_Press_-_Medium_Grip/0.jpg",
  "./ejercicios/Barbell_Bench_Press_-_Medium_Grip/1.jpg",
  "./ejercicios/Barbell_Glute_Bridge/0.jpg",
  "./ejercicios/Barbell_Glute_Bridge/1.jpg",
  "./ejercicios/Barbell_Incline_Bench_Press_-_Medium_Grip/0.jpg",
  "./ejercicios/Barbell_Incline_Bench_Press_-_Medium_Grip/1.jpg",
  "./ejercicios/Cable_Crossover/0.jpg",
  "./ejercicios/Cable_Crossover/1.jpg",
  "./ejercicios/Dead_Bug/0.jpg",
  "./ejercicios/Dead_Bug/1.jpg",
  "./ejercicios/Dumbbell_Alternate_Bicep_Curl/0.jpg",
  "./ejercicios/Dumbbell_Alternate_Bicep_Curl/1.jpg",
  "./ejercicios/Dumbbell_Flyes/0.jpg",
  "./ejercicios/Dumbbell_Flyes/1.jpg",
  "./ejercicios/Face_Pull/0.jpg",
  "./ejercicios/Face_Pull/1.jpg",
  "./ejercicios/Goblet_Squat/0.jpg",
  "./ejercicios/Goblet_Squat/1.jpg",
  "./ejercicios/Hyperextensions_Back_Extensions/0.jpg",
  "./ejercicios/Hyperextensions_Back_Extensions/1.jpg",
  "./ejercicios/Incline_Push-Up/0.jpg",
  "./ejercicios/Incline_Push-Up/1.jpg",
  "./ejercicios/Leg_Press/0.jpg",
  "./ejercicios/Leg_Press/1.jpg",
  "./ejercicios/Lying_Leg_Curls/0.jpg",
  "./ejercicios/Lying_Leg_Curls/1.jpg",
  "./ejercicios/Lying_T-Bar_Row/0.jpg",
  "./ejercicios/Lying_T-Bar_Row/1.jpg",
  "./ejercicios/Machine_Shoulder_Military_Press/0.jpg",
  "./ejercicios/Machine_Shoulder_Military_Press/1.jpg",
  "./ejercicios/One-Arm_Dumbbell_Row/0.jpg",
  "./ejercicios/One-Arm_Dumbbell_Row/1.jpg",
  "./ejercicios/Pallof_Press/0.jpg",
  "./ejercicios/Pallof_Press/1.jpg",
  "./ejercicios/Plank/0.jpg",
  "./ejercicios/Plank/1.jpg",
  "./ejercicios/Reverse_Machine_Flyes/0.jpg",
  "./ejercicios/Reverse_Machine_Flyes/1.jpg",
  "./ejercicios/Seated_Cable_Rows/0.jpg",
  "./ejercicios/Seated_Cable_Rows/1.jpg",
  "./ejercicios/Seated_Dumbbell_Press/0.jpg",
  "./ejercicios/Seated_Dumbbell_Press/1.jpg",
  "./ejercicios/Side_Bridge/0.jpg",
  "./ejercicios/Side_Bridge/1.jpg",
  "./ejercicios/Side_Lateral_Raise/0.jpg",
  "./ejercicios/Side_Lateral_Raise/1.jpg",
  "./ejercicios/Triceps_Pushdown/0.jpg",
  "./ejercicios/Triceps_Pushdown/1.jpg",
  "./ejercicios/V-Bar_Pulldown/0.jpg",
  "./ejercicios/V-Bar_Pulldown/1.jpg",
  "./ejercicios/Wide-Grip_Lat_Pulldown/0.jpg",
  "./ejercicios/Wide-Grip_Lat_Pulldown/1.jpg",
  "./img/apple-touch-icon.png",
  "./img/favicon.png",
  "./img/icono-192.png",
  "./img/icono-512.png",
  "./img/marca.png",
  "./index.html",
  "./js/app.js",
  "./js/datos.js",
  "./manifest.webmanifest"
];

self.addEventListener("install", (e) => {
  // cache: "reload" evita guardar copias viejas que el navegador tenga en memoria.
  e.waitUntil(
    caches.open(VERSION)
      .then((c) => c.addAll(ARCHIVOS.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request))
  );
});
