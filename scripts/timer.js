import {getSessionCookie} from "./util.js";
const sessionFinishedModal = document.getElementById("session-finished-modal");
const gameStarted = document.getElementById("game-started");
const score = document.getElementById("score");
const sessionFinishedModalScore = document.getElementById("session-finished-score");

export const timeHandler = () => {

    let endTime = localStorage.getItem("treasure-hunt-end-time");
    let sessionCookie = getSessionCookie();
    let treasureHuntTime = localStorage.getItem("treasure-hunt-time");
    console.log(endTime, sessionCookie, sessionCookie.value, treasureHuntTime);
    if (sessionCookie && sessionCookie.value && treasureHuntTime){

        if (!endTime) {
            endTime = Date.now() + parseInt(treasureHuntTime);
            // console.log("no end time creating one now");
            // endTime = Date.now() + 5000;
            // console.log(endTime.toUTCString());
            localStorage.setItem("treasure-hunt-end-time", endTime);
        }
        console.log(endTime.toUTCString());
        setInterval(function () {
            let secondsLeft = Math.floor((endTime - Date.now()) / 1000);

            if (secondsLeft <= 0) {
                document.getElementById("time-left").textContent = "Time's up!";
                localStorage.setItem("treasure-hunt-ended", "true");
                sessionFinishedModal.classList.remove("hidden");
                const sessionEndedHeading = document.querySelector("#session-finished-modal h1");
                sessionEndedHeading.textContent = "Times Up :(";
                gameStarted.classList.add("ended");
                score.innerHTML = localStorage.getItem("currentscore");
                sessionFinishedModalScore.innerHTML = `Score: ${localStorage.getItem("currentscore")}`;
                // document.cookie = "treasure-hunt-session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
                // localStorage.removeItem("currentscore");
                // localStorage.removeItem("treasure-hunt-time");
                // localStorage.removeItem("treasure-hunt-end-time");
                // location.href = "leaderboard.html";
                return;
            }

            let minutes = Math.floor(secondsLeft / 60);
            let seconds = secondsLeft % 60;

            if (seconds < 10) {
                seconds = "0" + seconds;
            }

            localStorage.setItem("treasure-hunt-minutes-left", minutes.toString());
            localStorage.setItem("treasure-hunt-seconds-left", seconds.toString());

            document.getElementById("time-left").textContent = "Time: " + minutes + ":" + seconds;
            document.getElementById("timer").style.backgroundColor = "rgba(0, 0, 0, 0.3)";
            document.getElementById("timer").style.border = "3px solid #007bb3";
            document.getElementById("timer").style.borderRadius = "12px";
        }, 1000);
    }else{
        console.log("No session and no treasure hunt time");
    }
}
