// map.html - where you are + places you've been

// cuts it to 5 decimals so its not super long (thats about 1 metre anyway)
function shortCoord(n) {
  let negative = n < 0;
  if (negative) n = -n;
  let text = "" + roundNumber(n * 100000) / 100000;
  if (negative) text = "-" + text;
  return text;
}

function mapsAddress(lat, lng) {
  return "https://www.google.com/maps?q=" + lat + "," + lng;
}

function showPlace(position) {
  byId("coords").innerText = shortCoord(position.lat) + ", " + shortCoord(position.lng);
  byId("place-time").innerText = "Updated at " + formatTime(new Date().getTime());
  byId("maps-link").setAttribute("href", mapsAddress(position.lat, position.lng));
  show("maps-link");
  showTrail();
}

// the button, only works if location is allowed
function findMe() {
  if (!locationSupported()) {
    byId("coords").innerText = "This device can't share its location.";
    return;
  }
  byId("coords").innerText = "Finding you…";
  updateLocation(showPlace);
  setTimeout(function () {
    if (byId("coords").innerText === "Finding you…") {
      byId("coords").innerText = "Location is off. Turn it on for this site in your browser settings.";
    }
  }, 10000);
}

// last 10, newest first
function showTrail() {
  let trail = getTrail();
  let list = byId("trail");
  list.innerHTML = "";
  if (trail.length === 0) return;
  hide("trail-empty");
  let shown = 0;
  for (let i = trail.length - 1; i >= 0 && shown < 10; i--) {
    let point = trail[i];
    let item = makeEl("li", "", formatTime(point.t) + " · ");
    let link = makeEl("a", "text-link", shortCoord(point.lat) + ", " + shortCoord(point.lng));
    link.setAttribute("href", mapsAddress(point.lat, point.lng));
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener");
    item.appendChild(link);
    list.appendChild(item);
    shown++;
  }
}

if (!getCurrentHunt()) {
  openPage("app.html");
} else {
  startHeader(function () {
    openPage("question.html");
  });
  showTrail();
  findMe();
}
