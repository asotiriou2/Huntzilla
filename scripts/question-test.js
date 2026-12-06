const questionType = document.getElementById('type');
const requestedQuestionType = document.getElementById('question-type');
const receivedQuestion= document.getElementById('question-received');
const questionTypeUI = document.getElementById('question-type-ui');
const testResultElement = document.getElementById('testResult');
const testQuestion = document.getElementById("test-question");
const questionInput = document.getElementById("question-input");

async function testManual() {

    //Get the size parameter from the input:
    let type = questionType.value;
    requestedQuestionType.innerHTML = type.toUpperCase();

    const url = `https://codecyprus.org/th/test-api/question?question-type=${type}&can-be-skipped`;

    const response = await fetch(url);
    const data = await response.json();
    if (data.status === "OK"){
        console.log(data);
        receivedQuestion.innerHTML = data.questionType;
        testQuestion.innerHTML = data.questionText;
        let success = data.questionType.toLowerCase() === type.toLowerCase();
        testResultElement.innerHTML = success ? "✅" : "❌";
        if (data.questionType === "BOOLEAN"){
            questionInput.innerHTML = `<div id="boolean-answer" aria-hidden="true">
                            <p>Select True or False:</p>
                            <div class="buttons">
                                <button id="true" value="true">True</button>
                                <button id="false" value="false">False</button>
                            </div>`
        }else if (data.questionType === "NUMERIC"){
            questionInput.innerHTML = `<div id="numeric-answer" aria-hidden="true">
                            <label for="numeric">Type your answer in the box below:</label>
                            <input
                                type="number"
                                id="numeric"
                                name="numeric"
                                min="-100.0"
                                max="100.0"
                                required
                                step="0.1"
                                placeholder="Enter your answer here..."
                            />
                        </div>
            `
        }else if (data.questionType === "TEXT"){
           questionInput.innerHTML = `<div id="text-answer" aria-hidden="true">
                            <label for="input">Type your answer in the box below:</label>
                            <input type="text" id="input" name="input" placeholder="Enter your answer here..." />
                        </div>`;
        }else if (data.questionType === "MCQ"){
            questionInput.innerHTML = `<div id="mcq-answer" aria-hidden="true">
                            <p>Select one option below:</p>
                            <div class="buttons">
                                <button id="a" value="A">A</button>
                                <button id="b" value="B">B</button>
                                <button id="c" value="C">C</button>
                                <button id="d" value="D">D</button>
                            </div>
                        </div>`
        }else if (data.questionType === "INTEGER"){
            questionInput.innerHTML = `<div id="integer-answer" aria-hidden="true">
                            <label for="integer">Type your answer in the box below</label>
                            <input
                                type="number"
                                name="integer"
                                id="integer"
                                required
                                min="-100"
                                max="100"
                                step="1"
                                placeholder="Enter your answer here..."
                            />
                        </div>`;
        }
    }else{
        alert("An error occurred.");
    }
}

async function testAuto() {
    document.getElementById("test-results-table").innerHTML = "<tr>\n" +
        "        <th>Input (type)</th>\n" +
        "        <th>Expected</th>\n" +
        "        <th>Computed/Actual</th>\n" +
        "        <th>Passed</th>\n" +
        "    </tr>";

    let html = "";

    for (let test of testPairs) {
        let data = await testCall(test.type);
        let success = data.questionType === test.expected;
        html +=
            "<tr>\n" +
            "    <td>" + test.type + "</td>" +
            "    <td>" + test.expected + "</td>" +
            "    <td>" + data.questionType + "</td>" +
            "    <td> " + (success ? '✅' : '❌') + "  </td> "

    }

    document.getElementById("test-results-table").innerHTML += html;

}

let testPairs = [
    { type: "MCQ", expected: "MCQ" },
    { type: "TEXT", expected: "TEXT" },
    { type: "BOOLEAN", expected: "BOOLEAN" },
    { type: -1, expected: "RANDOM" },
    { type: "hello", expected: "RANDOM" },
    { type: undefined, expected: "RANDOM" },
    {type: null, expected: "RANDOM"},
    {type: "numeric", expected: "NUMERIC"},
    {type: "INTEGER", expected: "INTEGER"},
    {type: "RANDOM", expected: "RANDOM"}
];

const testCall = async (type) => {
   const url = `https://codecyprus.org/th/test-api/question?question-type=${type}&can-be-skipped`;
   const response = await fetch(url);
   return await response.json();
}


