const URL_NBA = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard";
let TEAM = "";

function setText(selector, text) {
    document.querySelector(selector).textContent = text;
}

function showTeam(box, info) {
    setText(`.${box}-name`, info.team.abbreviation);
    setText(`.${box}-score`, info.score);
    const element = document.querySelector(`.${box}`);
    element.style.backgroundColor = "#" + info.team.color;
    element.style.color = "white";
}

async function getGames() {
    const response = await fetch(URL_NBA);
    const data = await response.json();
    return data.events;
}

async function update() {
    const events = await getGames();
    const match = events.find(event =>
        event.competitions[0].competitors.some(c => c.team.abbreviation === TEAM));

    if (!match) {
        setText(".quarter-num", "NO GAME");
        return;
    }

    const teams = match.competitions[0].competitors;
    showTeam("team1", teams.find(c => c.homeAway === "away"));
    showTeam("team2", teams.find(c => c.homeAway === "home"));

    const state = match.status.type.state;
    if (match.status.type.name === "STATUS_HALFTIME") {
        setText(".quarter-num", "HALF");
        setText(".clock-val", "TIME");
    } else if (state === "in") {
        setText(".quarter-num", "Q" + match.status.period);
        setText(".clock-val", match.status.displayClock);
    } else if (state === "pre") {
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
    document.querySelector("#landing").hidden = true;
    document.querySelector(".Scorebug").hidden = false;
    window.resizeTo(Math.round(320* sizeSlider.value), Math.round(160 * sizeSlider.value));
}

document.addEventListener("keydown", function (event) {
    if (event.key === "Backspace") {   // the Delete key on a Mac
        TEAM = "";
        document.querySelector(".Scorebug").hidden = true;
        document.querySelector("#landing").hidden = false;
        window.resizeTo(504, 451);
        showMatchups();
    }
});


const sizeSlider = document.querySelector("#size");
const opacitySlider = document.querySelector("#opacity");;
sizeSlider.value = localStorage.getItem("size") || 1;
opacitySlider.value = localStorage.getItem("opacity") || 1;

function applySettings() {
	const bug = document.querySelector(".Scorebug");
	bug.style.zoom = sizeSlider.value;
	bug.style.opacity = opacitySlider.value;
	localStorage.setItem("size", sizeSlider.value);
	localStorage.setItem("opacity", opacitySlider.value);
}

sizeSlider.addEventListener("input", applySettings);
opacitySlider.addEventListener("input", applySettings);
applySettings();

document.querySelector("#settings-button").addEventListener("click", function () {
	const settings = document.querySelector("#settings");
	settings.hidden = !settings.hidden;
	document.querySelector("#matchups").hidden = !settings.hidden;
	
});

async function showMatchups() {
    const events = await getGames();
    const list = document.querySelector("#matchups");
    list.textContent = events.length ? "" : "No games listed";

    for (const event of events) {
        const button = document.createElement("button");
        button.className = "matchup";
        button.textContent = event.name.replace(" at ", " @ ");
        const team = event.competitions[0].competitors[0].team.abbreviation;
        button.addEventListener("click", () => pickGame(team));
        list.appendChild(button);
    }
}

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        window.close();
    }
});

setInterval(function () {
    if (TEAM !== "") {
        update();
    }
}, 15000);

showMatchups();
