const URL_NBA = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard";
let TEAM = "";

function setText(selector, text){
	document.querySelector(selector).textContent = text
}

function showTeam(box, info){
	setText(`.${box}-name`, info.team.abbreviation);
	setText(`.${box}-score`, info.score);
	const element = document.querySelector(`.${box}`);
	element.style.backgroundColor = "#" + info.team.color;
	element.style.color = "white";
}

async function update() {
	const response = await fetch(URL_NBA);
	const data = await response.json();
	console.log(data.events.map(event => event.shortName));


	const match = data.events.find(event =>
		event.competitions[0].competitors.some(c => c.team.abbreviation === TEAM));

	if (!match) {
		setText(".quarter-num", "NO GAME");
		return;
	}

	const teams = match.competitions[0].competitors;
	showTeam("team1", teams.find(c => c.homeAway === "away"));
	showTeam("team2", teams.find(c => c.homeAway === "home"));

	if (match.status.type.state === "in") {
		setText(".quarter-num", "Q" + match.status.period);
		setText(".clock-val", match.status.displayClock);
	} else if (match.status.type.state === "pre") {
		setText(".quarter-num", "PRE");
		setText(".clock-val", "GAME");
	} else {
		setText(".quarter-num", "FINAL");
		setText(".clock-val", "");
	}
}



const input = document.querySelector("#team-input");
const scorebug = document.querySelector(".Scorebug");


input.addEventListener("keydown", async function (event) {
	if (event.key === "Enter") {
		TEAM = input.value.trim().toUpperCase();
		await update();
		document.querySelector("#landing").hidden = true;
		scorebug.hidden = false;
		window.resizeTo(320, 160);
		window.moveTo(screen.availLeft + screen.availWidth - 320, screen.availTop);
	}
});

setInterval(function () {
	if (TEAM !== ""){
		update();
	}
}, 15000);

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        window.close();
    }
});
