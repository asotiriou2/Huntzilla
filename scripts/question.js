import {getSessionCookie, API_URL, musicHandler, skipQuestion, numberOfQuestions, checkIcon, crossIcon, hamburgerButtonHandler, QRScannerInit, getLocation, minutesToMilliseconds} from "./util.js";
import {timeHandler} from "./timer.js";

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

// Inputs
const integerInput = document.getElementById("integer");
const numericInput = document.getElementById("numeric");
const trueButton = document.getElementById("true");
const falseButton = document.getElementById("false");
const textInput = document.getElementById("input");
const booleanButtons = document.querySelector("#boolean-answer .buttons");
const mcqButtons = document.querySelector("#mcq-answer .buttons");
const closeModalButton = document.getElementById("close-modal");
const cameraModal = document.getElementById("camera-modal");
const qrButton = document.getElementById("qr-button");

if(localStorage.getItem("currentscore") !== null) {
    currentscore = parseInt(localStorage.getItem("currentscore"));
    score.innerHTML = currentscore;
}else{
    currentscore = 0;
    localStorage.setItem("currentscore", "0");
}

let answer = "";
let questionData;

let booleanButtonSelected = "";
let mcqButtonSelected = "";

/**
 *
 * @param sessionId  The session id given upon starting the treasure hunt
 * @returns {Promise<any>}
 */
const fetchNextQuestion = async (sessionId) => {

    const URL = `${API_URL}/question?session=${sessionId}`;

    const response = await fetch(URL);

    return await response.json();
}

console.log("Welcome to the question page");
const sessionCookie = getSessionCookie();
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
    timeHandler();
    setInterval(async () => {await getLocation(sessionCookie.value)}, minutesToMilliseconds(1));
    hamburgerButtonHandler();
    QRScannerInit();

    for (let i=0; i<numberOfQuestions; i++){
        const div = document.createElement("div");
        div.classList.add("question-number");
        div.innerHTML = (i+1).toString();
        div.dataset.questionIndex = i.toString();
        scoreContainer.appendChild(div);
        if (questions[`question_${i}`] === true){
            div.innerHTML = checkIcon;
            div.classList.add("correct");
            console.log("green")
        }else if (questions[`question_${i}`] === false){
            div.innerHTML = crossIcon;
            div.classList.add("incorrect");
            console.log("red");
        }else if (questions[`question_${i}`] === "skipped"){
            div.classList.add("skipped");
        }
        console.log(questions["question_0"]);
        if (i < numberOfQuestions - 1){
            const span = document.createElement("span");
            span.dataset.questionIndex = i.toString();
            span.classList.add("progress-line");
            scoreContainer.appendChild(span);

        }

    }
    // If there is a session cookie, we should be able to fetch questions without any problems
    fetchNextQuestion(sessionCookie.value)
        .then(data => {
            if (data.status === "OK"){
                console.log(data);
                // Show the template HTML for the question
                gameStarted.ariaHidden = "false";
                questionPanel.ariaHidden = "false";
                question.innerHTML = data.questionText;
                scoreContainer.ariaHidden = "false";
                questionData = data;
                skipButton.ariaHidden = "false";
                questionHeading.innerText = `Question ${data.currentQuestionIndex + 1} of ${numberOfQuestions}`;

                // Store the current question index in local storage
                localStorage.setItem("currentQuestion", String(questionData.currentQuestionIndex));

                // Show answer option based on the type of question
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
                // show information to the client of the error
                alert(data.errorMessages);
                // remove the session cookie: Important because if we don't do this when it goes back to app, it will come immediately here
                document.cookie = "treasure-hunt-session=;max-age=0;path=/;";
                // redirect them back to the app.html
                location.href = "app.html";
                localStorage.removeItem("questions");
                localStorage.removeItem("currentQuestion");
                localStorage.removeItem("treasure-hunt-numbe-of-questions");
            }
        });

    submitAnswerButton.addEventListener("click", async () => {
        error.ariaHidden = "true";
        console.log(integerInput.value);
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
            let myLocation = await getLocation();
            console.log(myLocation);
            const locationResponse = await fetch(`https://codecyprus.org/th/api/location?session=${sessionCookie.value}&latitude=${myLocation.latitude}&longitude=${myLocation.longitude}`);
            const locationData = await locationResponse.json();
            if (locationData.status === "OK"){
                console.log(locationData.message);
            }else{
                alert(locationData.errorMessages);
            }
        }
        const response = await fetch(ANSWER_URL);
        const data = await response.json();
        // alert(JSON.stringify(data));
        currentscore = currentscore + data.scoreAdjustment;
        localStorage.setItem("currentscore", currentscore);
        if (data.status === "OK"){
            if (data.completed){
                console.log("Completed?" +data.completed);
                // Completed the treasure hunt
                // Redirect to leaderboard
                // Remove session from cookie
                document.cookie = "treasure-hunt-session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
                localStorage.removeItem("currentscore");
                localStorage.removeItem("treasure-hunt-time");
                localStorage.removeItem("treasure-hunt-end-time");
                location.href = "leaderboard.html";
                return;
            }
            //Update local storage for the current question status
            const question_index = `question_${questionData.currentQuestionIndex}`;
            let questionsStore = JSON.parse(localStorage.getItem("questions"));
            questionsStore[question_index] = data.correct;
            console.log(questionsStore);
            console.log(data);
            localStorage.setItem("questions", JSON.stringify(questionsStore));
            location.reload();

        }else if (data.status === "ERROR"){
            // remove the session cookie
            document.cookie = "treasure-hunt-session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
            localStorage.removeItem("currentscore");
            localStorage.removeItem("treasure-hunt-time");
            localStorage.removeItem("treasure-hunt-end-time");
            console.log(document.cookie);
            alert(data.errorMessages);
            location.reload();
        }
    });
    skipButton.addEventListener("click", async () => {
        if (!questionData.canBeSkipped){
            error.ariaHidden = "false";
            error.innerText = "You cannot skip this question.";
            return;
        }
       const data = await skipQuestion(sessionCookie.value);
        if (data.completed){
            localStorage.removeItem("currentscore");
            document.cookie = "treasure-hunt-session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
            location.href = "leaderboard.html";
            return;
        }
        currentscore = currentscore + data.scoreAdjustment;
        localStorage.setItem("currentscore", currentscore);
        const questions = JSON.parse(localStorage.getItem("questions"));
        questions[`question_${questionData.currentQuestionIndex}`] = "skipped";

        localStorage.setItem("questions", JSON.stringify(questions));

        location.reload();

    })
    for (const booleanButton of booleanButtons.children){
       booleanButton.addEventListener("click", (event) => {
           if (booleanButtonSelected !== event.target.value){
               booleanButtonSelected = event.target.value;
               booleanButton.ariaSelected = "true";
               console.log(booleanButton.value);
               answer = event.target.value;
               for (const button of booleanButtons.children){
                   if (button.value !== booleanButtonSelected){
                       button.ariaSelected = "false";
                   }
               }
           }
       });
    }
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

// musicHandler();
closeModalButton.addEventListener("click", () => {
    cameraModal.classList.add("closed");
    cameraModal.classList.remove("open");
});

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