const URLS = {
    nfl: "https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard",
    nba: "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard"
};
let sport = "";
let TEAM = "";

const landing = document.querySelector("#landing");
const scorebug = document.querySelector(".Scorebug");
const sports = document.querySelector("#sports");
const matchups = document.querySelector("#matchups");
const settings = document.querySelector("#settings");
const sizeSlider = document.querySelector("#size");
const opacitySlider = document.querySelector("#opacity");
const landingWidth = window.outerWidth;
const landingHeight = window.outerHeight;

function setText(selector, text) {
    document.querySelector(selector).textContent = text;
}

function showScreen() {
    const inSettings = !settings.hidden;
    sports.hidden = inSettings || sport !== "";
    matchups.hidden = inSettings || sport === "";
}

async function getGames() {
    const response = await fetch(URLS[sport]);
    const data = await response.json();
    return data.events;
}

function showTeam(box, info) {
    setText(`.${box}-name`, info.team.abbreviation);
    setText(`.${box}-score`, info.score);
    const element = document.querySelector(`.${box}`);
    element.style.backgroundColor = "#" + (info.team.color || "333333");
    element.style.color = "white";
}

async function update() {
    const events = await getGames();
    const match = events.find(event =>
        event.competitions[0].competitors.some(c => c.team.abbreviation === TEAM));

    if (!match) {
        setText(".quarter-num", "NO");
        setText(".clock-val", "GAME");
        return;
    }

    const teams = match.competitions[0].competitors;
    showTeam("team1", teams.find(c => c.homeAway === "away"));
    showTeam("team2", teams.find(c => c.homeAway === "home"));

    const status = match.status;
    if (status.type.name === "STATUS_HALFTIME") {
        setText(".quarter-num", "HALF");
        setText(".clock-val", "TIME");
    } else if (status.type.state === "in") {
        setText(".quarter-num", status.period > 4 ? "OT" : "Q" + status.period);
        setText(".clock-val", status.displayClock);
    } else if (status.type.state === "pre") {
        setText(".quarter-num", "PRE");
        setText(".clock-val", "GAME");
    } else {
        setText(".quarter-num", "FINAL");
        setText(".clock-val", "SCORE");
    }
}

async function pickGame(abbreviation) {
    TEAM = abbreviation;
    await update();
    landing.hidden = true;
    scorebug.hidden = false;
    window.resizeTo(Math.round(320 * sizeSlider.value), Math.round(160 * sizeSlider.value));
}

async function showMatchups() {
    const requested = sport;
    matchups.textContent = "Loading...";
    const events = await getGames();
    if (requested !== sport) return;
    matchups.textContent = events.length ? "" : "No games listed";

    const order = { in: 0, pre: 1, post: 2 };   // live, upcoming, finished
    events.sort((a, b) => order[a.status.type.state] - order[b.status.type.state]);

    for (const event of events) {
        const state = event.status.type.state;
        const button = document.createElement("button");
        button.className = "matchup";

        const label = document.createElement("span");
        label.className = "status " + state;
        if (state === "in") {
            label.textContent = "LIVE";
        } else if (state === "pre") {
            label.textContent = new Date(event.date).toLocaleString([], {
                weekday: "short", hour: "numeric", minute: "2-digit"
            });
        } else {
            label.textContent = event.status.type.shortDetail;
        }

        const name = document.createElement("span");
        name.textContent = event.name.replace(" at ", " @ ");

        button.append(label, name);   // status goes first
        const team = event.competitions[0].competitors[0].team.abbreviation;
        button.addEventListener("click", () => pickGame(team));
        matchups.appendChild(button);
    }
}
function applySettings() {
    scorebug.style.zoom = sizeSlider.value;
    scorebug.style.opacity = opacitySlider.value;
    localStorage.setItem("size", sizeSlider.value);
    localStorage.setItem("opacity", opacitySlider.value);
}

for (const button of document.querySelectorAll(".sport")) {
    button.addEventListener("click", function () {
        sport = button.dataset.sport;
        showScreen();
        showMatchups();
    });
}

document.querySelector("#settings-button").addEventListener("click", function () {
    settings.hidden = !settings.hidden;
    showScreen();
});


document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        window.close();
    }
    if (event.key === "Backspace") {
        TEAM = "";
        sport = "";
        scorebug.hidden = true;
        landing.hidden = false;
        window.resizeTo(landingWidth, landingHeight);
        showScreen();
    }
});

sizeSlider.value = localStorage.getItem("size") || 1;
opacitySlider.value = localStorage.getItem("opacity") || 1;
sizeSlider.addEventListener("input", applySettings);
opacitySlider.addEventListener("input", applySettings);
applySettings();

setInterval(function () {
    if (TEAM !== "") {
        update();
    }
}, 15000);
