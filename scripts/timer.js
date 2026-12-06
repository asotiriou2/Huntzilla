let endTime = localStorage.getItem("treasure-hunt-end-time");

if (!endTime) {
    endTime = Date.now() + 30 * 60 * 1000;
    localStorage.setItem("treasure-hunt-end-time", endTime);
}

setInterval(function () {
    let secondsLeft = Math.floor((endTime - Date.now()) / 1000);

    if (secondsLeft <= 0) {
        document.getElementById("time-left").textContent = "Time's up!";
        return;
    }

    let minutes = Math.floor(secondsLeft / 60);
    let seconds = secondsLeft % 60;

    if (seconds < 10) {
        seconds = "0" + seconds;
    }

    document.getElementById("time-left").textContent = minutes + ":" + seconds;
}, 1000);