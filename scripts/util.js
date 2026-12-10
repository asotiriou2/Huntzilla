// Contains a set of utility functions that can be used throughout the project for convenience

// get session cookie

/**
 * Searches the cookies and tries to find the session cookie
 * @returns {{key: string, value: string}|null}
 */
export const getSessionCookie = () => {
    for (let c of document.cookie.split(";")){
        // The reason we trim is that when we split there could be whitespaces at the start and end of each cookie string
        let cookie = c.trim();
        if (cookie.includes("treasure-hunt-session")){
            const cookieArray = cookie.split("=");
            return {
                key: cookieArray[0] ,
                value: cookieArray[1]
            }
        }
    }
    return null;
}

/**
 * Returns the current score of the current session
 * @param session
 * @returns {Promise<any>}
 */
export const getPlayerScore = async (session) => {
    const response = await fetch(`${API_URL}/score?session=${session}`);

    return await response.json();
}
/**
 * The base url for the api
 * @type {string}
 */
export const API_URL = "https://codecyprus.org/th/api";

/**
 * App name constant
 * @type {string}
 */
export const APP_NAME = "Huntzilla-Team-C";

/**
 * Handles the app.html music
 */
export const musicHandler = () => {
    const audio = document.getElementById("jingle");
    const musicBtn = document.getElementById("music-button");
    audio.play();
    if (musicBtn && audio) {
        musicBtn.addEventListener("click", function(event) {
            event.preventDefault();
            if (audio.paused) {
                audio.play();
                musicBtn.innerHTML = '<svg id=`music-svg` viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="#FFD700" stroke-width="0.8960000000000001" color="rgb(255, 215, 0)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><!-- Uploaded to: SVG Repo, www.svgrepo.com, Generator: SVG Repo Mixer Tools --> <path d="M6 1H8V15H6L2 11H0V5H2L6 1Z" fill="#26d51b"></path> <path d="M14 8C14 5.79086 12.2091 4 10 4V2C13.3137 2 16 4.68629 16 8C16 11.3137 13.3137 14 10 14V12C12.2091 12 14 10.2091 14 8Z" fill="#26d51b"></path> <path d="M12 8C12 9.10457 11.1046 10 10 10V6C11.1046 6 12 6.89543 12 8Z" fill="#26d51b"></path> </g></svg>';
            } else {
                audio.pause();
                // musicBtn.innerText = "Music (Off)";
                musicBtn.innerHTML = "<svg id=`music-svg` viewBox=\"-1.6 -1.6 19.2 19.2\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\" stroke=\"#FFD700\" stroke-width=\"0.8960000000000001\" color=\"rgb(255, 215, 0)\"><g id=\"SVGRepo_bgCarrier\" stroke-width=\"0\"></g><g id=\"SVGRepo_tracerCarrier\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"#CCCCCC\" stroke-width=\"0.8320000000000001\"></g><g id=\"SVGRepo_iconCarrier\"><!-- Uploaded to: SVG Repo, www.svgrepo.com, Generator: SVG Repo Mixer Tools --> <path d=\"M8 1H6L2 5H0V11H2L6 15H8V1Z\" fill=\"#26d51b\"></path> <path d=\"M9.29289 6.20711L11.0858 8L9.29289 9.79289L10.7071 11.2071L12.5 9.41421L14.2929 11.2071L15.7071 9.79289L13.9142 8L15.7071 6.20711L14.2929 4.79289L12.5 6.58579L10.7071 4.79289L9.29289 6.20711Z\" fill=\"#26d51b\"></path> </g></svg>";

            }
        });
    }
}
/**
 * Makes a request to the api and returns all the available treasure hunts
 * @returns {Promise<any>}
 */
export const fetchAvailableTreasureHunts = async () => {
    const response = await fetch(`${API_URL}/list?include-finished`);
    return await response.json();
};

/**
 * Allows to skip a certain question if it can be skipped
 * @param sessionId
 * @returns {Promise<any>}
 */
export const skipQuestion = async (sessionId) => {
    const response = await fetch(`${API_URL}/skip?session=${sessionId}`);

    return await response.json();
}

/**
 * Number of questions for the current treasure hunt
 * @type {number}
 */
export const numberOfQuestions = Number.parseInt(localStorage.getItem("treasure-hunt-number-of-questions"));

/**
 * Check Icon HTML
 * @returns {string}
 */
export const checkIcon = `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
    <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
    <g id="SVGRepo_iconCarrier">
        <!-- Uploaded to: SVG Repo, www.svgrepo.com, Generator: SVG Repo Mixer Tools -->
        <path
            d="M4 12.6111L8.92308 17.5L20 6.5"
            stroke="#000000"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
        ></path>
    </g>
</svg>
`;

/**
 * Cross Icon HTML
 * @type {string}
 */
export const crossIcon= `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
    <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
    <g id="SVGRepo_iconCarrier">
    <!-- Uploaded to: SVG Repo, www.svgrepo.com, Generator: SVG Repo Mixer Tools -->
    <path
        d="M19 5L5 19M5.00001 5L19 19"
        stroke="#000000"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
    ></path>
    </g>
</svg>`;

/**
 * Handles the hamburger button interaction
 */
export const hamburgerButtonHandler = () => {
    const mobileMenuOverlay = document.getElementById("menu-overlay");
    const hamburgerButton = document.getElementById("burger-button");
    const closeHamburgerButton = document.getElementById("close-button");

    let hamburgerOpen = false;

    hamburgerButton.addEventListener("click", () => {
        if(hamburgerOpen){
            mobileMenuOverlay.ariaHidden = "true";
            hamburgerOpen = false;
            document.body.style.overflow = "auto";
        }else{
            mobileMenuOverlay.ariaHidden = "false";
            hamburgerOpen = true;
            document.body.style.overflow = "hidden";
        }
    });
    closeHamburgerButton.addEventListener("click", () => {
       if (hamburgerOpen) {
           mobileMenuOverlay.ariaHidden = "true";
           hamburgerOpen = false;
           document.body.style.overflow = "auto";
       }
    });
}

