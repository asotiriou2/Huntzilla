import {getSessionCookie, API_URL, musicHandler, skipQuestion, numberOfQuestions, checkIcon, crossIcon, hamburgerButtonHandler, QRScannerInit, getLocation, minutesToMilliseconds} from "./util.js";
import {timeHandler} from "./timer.js";

// Access HTML elements
const gameStarted = document.getElementById("game-started");
const questionPanel = document.getElementById("question-panel");
const questionBox = document.getElementById("question-box");
const question = document.getElementById("question");
const answerChoices= document.getElementById("answer-choices");
const booleanAnswer  = document.getElementById("boolean-answer");
const integerAnswer = document.getElementById("integer-answer");
const numericAnswer = document.getElementById("numeric-answer");
const multipleChoiceAnswer = document.getElementById("mcq-answer");
const textAnswer = document.getElementById("text-answer");
const submitAnswerButton = document.getElementById("submit-answer");
const error = document.getElementById("error");
const skipButton = document.getElementById("skip");
const scoreContainer = document.getElementById("score-container");
const questionHeading = document.querySelector("#question-box h3");
const score = document.getElementById("score");
let currentscore = 0;
const sessionFinishedModal = document.getElementById("session-finished-modal");
const visitLeaderboard = document.getElementById("visit-leaderboard");
const submitLoader = document.querySelector("#submit-parent .loader");
const skipLoader = document.querySelector("#skip-parent .loader");

// Inputs
const integerInput = document.getElementById("integer");
const numericInput = document.getElementById("numeric");
const textInput = document.getElementById("input");
const booleanButtons = document.querySelector("#boolean-answer .buttons");
const mcqButtons = document.querySelector("#mcq-answer .buttons");
const closeModalButton = document.getElementById("close-modal");
const cameraModal = document.getElementById("camera-modal");
const qrButton = document.getElementById("qr-button");
const sessionFinishedModalScore = document.getElementById("session-finished-score");

// If currentscore exists in local storage display it
if(localStorage.getItem("currentscore") !== null) {
    currentscore = parseInt(localStorage.getItem("currentscore"));
    score.innerHTML = currentscore;
}else{
    // set initial score to 0 and add it to local storage for future use
    currentscore = 0;
    localStorage.setItem("currentscore", "0");
}

let answer = "";
let questionData;

let booleanButtonSelected = "";
let mcqButtonSelected = "";

/**
 * Gets the next question from the API
 * @param sessionId  The session id given upon starting the treasure hunt
 * @returns {Promise<any>}
 */
const fetchNextQuestion = async (sessionId) => {

    const URL = `${API_URL}/question?session=${sessionId}`;

    const response = await fetch(URL);

    return await response.json();
}

console.log("Welcome to the question page");
// Gets the session id cookie in {key, value} pair.
const sessionCookie = getSessionCookie();
//  Gets the questions object created when the user has started a game.
let questions = JSON.parse(localStorage.getItem("questions"));

console.log(questions);

// If redirected from app.html the below code is not necessary, because it's already checked in app.html
// The reason we also add it here is people might access the question.html directly.
/**
 * TODO - In the future we could improve this by not allowing them to directly access question.html but only if they
 * get redirected from app.html. In that case we could show a 403 error or redirect them back to app.html
 */
