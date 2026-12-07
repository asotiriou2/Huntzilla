const sizeElement = document.getElementById('size');
const sizeRequestedElement = document.getElementById('sizeRequested');
const sizeReceivedElement = document.getElementById('sizeReceived');
const leaderboardItemsElement = document.getElementById('leaderboardItems');
const testResultElement = document.getElementById('testResult');

function testManual() {

    leaderboardItemsElement.innerHTML = '';

    //Get the size parameter from the input:
    let size = sizeElement.value;
    sizeRequestedElement.innerHTML = size;

    const url = `https://codecyprus.org/th/test-api/leaderboard?size=${size}`;

    fetch(url)
        .then(value => value.json())
        .then(data => {
        console.log(data);
            if (data.status === 'OK') {
                sizeReceivedElement.innerHTML = data.numOfPlayers;

                for (let i = 0; i < data.leaderboard.length; i++) {
                    leaderboardItemsElement.innerHTML += `<li>${data.leaderboard[i].player} - ${data.leaderboard[i].score}</li>`;
                }


                let success = size == data.numOfPlayers;

                testResultElement.innerHTML = success ? "✅" : "❌";

            }
            else {
                alert("ERROR");
            }

        });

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
        let computed = await testLeaderboard(pair.size);
        let success = computed === pair.expected;
        html +=
            "<tr>\n" +
            "    <td>" + pair.size + "</td>" +
            "    <td>" + pair.expected + "</td>" +
            "    <td>" + computed + "</td>" +
            "    <td> " + (success ? '✅' : '❌') + "  </td> "

    }

    document.getElementById("test-results-table").innerHTML += html;

}

let testPairs = [
    { size: 5, expected: 5 },
    { size: 0, expected: 0 },
    { size: 42, expected: 42 },
    { size: -1, expected: 0 },
    { size: "hello", expected: 0 },
    { size: undefined, expected: 0 },
    { size: 1000, expected: 1000},
    { size: 1001, expected:1001 },
    {size: null, expected:0},
];

async function testLeaderboard(size) {
    const url = `https://codecyprus.org/th/test-api/leaderboard?size=${size}`;
    let response = await fetch(url);
    let data = await response.json();
    return data.numOfPlayers;
}


