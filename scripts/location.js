// location stuff
// the api only wants it every 30s at most, so we send it every 2 mins to be safe

let lastPosition = null;
let locationTimer = null;

// does this browser even have location
function locationSupported() {
  if (navigator.geolocation) {
    return true;
  }
  return false;
}

// gets the position, saves it for the map page, sends it to the server,
// and then runs whenDone (if theres one). if location is blocked nothing happens at all
function updateLocation(whenDone) {
  if (!locationSupported()) return;
  navigator.geolocation.getCurrentPosition(function (position) {
    lastPosition = { lat: position.coords.latitude, lng: position.coords.longitude };
    setLocationOn(true);
    addTrailPoint(lastPosition.lat, lastPosition.lng);
    let session = getSession();
    if (session) {
      sendLocation(session, lastPosition.lat, lastPosition.lng).then(function () {
        if (whenDone) whenDone(lastPosition);
      });
    } else if (whenDone) {
      whenDone(lastPosition);
    }
  });
}

function startLocationUpdates() {
  if (locationTimer) return;
  locationTimer = setInterval(function () {
    updateLocation(null);
  }, 120000);
}

function stopLocationUpdates() {
  clearInterval(locationTimer);
  locationTimer = null;
}