if (!sessionCookie){
    location.href = "app.html";
}else{
    if (localStorage.getItem("treasure-hunt-ended") && localStorage.getItem("treasure-hunt-ended") === "true"){
        document.cookie = "treasure-hunt-session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        localStorage.removeItem("currentscore");
        localStorage.removeItem("treasure-hunt-time");
        localStorage.removeItem("treasure-hunt-end-time");
        localStorage.removeItem("treasure-hunt-ended");
        location.href = "leaderboard.html";
    }else{
        // Time Handler functions handles the time countdown update
        timeHandler();
        // Every 1 minute we update the location of the user
        setInterval(async () => {
                const l = await getLocation(sessionCookie.value);
                const response =  await fetch(`https://codecyprus.org/th/api/location?session=${sessionCookie.value}&latitude=${l.latitude}&longitude=${l.longitude}`);
                const data = await response.json();
                console.log(data);
            }
            ,minutesToMilliseconds(2)
        );

        // Another hamburger menu handler for responsive design
        hamburgerButtonHandler();
        // QR Scanner init + handler
        QRScannerInit();

        // Displays the result of each question answered in similar to a progress bar, where if a question was answered correctly
        // a green circle is displayed for that question number, a red circle is displayed if it was answered incorrectly, and yellow if it was skipped

        for (let i=0; i<numberOfQuestions; i++){
            const div = document.createElement("div");
            div.classList.add("question-number");
            div.innerHTML = (i+1).toString();
            div.dataset.questionIndex = i.toString();
            scoreContainer.appendChild(div);
            // If question_i is true => Correct => Green Circle
            if (questions[`question_${i}`] === true){
                div.innerHTML = checkIcon;
                div.classList.add("correct");
                console.log("green")
            }else if (questions[`question_${i}`] === false){ // If question_i is false => Incorrect => Red Circle
                div.innerHTML = crossIcon;
                div.classList.add("incorrect");
                console.log("red");
            }else if (questions[`question_${i}`] === "skipped"){ // If question_i is skipped => Yellow Circle
                div.classList.add("skipped");
            }
            console.log(questions["question_0"]);

            // If last question number then don't include the progress line at the end
            if (i < numberOfQuestions - 1){
                const span = document.createElement("span");
                span.dataset.questionIndex = i.toString();
                span.classList.add("progress-line");
                scoreContainer.appendChild(span);

            }

        }
        // If there is a session cookie, we should be able to fetch questions without any problems
        // Fetch the next available question
        fetchNextQuestion(sessionCookie.value)
            .then(data => {
                // If no error received from the api
                if (data.status === "OK"){
                    console.log(data);
                    // Show the template HTML for the question
                    // App State once again
                    gameStarted.ariaHidden = "false";
                    questionPanel.ariaHidden = "false";
                    question.innerHTML = data.questionText;
                    scoreContainer.ariaHidden = "false";
                    questionData = data;
                    // Only show the Skip button if the API says this question can be skipped
                    if (data.canBeSkipped) {
                        skipButton.ariaHidden = "false";
                    }
                    // Display at the top the current question number out of all the questions of the selected treasure hunts
                    questionHeading.innerText = `Question ${data.currentQuestionIndex + 1} of ${numberOfQuestions}`;

                    // Store the current question index in local storage
                    localStorage.setItem("currentQuestion", String(questionData.currentQuestionIndex));

                    // Show answer option based on the type of question
                    // Because it's a lot easier to work with static HTML rather than dynamic HTML in JavaScript
                    // All the possible answer options are statically created in divs inside question.html, and they are all hidden.
                    // When the new question is fetched, the question type is given by the API and we use that to hide or show relevant answer options
                    if (data.questionType === "INTEGER"){
                        integerInput.value = "";
                        integerAnswer.ariaHidden = "false";
                    }else if (data.questionType === "BOOLEAN"){
                        booleanAnswer.ariaHidden = "false";
                    }else if (data.questionType === "MCQ"){
                        multipleChoiceAnswer.ariaHidden = "false";
                    }else if (data.questionType === "TEXT"){
                        textInput.value = "";
                        textAnswer.ariaHidden = "false";
                    }else if (data.questionType === "NUMERIC"){
                        numericInput.value = "";
                        numericAnswer.ariaHidden = "false";
                    }
                }else if (data.status === "ERROR"){
                    // If we get an error when trying to retrieve the next question from the API
                    // Display the error to the user using an alert box
                    alert(data.errorMessages);
                    // From the API documentation we know what types of errors we should expecting from this endpoint,
                    // and they are all regarding the session
                    // Specifically we care about the error of 'Unknown session ...'
                    // In that case remove the session cookie: Important because if we don't do this when it goes back to app, it will come immediately here
                    document.cookie = "treasure-hunt-session=;max-age=0;path=/;";
                    // redirect them back to the app.html
                    location.href = "app.html";
                    localStorage.removeItem("questions");
                    localStorage.removeItem("currentQuestion");
                    localStorage.removeItem("treasure-hunt-number-of-questions");
                }
            });

        // Submit Event Listener when the user submits their answer of the current question
        submitAnswerButton.addEventListener("click", async () => {
            // If error was shown hide it, because we enter loading/waiting state
            error.ariaHidden = "true";
            console.log(integerInput.value);

            // Handle input type questions
            // Store the value to answer
            if (questionData.questionType === "INTEGER"){
                answer = integerInput.value;
            }else if (questionData.questionType === "MCQ"){
                //
            }else if (questionData.questionType === "TEXT"){
                answer = textInput.value;
            }else if (questionData.questionType === "NUMERIC"){
                answer = numericInput.value;
            }
            console.log(answer);

            // Check if user submits a boolean or MCQ type question without actually choosing any of the available answers
            if (questionData.questionType === "BOOLEAN" && answer === ""){
                // didn't choose true or false and clicked submit
                error.ariaHidden = "false";
                error.innerText = "Choose either True or False";
                return;
            }else if (questionData.questionType === "MCQ" && answer === ""){
                // didn't choose any of the available multiple choices
                error.ariaHidden = "false";
                error.innerText = "Choose one of A, B, C or D";
                return;
            }

            if (answer === ""){
                alert("Please give an answer");
                return;
            }
            // we need to  check if the question requires location. If yes update the location once and use /location api
            const ANSWER_URL = `${API_URL}/answer?session=${sessionCookie.value}&answer=${answer}`;
            if (questionData.requiresLocation){
                // getLocation updates the location of the user using the Geolocation API.
                let myLocation = await getLocation();
                console.log(myLocation);
                // Update the API with the updated user location
                const locationResponse = await fetch(`https://codecyprus.org/th/api/location?session=${sessionCookie.value}&latitude=${myLocation.latitude}&longitude=${myLocation.longitude}`);
                const locationData = await locationResponse.json();
                // If api returns a status of OK it means that the location was updated successfully
                if (locationData.status === "OK"){
                    console.log(locationData.message);
                }else{
                    // Show an error to the user if anything went wrong
                    alert(locationData.errorMessages);
                }
            }
            // Set submit button in loading state and disabled state
            submitAnswerButton.disabled = true;
            submitAnswerButton.innerText= "Please wait...";
            submitLoader.classList.remove("hidden");
            // Answer the question using the /answer endpoint to the API
            // If the question required location, a /location call happens first before the /answer call
            const response = await fetch(ANSWER_URL);
            const data = await response.json();

            if (data.status === "OK"){
                // Update the current score with the score gained or lost from this question
                currentscore = currentscore + data.scoreAdjustment;
                localStorage.setItem("currentscore", currentscore);
                let player = JSON.parse(localStorage.getItem("treasureHuntPlayer"));
                player.score = currentscore;
                localStorage.setItem("treasureHuntPlayer", JSON.stringify(player));

                // If the question answered was the last question the data.completed will be true
                // In that case we want to remove the session cookie, current score / treasure-hunt-time / treasure-hunt-end-time from the local storage
                // And redirect to the leaderboard.html
                if (data.completed){
                    localStorage.setItem("treasure-hunt-ended", "true");
                    sessionFinishedModal.classList.remove("hidden");
                    gameStarted.classList.add("ended");
                    sessionFinishedModalScore.innerHTML = `Score: ${currentscore}`;
                    console.log("Completed?" +data.completed);
                    score.innerHTML = currentscore;
                    return;
                }
                //Update the current question result(correct or incorrect or skipped) of the questions object in local storage
                const question_index = `question_${questionData.currentQuestionIndex}`;
                let questionsStore = JSON.parse(localStorage.getItem("questions"));
                questionsStore[question_index] = data.correct;
                console.log(questionsStore);
                console.log(data);
                localStorage.setItem("questions", JSON.stringify(questionsStore));
                location.reload();

            }else if (data.status === "ERROR"){
                // Usually a finished session error
                // remove the session cookie
                document.cookie = "treasure-hunt-session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
                localStorage.removeItem("currentscore");
                localStorage.removeItem("treasure-hunt-time");
                localStorage.removeItem("treasure-hunt-end-time");
                console.log(document.cookie);
                alert(data.errorMessages);
                location.reload();
            }
            submitAnswerButton.disabled = false;
            submitAnswerButton.innerText = "Submit";
            submitLoader.classList.add("hidden");

        });
        // Skip question button event listener
        skipButton.addEventListener("click", async () => {
            // if question cannot be skipped display an informative message to the user
            if (!questionData.canBeSkipped){
                error.ariaHidden = "false";
                error.innerText = "You cannot skip this question.";
                return;
            }
            skipButton.disabled = true;
            skipLoader.classList.remove("hidden");
            // Question can be skipped
            // Skip question api call
            const data = await skipQuestion(sessionCookie.value);
            skipButton.disabled = false;
            skipButton.classList.add("hidden");

            // If the question that  was skipped was the last question
            // Remove session cookie and treasure-hunt-time / treasure-hunt-end-time
            // Redirect to leaderboard.html
            if (data.completed){
                localStorage.setItem("treasure-hunt-ended", "true");
                sessionFinishedModal.classList.remove("hidden");
                gameStarted.classList.add("ended");
                sessionFinishedModalScore.innerHTML = `Score: ${currentscore}`;
                score.innerHTML = currentscore;
                return;
            }
            // Update the current score
            currentscore = currentscore + data.scoreAdjustment;
            localStorage.setItem("currentscore", currentscore);
            // Update the current question result
            const questions = JSON.parse(localStorage.getItem("questions"));
            questions[`question_${questionData.currentQuestionIndex}`] = "skipped";

            localStorage.setItem("questions", JSON.stringify(questions));

            location.reload();

        })
        // Boolean answer option state handling
        // One option can be selected at a time
        // Behaves like a radio button
        for (const booleanButton of booleanButtons.children){
            booleanButton.addEventListener("click", (event) => {
                // IF the boolean button selected is not the button that's selected at this moment
                // Set the new boolean button selected to be the button that's actually selected
                // Using aria selected accessibility property we can target the buttons in css
                if (booleanButtonSelected !== event.target.value){
                    booleanButtonSelected = event.target.value;
                    booleanButton.ariaSelected = "true";
                    console.log(booleanButton.value);
                    answer = event.target.value;
                    // For each boolean button set theirs aria selected to false except the one that's actually selected
                    for (const button of booleanButtons.children){
                        if (button.value !== booleanButtonSelected){
                            button.ariaSelected = "false";
                        }
                    }
                }
            });
        }
        // Multiple choice answer options state handling
        // One option can be selected at a time
        // Behaves like a radio button
        for (const multipleChoiceButton of mcqButtons.children){
            multipleChoiceButton.addEventListener("click", (event) => {
                if (mcqButtonSelected !== event.target.value){
                    answer = event.target.value;
                    mcqButtonSelected = event.target.value;
                    multipleChoiceButton.ariaSelected = "true";
                    for (const button of mcqButtons.children){
                        if (button.value !== mcqButtonSelected){
                            button.ariaSelected = "false";
                        }
                    }
                }

            })
        }

    }
}

// musicHandler();
// Event listener for the modal's close button
closeModalButton.addEventListener("click", () => {
    cameraModal.classList.add("closed");
    cameraModal.classList.remove("open");
});

// Event listener for the qr button in question.html

qrButton.addEventListener("click", () => {
    // IF camera modal is open close modal
    if (cameraModal.classList.contains("closed")){
        // cameraModal.ariaHidden = "false";
        cameraModal.classList.add("open");
        cameraModal.classList.remove("closed");
    }else{
        cameraModal.classList.remove("open");
        cameraModal.classList.add("closed");
    }
});
visitLeaderboard.addEventListener("click", () =>{
    // Completed the treasure hunt
    // Redirect to leaderboard
    // Remove session from cookie
    document.cookie = "treasure-hunt-session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    localStorage.removeItem("currentscore");
    localStorage.removeItem("treasure-hunt-time");
    localStorage.removeItem("treasure-hunt-end-time");
    localStorage.removeItem("treasure-hunt-ended");
    location.href = "leaderboard.html";
});