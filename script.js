// Query selectors for section and object modification during the game
let guessBox = document.querySelector("#results");
let historyBox = document.querySelector("#gameHistory");
let locationName = document.querySelector("#locationName");
let menuGUI = document.querySelector(".menuUI");
let gameGUI = document.querySelector(".gameUI");
let submitGuess = document.querySelector("#submitGuess");
let nextRound = document.querySelector("#nextRound");
let playAgainBtn = document.querySelector("#playAgainBtn");

// FINAL VARS
const TOTAL_ROUND_COUNT = 5;

// RUNTIME VARS
// location randomizer
let shuffledLocations = [];
let currentLocationIndex = 0;
let answerRectangles = [];
// score tracker
let currentRound = 1;
let score = 0;
// Map
let map;
let guessMarker;
// map interactions
let playerGuess = null;
let currentLocation = null;
let roundComplete = false;

// List of CSUN Locations saved as a box area
const csunLocations = [
    {
        name: "University Library",
        bounds: {
            north: 34.240416,
            south: 34.239694,
            east: -118.528626,
            west: -118.530041
        }
    },

    {
        name: "Bayramian Hall",
        bounds: {
            north: 34.240712,
            south: 34.239870,
            east: -118.530136,
            west: -118.531483
        }
    },

    {
        name: "Jacaranda Hall",
        bounds: {
            north: 34.242111,
            south: 34.240990,
            east: -118.527815,
            west: -118.529471
        }
    },

    {
        name: "Sierra Hall",
        bounds: {
            north: 34.238481,
            south: 34.238087,
            east: -118.530022,
            west: -118.531399
        }
    },

    {
        name: "Matador Bookstore",
        bounds: {
            north: 34.237782,
            south: 34.237235,
            east: -118.527677,
            west: -118.528731
        }
    },

    {
        name: "The Soraya",
        bounds: {
            north: 34.236336,
            south: 34.235778,
            east: -118.527541,
            west: -118.528813
        }
    }
];

// Shuffles Locations and loads them to array
function shuffleLocations() {
    shuffledLocations = [...csunLocations];

    // loop through all locations
    for (let i = shuffledLocations.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        
        //assigns a location to an index
        [shuffledLocations[i], shuffledLocations[j]] =
        [shuffledLocations[j], shuffledLocations[i]];
        console.log(shuffledLocations[i]);
    }
}

// Starts a new game
function initGame() {
    // reset location randomizer
    shuffledLocations = [];
    currentLocationIndex = 0;

    // reset score tracking
    currentRound = 1;
    score = 0;

    // reset game state
    roundComplete = false;

    // reset gameplay buttons
    submitGuess.disabled = true;
    nextRound.disabled = true;

    // hide replay button
    playAgainBtn.classList.add("hidden");

    // clear history box
    historyBox.innerHTML = "";

    // remove all answer rectangles
    for (let i = 0; i < answerRectangles.length; i++)
    {
        answerRectangles[i].setMap(null);
    }

    // clear rectangle list
    answerRectangles = [];

    // create randomized location list
    shuffleLocations();

    // create map if no map
    if (!map) {

        // create map
        map = new google.maps.Map(
            document.getElementById("map"),
            {
                center: {
                    lat: 34.2390,
                    lng: -118.5290
                },
                zoom: 17,
                fullscreenControl: false,
                streetViewControl: false,
                zoomControl: false,
                keyboardShortcuts: false,
                draggable: false,
                scrollwheel: false,
                disableDoubleClickZoom: true,
                gestureHandeling: "none",
                disableDefaultUI: true,
                styles: [
                    {
                        featureType: "all",
                        elementType: "labels",
                        stylers: [
                            { visibility: "off" }
                        ]
                    }
                ]
            }
        );

        // listen for guess
        map.addListener("click", function(event) {

            // ignore click after guess
            if (roundComplete) {
                return;
            }

            // save player guess
            playerGuess = {
                lat: event.latLng.lat(),
                lng: event.latLng.lng()
            };

            // remove old marker
            if (guessMarker) {
                guessMarker.setMap(null);
            }

            // add new marker
            guessMarker = new google.maps.Marker({
                position: playerGuess,
                map: map
            });

            // update guess display
            updateGuess(playerGuess);

            // enables submit btn
            submitGuess.disabled = false;
        });
    }

    // start first round
    startRound();
}

// Updates guess box with player coordinates
function updateGuess(location) {
    // clear previous contents
    guessBox.innerHTML = "";

    // create guess text
    const guessText = document.createElement("p");
    guessText.textContent =
        "Your Guess: Lat " +
        location.lat.toFixed(6) +
        ", Long " +
        location.lng.toFixed(6);

    // add to results box
    guessBox.appendChild(guessText);
}

