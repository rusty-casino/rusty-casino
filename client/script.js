function getToken() {
    return sessionStorage.getItem("login_token");
}

function checkLogin() {
    if (!getToken()) {
        location.replace("/login");
        return false;
    }

    return true;
}

async function get_games() {
    const gamediv = document.getElementById("games");
    const helptext = document.getElementById("helptext");

    try {
        const response = await fetch("/api/games", {
            method: "GET"
        });

        if (response.status !== 200) {
            helptext.innerText =
                "Backend Error - Please Try Again Later";

            gamediv.innerText = "Failed to load games.";
            return;
        }

        const respjson = await response.json();

        gamediv.innerHTML = "";

        if (respjson.length === 0) {
            gamediv.innerText = "No active games.";
            return;
        }

        respjson.forEach(game => {
            const gameDiv = document.createElement("div");

            const title = document.createElement("h2");
            title.innerText = game.name;

            gameDiv.appendChild(title);

            game.markets.forEach(market => {
                const marketDiv = document.createElement("div");

                const marketText = document.createElement("p");

                marketText.innerText =
                    `${market.selection} - Odds: ${market.odds}`;

                marketDiv.appendChild(marketText);

                const wagerInput = document.createElement("input");

                wagerInput.type = "number";
                wagerInput.min = "1";
                wagerInput.step = "1";
                wagerInput.placeholder = "Wager";
                wagerInput.id = `wager-${market.id}`;

                marketDiv.appendChild(wagerInput);

                const betButton = document.createElement("button");

                betButton.innerText = "Place Bet";

                betButton.onclick = () => {
                    placeBet(market.id, wagerInput.value);
                };

                marketDiv.appendChild(betButton);

                gameDiv.appendChild(marketDiv);
            });

            gamediv.appendChild(gameDiv);
        });

    } catch (error) {
        console.error(error);

        helptext.innerText =
            "Unable to connect to the server";

        gamediv.innerText = "Failed to load games.";
    }
}

async function placeBet(marketId, wager) {
    const helptext = document.getElementById("helptext");
    const helptext_yey = document.getElementById("helptext-yey");

    helptext.innerText = "";
    helptext_yey.innerText = "";

    const amount = Number(wager);

    if (!Number.isSafeInteger(amount) || amount <= 0) {
        helptext.innerText =
            "Please enter a valid positive whole-number wager.";
        return;
    }

    const token = getToken();

    if (!token) {
        location.replace("/login");
        return;
    }

    try {
        const response = await fetch("/api/bet", {
            method: "POST",
            headers: {
                "Content-Type": "text/plain"
            },
            body: `${token} ${marketId} ${amount}`
        });

        switch (response.status) {
            case 200: {
                const result = await response.text();

                if (result === "win") {
                    helptext_yey.innerText =
                        "You won! Your payout has been credited.";
                } else if (result === "loss") {
                    helptext.innerText =
                        "You lost your bet.";
                } else {
                    helptext.innerText =
                        `Unexpected response: ${result}`;
                }

                break;
            }

            case 500:
                helptext.innerText =
                    "Bet Failed - Backend Error";
                break;

            default:
                helptext.innerText =
                    `Bet Failed - HTTP ${response.status}`;
                break;
        }

    } catch (error) {
        console.error(error);

        helptext.innerText =
            "Unable to connect to the server";
    }
}

function ol() {
    if (!checkLogin()) {
        return;
    }

    get_games();
}

document.addEventListener("DOMContentLoaded", ol);