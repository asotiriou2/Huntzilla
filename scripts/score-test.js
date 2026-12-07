const scoreElement = document.getElementById('score');
const scoreRequestedElement = document.getElementById('scoreRequested');
const scoreReceivedElement = document.getElementById('scoreReceived');
const scoreItemsElement = document.getElementById('scoreItems');
const testResultElement = document.getElementById('testResult');

function testManual() {

    scoreItemsElement.innerHTML = '';

    //Get the size parameter from the input:
    let score = scoreElement.value;
    scoreRequestedElement.innerHTML = score;

    const url = `https://codecyprus.org/th/test-api/score?score=${score}`;

    fetch(url)
        .then(value => value.json())
        .then(data => {
            console.log(data);
            if (data.status === 'OK') {
                scoreReceivedElement.innerHTML = data.score;



                let success = score == data.score;

                testResultElement.innerHTML = success ? "✅" : "❌";

            }
            else {
                alert("ERROR");
            }

        });

    console.log(score);
}

async function testAuto() {
    document.getElementById("test-results-table").innerHTML = "<tr>\n" +
        "        <th>Input (size)</th>\n" +
        "        <th>Expected</th>\n" +
        "        <th>Computed/Actual</th>\n" +
        "        <th>Passed</th>\n" +
        "    </tr>";

    let html = "";

    for (i in testPairs) {
        let pair = testPairs[i];
        let computed = await testScore(pair.score);
        let success = computed === pair.expected;
        html +=
            "<tr>\n" +
            "    <td>" + pair.score + "</td>" +
            "    <td>" + pair.expected + "</td>" +
            "    <td>" + computed + "</td>" +
            "    <td> " + (success ? '✅' : '❌') + "  </td> "

    }

    document.getElementById("test-results-table").innerHTML += html;

}

let testPairs = [
    { score: 10, expected: 10 },
    { score: 0, expected: 0 },
    { score: 42, expected: 42 },
    { score: -3, expected: -3 },
    { score: "hello", expected: 0 },
    { score: undefined, expected: 0 },
    { score: 1000, expected: 1000},
    { score: 1001, expected:1001 },
    {score: null, expected:0},
    { score: -1000, expected:-1000},
    { score: -1001, expected:-1001},
];

async function testScore(score) {
    const url = `https://codecyprus.org/th/test-api/score?score=${score}`;
    let response = await fetch(url);
    let data = await response.json();
    return data.score;
}