/**
 * QRScanner initializes the QR Reader
 * @constructor
 */
export const QRScannerInit = () => {
    let opts = {
        // Whether to scan continuously for QR codes. If false, use scanner.scan() to
        // manually scan. If true, the scanner emits the "scan" event when a QR code is
        // scanned. Default true.
        continuous: true,
        // The HTML element to use for the camera's video preview. Must be a <video>
        // element. When the camera is active, this element will have the "active" CSS
        // class, otherwise, it will have the "inactive" class. By default, an invisible
        // element will be created to host the video.
        video: document.getElementById('preview'),
        //// Whether to horizontally mirror the video preview. This is helpful when trying to
        // scan a QR code with a user-facing camera. Default true.
        mirror: false,
        // Whether to include the scanned image data as part of the scan result. See the
        // "scan" event for image format details. Default false.
        captureImage: false,
        // Only applies to continuous mode. Whether to actively scan when the tab is not
        // active.
        // When false, this reduces CPU usage when the tab is not active. Default true.
        backgroundScan: true,
        // Only applies to continuous mode. The period, in milliseconds, before the same QR
        // code will be recognized in succession. Default 5000 (5 seconds).
        refractoryPeriod: 5000,
        // Only applies to continuous mode. The period, in rendered frames, between scans. A
        // lower scan period increases CPU usage but makes scan response faster.
        // Default 1 (i.e. analyze every frame).
        scanPeriod: 1
    };

    let scanner = new Instascan.Scanner(opts);
    const cameraViews = document.getElementById("camera-views");
    const cameraContainer = document.getElementById("camera-container");
    const cameraInfo = document.getElementById("camera-info");

    let cameraButtons = [];
    Instascan.Camera.getCameras().then(function(cameras) {
        if (cameras.length > 0) {

            for (let i=0; i<cameras.length; i++){
                // if (cameras.length === 1){
                //     scanner.start(cameras[0]);
                //     break;
                // }
                const button = document.createElement("button");
                button.id = `camera-${i}`;
                button.classList.add("camera-view-button");
                button.innerText = `${i+1}`;
                cameraButtons.push(button);

                // button.addEventListener("click", () => {
                //     scanner.start(cameras[i]);
                // });
                cameraViews.appendChild(button);
            }
            cameraButtons.forEach((button, index) => {
                // By default, show a camera
                // scanner.start(cameras[index]);
                button.addEventListener("click", () => {
                    if (cameraInfo.className === "show"){
                        cameraInfo.classList.remove("show");
                    }
                    button.classList.add("selected");
                    scanner.start(cameras[index]);
                    for (let i=0; i<cameraButtons.length; i++){
                        if (cameraButtons[i] !== button){
                            cameraButtons[i].classList.remove("selected");
                        }
                    }
                });
            });
        } else {
            console.error('No cameras found.');
            cameraInfo.innerText = "No cameras found.";
        }
    }).catch(function(e) {
        console.error(e);
        cameraInfo.innerText = "Please make sure you enable your camera.";
    });

    scanner.addListener('scan', function(content) {
        console.log(content);
        const dataReceivedFooter = document.getElementById("data-received");
        dataReceivedFooter.classList.add("data");
        document.getElementById("preview").className = "active";
        document.getElementById("content").innerHTML = content;
        scanner.stop();
        cameraButtons.forEach((button) => {
            if (button.classList.contains("selected")){
                button.classList.remove("selected");
            }
        })
        cameraInfo.classList.add("show");
    });
}

// This function should be called after the user created a treasure hunt session
// Important: We use the Geolocation API to get the device's location. This is an asynchronous operation
// We return a Promise because of this reason. This function happens to be called before an API call which is also asynchronous
// , and we want in certain occasions to wait for the geolocation api to retrieve the position before we make an api call

export const getLocation = () => {
    return new Promise((resolve, reject) => {
        let myLocation = {}
        const success = (position) => {
            console.log(position.coords.latitude + ", " + position.coords.longitude);
            myLocation.latitude = position.coords.latitude;
            myLocation.longitude = position.coords.longitude;

            resolve(myLocation);
        }
        const error = (err) => {
            switch(err.code){
                case error.PERMISSION_DENIED:
                    alert("Location permission was denied. Please enable location access.");
                    break;
                case error.POSITION_UNAVAILABLE:
                    alert("Location information is unavailable.");
                    break;
                case error.TIMEOUT:
                    alert("Location timed out. Please try again.");
                    break;
                default:
                    alert("An error occurred while trying to access your location. Make sure that you allowed the browser to access your location");
            }
            reject(err);
        }
        if (navigator.geolocation){
            navigator.geolocation.getCurrentPosition(success, error);
        }else{
            alert("Geolocation is not supported in this browser.");
            reject(new Error("Geolocation is not supported in this browser."));
        }
    })

}

/**
 * Takes minutes as a number and returns its equivalent to milliseconds
 * @param minutes
 * @returns {number}
 */
export const minutesToMilliseconds = (minutes) => {
    return minutes * 60 * 1000;
}
/**
 *  Takes hours as a number and returns its equivalent to milliseconds
 * @param hours
 * @returns {number}
 */
export const hoursToMilliseconds = (hours) => {
    return minutesToMilliseconds(hours * 60);
}