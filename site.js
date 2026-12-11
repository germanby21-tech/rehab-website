document.documentElement.classList.add("js");
const menu = document.querySelector(".menu");
const navigation = document.querySelector("#navigation");

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  navigation.dataset.open = String(open);
}

menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.querySelector(".header").addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});

const image = document.querySelector("#campus-image");
if (image) {
    function showFallback() { image.hidden = true; }
    image.addEventListener("error", showFallback);
    if (image.complete && !image.naturalWidth) showFallback();
}
const readable = document.querySelector("#readable");
readable.addEventListener("click", () => {
  const enabled = document.documentElement.classList.toggle("readable");
  readable.setAttribute("aria-pressed", String(enabled));
  readable.textContent = enabled ? "Обычный текст" : "Крупный текст";
});


const map = document.querySelector(".grounds-map");
if (map) {
  const points = [...map.querySelectorAll(".map-point")];
  const places = [...document.querySelectorAll(".map-place")];
  function showPlace(id) {
    const place = places.find((item) => item.id === id);
    if (!place) return;
    places.forEach((item) => { item.open = item === place; });
    points.forEach((point) => point.setAttribute("aria-current", String(point.hash === "#" + id)));
  }
  function showHash() {
    showPlace(location.hash.slice(1) || places[0].id);
  }
  window.addEventListener("hashchange", showHash);
  showHash();
  points.forEach((point) => point.addEventListener("click", () => showPlace(point.hash.slice(1))));
  places.forEach((place) => place.addEventListener("toggle", () => {
    if (place.open) showPlace(place.id);
    else points.find((point) => point.hash === "#" + place.id).setAttribute("aria-current", "false");
  }));
}

if (document.querySelector(".home-sections")) {
  const legacyPages = {
    campus: "territory", program: "program", day: "program", team: "program", family: "family",
    pricing: "contacts", visit: "contacts", consultation: "contacts", booking: "contacts", documents: "contacts"
  };
  const redirectOldLink = () => {
    const page = legacyPages[location.hash.slice(1)];
    if (typeof page === "string") location.replace(page + ".html" + location.hash);
  };
  window.addEventListener("hashchange", redirectOldLink);
  redirectOldLink();
}
