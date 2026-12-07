import {getSessionCookie, musicHandler, fetchAvailableTreasureHunts, API_URL, APP_NAME, hamburgerButtonHandler, getLocation} from "./util.js";

const startGameButton = document.getElementById("start-game");
const gameNotStarted = document.getElementById("game-not-started");
const gameStarted = document.getElementById("game-started");
const treasureHuntsList = document.getElementById("treasure-hunts-list");
const errorMsg = document.getElementById("error-message");
const goBackButton = document.getElementById("go-back");
const submitButton = document.getElementById("submit");
const player = document.getElementById("player");
const part2Container = document.getElementById("part-2");
const part1Container = document.getElementById("part-1");
const treasureHuntForm = document.getElementById("treasure-hunt-form");


/* APP */
// 1. We have to check if a session is stored in the cookies
//    a) If exists then redirect without any additional checks to the question.html page
//    b) If it doesn't exist, we stay in app.html, and we show the default page(choose a treasure hunt + add player name)

let appState = "GameNotStarted";

// Retrieve the session from cookies using this util function
const session = getSessionCookie();

// Session exists -> Redirect to question.html
if (session && session.key === "treasure-hunt-session"){
    console.log("session key exists directing you to the question page");
   location.href = "question.html";
}else {
    // Initialize local storage state
    document.cookie = "treasure-hunt-session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    localStorage.removeItem("currentscore");
    localStorage.removeItem("treasure-hunt-time");
    localStorage.removeItem("treasure-hunt-end-time");

    // Hamburger Menu Handling for responsive ui
    hamburgerButtonHandler();
    console.log(session);

    // The  below line will show the start button, and when pressing it, it will show treasure hunts to choose
    gameNotStarted.ariaHidden = "false";

    // This is the object that holds information about the available treasure hunts
    let availableTreasureHunts = {};
    let selectedTreasureHunt = null;

    // Initial form data contains the player name, app name, and the selected treasure hunt
    let formData = {
        playerName: "",
        appName: "",
        treasureHunt: null,
        isEmpty() {
            return (!this.playerName || !this.treasureHunt || !this.treasureHunt);
        }
    };

    // Start Game Button Listener when the user has pressed the start button
    startGameButton.addEventListener("click", async () => {
        // button state set to disabled
        startGameButton.disabled = true;
        startGameButton.innerText = "STARTING...";
        // fetchAvailalbeTreasureHunts returns the response we got from the api and .treasureHunts returns an array of treasure hunts.
        availableTreasureHunts = (await fetchAvailableTreasureHunts()).treasureHunts;
        // Once we got the treasure hunts set the start game button st ate back to it's initial state
        startGameButton.disabled = false;
        startGameButton.innerText = "START";

        // Game Started State
        gameNotStarted.ariaHidden = "true";
        gameStarted.ariaHidden = "false";
        treasureHuntForm.ariaHidden = "false";
        part1Container.ariaHidden = "false";
        goBackButton.ariaHidden = "false";

        appState = "GameStarted";

        // Empty the list: Go Back button created which doesn't refresh the page
        treasureHuntsList.innerHTML = "";
        console.log(availableTreasureHunts);
        // Show all available treasure hunts to the user
        for (const treasureHunt of availableTreasureHunts) {
            const listItem = document.createElement("li");
            // creates a button for each treasure hunt
            const button = document.createElement("button");

            button.type = "button";
            button.classList.add("treasure-hunt-button");
            // We use the dataset property of an html element to store important information that such as the treasure hunt
            // that might be used later on
            button.dataset.treasureHunt = JSON.stringify(treasureHunt);

            // Starts and Ends
            const today = new Date();
            // Date that the treasure hunt starts
            const startDate = new Date(treasureHunt.startsOn)
            // Date that the treasure hunt ends
            const endDate = new Date(treasureHunt.endsOn);
            const startDateString = (startDate > today) ? `Starts On: ${startDate.toLocaleString()}` : `Started On: ${startDate.toLocaleString()}`;
            const endDateString = (endDate < today) ? `Ended On: ${endDate.toLocaleString()}` : `Ends On: ${endDate.toLocaleString()}`;

            // Informative message for the user to know if a treasure hunt has not started or has ended when they hover over on the buttons
            if (startDate > today){
                button.disabled = true;
                button.title = "This treasure hunt has not started yet";
            }else if (endDate < today){
               button.disabled = true;
               button.title = "This treasure hunt ended";
            }
            // Inner HTML of the treasure hunt buttons which contain the name of the treasure hunt and the start date and end date
            // as well as an svg icon for more a user-friendly ui
            button.innerHTML = `
                <div id="hunt">
                    ${treasureHunt.name} 
                </div>
                <div id="date">
                    <p id="start-date">${startDateString}</p>
                    <p id="end-date">${endDateString}</p>
                </div>
                <svg id="submit-icon" viewBox="-0.5 0 7 7" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" fill="#000000">
                    <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
                    <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
                    <g> 
                        <title>play [#1003]</title> 
                        <desc>Created with Sketch.</desc> 
                        <defs> </defs> 
                        <g id="Page-1" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd"> 
                            <g id="Dribbble-Light-Preview" transform="translate(-347.000000, -3766.000000)" fill="#000000"> 
                                <g id="icons" transform="translate(56.000000, 160.000000)"> 
                                    <path d="M296.494737,3608.57322 L292.500752,3606.14219 C291.83208,3605.73542 291,3606.25002 291,3607.06891 L291,3611.93095 C291,3612.7509 291.83208,3613.26444 292.500752,3612.85767 L296.494737,3610.42771 C297.168421,3610.01774 297.168421,3608.98319 296.494737,3608.57322" id="play-[#1003]"> </path> 
                                </g> 
                            </g>
                        </g> 
                    </g>
                </svg>
                `;
            // append the treasure hunt button to the list item
            listItem.appendChild(button);

            // append the list item to the list
            treasureHuntsList.appendChild(listItem);

            // Important: Because the buttons are created dynamically in JavaScript,
            // we have to dynamically add listeners one at a time inside the loop
            // You can't retrieve them using getElementById outside this scope, because they are not static elements
            button.addEventListener("click", async () => {
                //Reset the form just in case
                resetForm();
                // Using the dataset we provided when we created the buttons we can retrieve that way the treasure hunt that was selected
                selectedTreasureHunt = JSON.parse(button.dataset.treasureHunt);
                // Change UI
                goBackButton.ariaHidden = "false";
                part2Container.ariaHidden = "false";
                part1Container.ariaHidden = "true";
                appState = "TreasureHuntSelected";
            })
        }
    });
    // Event Listener for the submit(Start Game) button
    submitButton.addEventListener("click", async (event) => {
        // Because this button is a part of a form, it's important to use this to prevent any default behavior that the form comes with
        event.preventDefault();

        // Check if the user has entered a name before starting the game
        if (player.value.length === 0) {
            // show informative message
            errorMsg.innerText = "Please enter a player name";
            errorMsg.ariaHidden = "false";
            return;
        } else {
            errorMsg.ariaHidden = "true";
        }

        // We set the formData data
        // Using trim function we remove any starting/ending whitespaces that the user unintentionally/intentionally may have typed
        // using the split function and join function we replace any spaces between words with '-' so we get rid of at some extent any problems that might arrive later when we make requests to the API
        formData.playerName = player.value.trim().split(" ").join("-");
        // constant APP_NAME for our team
        formData.appName = APP_NAME;
        formData.treasureHunt = selectedTreasureHunt;

        console.log(formData);

        // Changing the state of the submit button before any asynchronous operation
        submitButton.disabled = true;
        event.target.value = "Loading..."
        // Start Treasure Hunt Request
        await startTreasureHuntGame();
    });


    // This function makes the request to the api to start the game, and also
    // checks for any errors received and informs the user appropriately
    const startTreasureHuntGame = async () => {
        if (formData.isEmpty()) return;
        // Save the time for the treasure hunt in the local storage
        // Once the treasure hunt starts we save the time/duration of that treasure hunt for a countdown
        localStorage.setItem("treasure-hunt-time", formData.treasureHunt.maxDuration);
        let player = {
            name: formData.playerName,
            score: "",
            completionTime: ""
        };

        localStorage.setItem("treasureHuntPlayer", JSON.stringify(player));
        // Make the /start request to the api
        const response = await fetch(`${API_URL}/start?player=${formData.playerName}&app=${formData.appName}&treasure-hunt-id=${formData.treasureHunt.uuid}`)

        const data = await response.json();


        console.log(data);
        // Check if request was successful or not
        // If there was an error, then display it in the ui
        if (data.status === "ERROR") {
            errorMsg.ariaHidden = "false";
            errorMsg.innerHTML = data.errorMessages;
            // Change the button state back to it's initial state (which is ready to start the game once again)
            submitButton.disabled = false;
            submitButton.value = "Start Game";
        } else {
            //Store the session id in cookies and number of questions in local storage
            // We set an expiry date which is more than enough in our case 2 hours. The session lasts about 30 minutes
            // Even if it still exists in the cookies the api will not accept is as a valid session id
            // The /answer api call is the only endpoint that handles expired sessions. So making a request to this endpoint is a way to determine if the session has expired or not

            // Take the current date
            const now = new Date();
            const expireMilliseconds = 2 * 60 * 60 * 1000;
            // Set the expiry date of the cookie to be now() + 2 hours
            const expireDate = new Date(now.getTime() + expireMilliseconds);
            console.log(expireDate);

            document.cookie = `treasure-hunt-session=${data.session};expires=${expireDate.toUTCString()};path=/;`;

            // Set the number of treasure hunt questions to the local storage
            // We use this to display the number of questions even when the user has closed the tab or reloaded the page
            localStorage.setItem("treasure-hunt-number-of-questions", data.numOfQuestions);
            // We create an empty question object
            let questions = {};
            // Create a property for each number of question with value as not_answered
            // This is useful in our case cause we can show which questions are answered and which are not in the app
            for (let i=0; i<data.numOfQuestions; i++){
                questions[`question_${i}`] = "not_answered";
            }
            // Set the questions object to local storage
            localStorage.setItem("questions", JSON.stringify(questions));

            // 3rd state for the Start Game button
            submitButton.disabled = false;
            submitButton.value = "Starting...";
            // We know that we have a valid session
            // Redirect to the question HTML site which will handle the next part of the application
            location.href = "question.html";
        }

    };
    // Resets the form data when the app transitions from one state to another
    const resetForm = () => {
        player.value = "";
        errorMsg.innerHTML = "";
        submitButton.disabled = false;
        submitButton.value = "Start Game";
    };
    // Event listener for the go back button when it gets clicked
    goBackButton.addEventListener("click", (event) => {
        // Using the appState variable we can understand at what phase of the app we are
        if (appState === "GameStarted"){
            appState = "GameNotStarted";
            goBackButton.ariaHidden = "true";
            gameStarted.ariaHidden = "true";
            gameNotStarted.ariaHidden = "false";
        }else if (appState === "TreasureHuntSelected"){
            part1Container.ariaHidden = "false";
            part2Container.ariaHidden = "true";
            appState = "GameStarted";
        }

    });
}
// musicHandler();
// geolocationHandler();