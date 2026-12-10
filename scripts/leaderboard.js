import {fetchAvailableTreasureHunts, getSessionCookie, API_URL, getPlayerScore, musicHandler, hamburgerButtonHandler, hoursToMilliseconds} from "./util.js";
const table = document.getElementById("leaderboard-table");
const treasureHuntContainer = document.getElementById("treasure-hunts");
const leaderboardHeading = document.querySelector("#leaderboard > h3");
const playerRank = document.getElementById("player-rank");
const leaderboardScore = document.getElementById("leaderboard_score");

//If there is an available session load the leaderboard
//Otherwise show treasure hunts for the user to pick
const session = getSessionCookie();
let leaderboardData = "";
let playerScore =  {
    player: "",
    score: -1,
    completionTime: "",
    rank: -1,
    isEmpty(){
       return (!this.player && this.score === -1 && !this.completionTime && this.rank === -1);
    }
};

const buildTable = (leaderboard) => {
    const thead = document.createElement("thead");
    const tbody = document.createElement("tbody");
    const trow = document.createElement("tr");

    for (const key of Object.keys(leaderboard[0])){
        const td = document.createElement("td");
        td.innerText = key;
        trow.appendChild(td);
    }
    thead.appendChild(trow);
    table.appendChild(thead);
    console.log(leaderboard.length);
    const leaderboardLength = (leaderboard.length >= 100) ? 100 : leaderboard.length;
    for (let i=0; i<leaderboardLength; i++) {
        const brow = document.createElement("tr");
        for (let j=0; j<Object.values(leaderboard[i]).length; j++){
            const td = document.createElement("td");
            const rank = document.createElement("span");
            const column = document.createElement("span");

            if (j === 0){
                td.classList.add("player");
                if (i === 0){
                    rank.classList.add("first");
                }else if (i === 1){
                    rank.classList.add("second");
                }else if (i === 2){
                    rank.classList.add("third");
                }
                rank.innerText = (i+1).toString();
                td.appendChild(rank);
                if (Object.values(leaderboard[i])[j].toString().length > 20){
                    column.innerText = Object.values(leaderboard[i])[j].toString().substring(0, 20);
                }else{
                    column.innerText = `${Object.values(leaderboard[i])[j]}`;
                }
                td.appendChild(column);
            }else if (j === Object.values(leaderboard[i]).length - 1){
                rank.innerText = new Date(Object.values(leaderboard[i])[j] + hoursToMilliseconds(2)).toUTCString().replace("GMT", "");
                td.appendChild(rank);
            }else{
                column.innerText = `${Object.values(leaderboard[i])[j]}`;
                td.appendChild(column);
            }
            brow.appendChild(td);
        }
        tbody.appendChild(brow);
    }
    table.appendChild(tbody);
}
hamburgerButtonHandler();
if (session && session.key && session.value){
    fetch(`${API_URL}/leaderboard?session=${session.value}&sorted`)
        .then(res => res.json())
        .then(data => {
            leaderboardData = data;
            console.log(leaderboardData);
            console.log(Object.keys(leaderboardData.leaderboard[0]));
            buildTable(leaderboardData.leaderboard);
            leaderboardScore.style.display = "block";
            table.ariaHidden = "false";
            leaderboardHeading.ariaHidden = "false";
            getPlayerScore(session.value)
                .then(data => {
                    playerScore.player = data.player;
                    for (let i=0; i<leaderboardData.leaderboard.length; i++){
                        console.log(leaderboardData.leaderboard[i]);
                        if (leaderboardData.leaderboard[i].player === playerScore.player){
                            playerScore.score = leaderboardData.leaderboard[i].score;
                            playerScore.completionTime = leaderboardData.leaderboard[i].completionTime;
                            playerScore.rank = i+1;
                        }
                    }

                    if (!playerScore.isEmpty()){
                        const bubble = document.createElement("div");
                        bubble.classList.add("bubble");
                        console.log(playerScore);
                        playerRank.ariaHidden = "false";
                        const rankContainer = document.createElement("div");
                        rankContainer.innerHTML = `<span>${playerScore.rank}</span><span>${playerScore.player}</span>`;
                        rankContainer.className = "player";
                        bubble.appendChild(rankContainer);
                        const scoreContainer = document.createElement("div");
                        scoreContainer.innerHTML = playerScore.score;
                        bubble.appendChild(scoreContainer)
                        const completionTimeContainer = document.createElement("div");
                        completionTimeContainer.innerHTML = (playerScore.completionTime === 0) ? "Still Going" : new Date(playerScore.completionTime + hoursToMilliseconds(2)).toUTCString().replace("GMT", "");
                        bubble.appendChild(completionTimeContainer);
                        playerRank.appendChild(bubble);
                    }
                });
        });
}else{
    // Choose a treasure hunt to show the leaderboard
    fetchAvailableTreasureHunts()
        .then(data => {
           console.log(data.treasureHunts);
           for (const hunt of data.treasureHunts){
               const huntButton = document.createElement("button");
               huntButton.innerHTML = `
               ${hunt.name}
                <div class="loader" aria-hidden="true"></div> 
               `;
               treasureHuntContainer.appendChild(huntButton);
               treasureHuntContainer.ariaHidden = "false";

               huntButton.addEventListener("click", () => {
                   // fetch using treasure-hunt-id
                   huntButton.classList.add("loading");
                   huntButton.innerHTML = `
                   ${hunt.name}
                    <div class="loader" aria-hidden="false"></div> 
                   `;
                   fetch(`${API_URL}/leaderboard?treasure-hunt-id=${hunt.uuid}&sorted`)
                       .then(res => res.json())
                       .then(data => {
                           leaderboardData = data;
                           console.log(leaderboardData);
                           if(!leaderboardData.leaderboard.length){
                               alert("This treasure hunt has no leaderboard.");
                               huntButton.classList.remove("loading");
                               huntButton.innerHTML = `${hunt.name}`;
                               return;
                           }
                           buildTable(leaderboardData.leaderboard);
                           table.ariaHidden = "false";
                           leaderboardHeading.ariaHidden = "false";
                           leaderboardScore.style.display = "block";
                           treasureHuntContainer.ariaHidden = "true";
                           huntButton.classList.remove("loading");
                           huntButton.innerHTML = `${hunt.name}`;

                           const lastPlayer = findPlayerFromLeaderboard(leaderboardData.leaderboard);
                            if (lastPlayer){
                                playerScore.player = lastPlayer.player;
                                playerScore.score = lastPlayer.score;
                                playerScore.completionTime = lastPlayer.completionTime;
                                playerScore.rank = lastPlayer.rank;
                            }
                           if (!playerScore.isEmpty()){
                               const bubble = document.createElement("div");
                               bubble.classList.add("bubble");
                               console.log(playerScore);
                               playerRank.ariaHidden = "false";
                               const rankContainer = document.createElement("div");
                               rankContainer.innerHTML = `<span>${playerScore.rank}</span><span>${playerScore.player}</span>`;
                               rankContainer.className = "player";
                               bubble.appendChild(rankContainer);
                               // const playerContainer = document.createElement("div");
                               // playerContainer.innerHTML = playerScore.player;
                               // bubble.appendChild(playerContainer);
                               const scoreContainer = document.createElement("div");
                               scoreContainer.innerHTML = playerScore.score;
                               bubble.appendChild(scoreContainer)
                               const completionTimeContainer = document.createElement("div");
                               completionTimeContainer.innerHTML = (playerScore.completionTime === 0) ? "Not finished in time" : new Date(playerScore.completionTime + hoursToMilliseconds(2)).toUTCString().replace("GMT", "");
                               bubble.appendChild(completionTimeContainer);
                               playerRank.appendChild(bubble);
                           }
                           // console.log(findPlayerFromLeaderboard(leaderboardData.leaderboard));
                       });

               });
           }
        } );
}

const findPlayerFromLeaderboard = (leaderboard) => {
    const lastSessionPlayer = JSON.parse(localStorage.getItem("treasureHuntPlayer")).name;
    console.log(lastSessionPlayer);

    for (let i=0; i<leaderboard.length; i++){
        if (leaderboard[i].player === lastSessionPlayer){

            return {
                player: leaderboard[i].player,
                score: leaderboard[i].score,
                rank: i +1,
                completionTime: leaderboard[i].completionTime
            };
        }
    }
    return null;
}
// musicHandler();