// Per round logic
function startRound() {
    roundComplete = false;
    // if game over
    if (currentRound > TOTAL_ROUND_COUNT) {
        // update location display
        locationName.textContent = "Game Over";

        // clear results box
        guessBox.innerHTML = "";

        // create score heading
        const scoreHeading =
            document.createElement("h3");
        scoreHeading.textContent =
            "Final Score";

        // create score text
        const scoreText =
            document.createElement("p");
        scoreText.textContent =
            score + "/" + TOTAL_ROUND_COUNT;

        // add elements
        guessBox.appendChild(scoreHeading);
        guessBox.appendChild(scoreText);

        // show replay button
        playAgainBtn.classList.remove("hidden");
        return;
    }

    // reset guess
    playerGuess = null;

    // remove previous marker
    if (guessMarker)
    {
        guessMarker.setMap(null);
    }

    // load current location
    currentLocation =
        shuffledLocations[currentLocationIndex];

    currentLocationIndex++;

    // update location display
    locationName.textContent =
        "Round " +
        currentRound +
        "/" +
        TOTAL_ROUND_COUNT +
        ": Find " +
        currentLocation.name;

    // update instructions
    guessBox.textContent =
        "Place your guess on the map.";
}

// checks if guess is in bounds
function isInsideBounds(guess, bounds) {
    return (
        guess.lat <= bounds.north &&
        guess.lat >= bounds.south &&
        guess.lng <= bounds.east &&
        guess.lng >= bounds.west
    );
}

// User clicks submit guess
function submitGuessPress() {
    // disable submit button
    if (roundComplete ==true) {
        return;
    }
    // determine correctness
    const correct =
        isInsideBounds(
            playerGuess,
            currentLocation.bounds
        );

    // create history entry
    const historyEntry =
        document.createElement("p");

    // clear results box
    guessBox.innerHTML = "";

    if (correct) {
        // create answer rectangle
        const answerRectangle =
            new google.maps.Rectangle(
            {
                bounds: currentLocation.bounds,
                map: map,
                strokeColor: "#00AA00",
                strokeOpacity: 1,
                strokeWeight: 2,
                fillColor: "#00AA00",
                fillOpacity: 0.25
            });
            // store in list
            answerRectangles.push(answerRectangle);
        // increase score
        score++;

        // create result heading
        const resultHeading =
            document.createElement("h3");
        resultHeading.textContent =
            "✅ Correct!";

        // create result text
        const resultText =
            document.createElement("p");
        resultText.textContent =
            "You found " +
            currentLocation.name;

        // create score text
        const scoreText =
            document.createElement("p");
        scoreText.textContent =
            "Score: " +
            score +
            "/" +
            currentRound;

        // display results
        guessBox.appendChild(resultHeading);
        guessBox.appendChild(resultText);
        guessBox.appendChild(scoreText);

        // create history entry
        historyEntry.textContent =
            "Round " +
            currentRound +
            ": ✅ " +
            currentLocation.name;
    }
    else {
        // create answer rectangle
        const answerRectangle =
            new google.maps.Rectangle(
            {
                bounds: currentLocation.bounds,
                map: map,
                strokeColor: "#df1111",
                strokeOpacity: 1,
                strokeWeight: 2,
                fillColor: "#df1111",
                fillOpacity: 0.25
            });
            // store in list
            answerRectangles.push(answerRectangle);

        // create result heading
        const resultHeading =
            document.createElement("h3");
        resultHeading.textContent =
            "❌ Incorrect";

        // create result text
        const resultText =
            document.createElement("p");
        resultText.textContent =
            "The answer was " +
            currentLocation.name;

        // create score text
        const scoreText =
            document.createElement("p");
        scoreText.textContent =
            "Score: " +
            score +
            "/" +
            currentRound;

        // display results
        guessBox.appendChild(resultHeading);
        guessBox.appendChild(resultText);
        guessBox.appendChild(scoreText);

        // create history entry
        historyEntry.textContent =
            "Round " +
            currentRound +
            ": ❌ " +
            currentLocation.name;
    }
    // save round history
    historyBox.appendChild(historyEntry);

    // advance round
    currentRound++;

    // enable next round button
    nextRound.disabled = false;
    // flag
    roundComplete = true;
}

// next round button press
function nextRoundPress() {
    // disable until next guess
    nextRound.disabled = true;

    // start next round
    startRound();
}

// Restarts game
function playAgain() {
    // start game
    initGame();
}

// when triggered hides menu and starts game
function startGame() {
    // Switches UI
    menuGUI.classList.add("hidden");
    gameGUI.classList.remove("hidden");
    
    // Start game
    initGame();
}

// 
// JavaScript starts from here
// 

// Hides the game so only menu is visable
gameGUI.classList.add("hidden");
