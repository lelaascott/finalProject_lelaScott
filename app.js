
let pokemon = [];

const wrapper = document.getElementById("wrapper");

const typeChart = {
    electric: {
        electric: 0.5
    },

    dragon: {
        dragon: 2
    },

    fire: {
        fire: 0.5,
        grass: 2
    },

    normal: {
    },

    ghost: {
        ghost: 2
    },

    fairy: {
        dragon: 2
    },

    grass: {
        fire: 0.5
    }
};

function showSelectScreen() {
    wrapper.innerHTML = "";

    let wins = localStorage.getItem("wins");

    if (wins === null) {
        wins = 0;
    }

    const winDisplay = document.createElement("p");
    winDisplay.textContent = "Wins: " + wins;
    winDisplay.id = "winDisplay";

    wrapper.appendChild(winDisplay);

    const resetButton = document.createElement("button");
    resetButton.textContent = "Reset Wins";
    resetButton.id = "resetButton";

    resetButton.addEventListener("click", () => {
        localStorage.setItem("wins", 0);
        showSelectScreen();
    });

    wrapper.appendChild(resetButton);

    wrapper.appendChild(resetButton);

    pokemon.forEach(item => {
        const cd = document.createElement("div");

        const name = document.createElement("h2");
        name.textContent = item.name;

        const image = document.createElement("img");
        image.src = item.sprite;
        image.alt = item.name;
        image.width = 150;

        const type = document.createElement("p");
        type.textContent = item.type;

        cd.appendChild(name);
        cd.appendChild(image);
        cd.appendChild(type);

        cd.addEventListener("click", () => {
            console.log("You selected " + item.name);
            startBattle(item.id);
        });

        wrapper.appendChild(cd);
    });
}

function startBattle(id) {
    wrapper.innerHTML = "";

    const player = pokemon.find(item => item.id === id);

    const opponent = pokemon.find(item => item.id !== id);

    let playerCurrentHP = player.hp;
    let opponentCurrentHP = opponent.hp;

    const playerName = document.createElement("h2");
    playerName.textContent = player.name;

    const playerImage = document.createElement("img");
    playerImage.src = player.sprite;
    playerImage.alt = player.name;
    playerImage.width = 150;

    const playerHP = document.createElement("p");
    playerHP.textContent = "HP: " + playerCurrentHP;

    const opponentName = document.createElement("h2");
    opponentName.textContent = opponent.name;

    const opponentImage = document.createElement("img");
    opponentImage.src = opponent.sprite;
    opponentImage.alt = opponent.name;
    opponentImage.width = 150;

    const opponentHP = document.createElement("p");
    opponentHP.textContent = "HP: " + opponentCurrentHP;

    const battleMessage = document.createElement("p");

    wrapper.appendChild(playerName);
    wrapper.appendChild(playerImage);
    wrapper.appendChild(playerHP);

    wrapper.appendChild(opponentName);
    wrapper.appendChild(opponentImage);
    wrapper.appendChild(opponentHP);

    wrapper.appendChild(battleMessage);

    const moveButtons = [];

    player.moves.forEach(move => {
        const moveButton = document.createElement("button");
        moveButton.textContent = move.name;

        moveButton.addEventListener("click", () => {

            if (playerCurrentHP <= 0 || opponentCurrentHP <= 0) {
                return;
            }

            console.log("You used " + move.name);

            opponentCurrentHP = attack(
                opponent,
                move,
                opponentCurrentHP,
                opponentHP
            );

            if (opponentCurrentHP <= 0) {
                battleMessage.textContent = "You win! " + opponent.name + " has fainted!";
                console.log("You win!");

                let wins = localStorage.getItem("wins");

                if (wins === null) {
                    wins = 0;
                }

                wins++;

                localStorage.setItem("wins", wins);

                moveButtons.forEach(button => {
                    button.disabled = true;
                });

                return;
            }

            const opponentMove = opponent.moves[
                Math.floor(Math.random() * opponent.moves.length)
                ];

            console.log(opponent.name + " used " + opponentMove.name);

            playerCurrentHP = attack(
                player,
                opponentMove,
                playerCurrentHP,
                playerHP
            );

            if (playerCurrentHP <= 0) {
                battleMessage.textContent = "You lose! " + player.name + " has fainted!";
                console.log("You lose!");

                moveButtons.forEach(button => {
                    button.disabled = true;
                });

                return;
            }

            battleMessage.textContent = "The battle continues!";

        });

        moveButtons.push(moveButton);
        wrapper.appendChild(moveButton);
    });

    const backButton = document.createElement("button");
    backButton.textContent = "Play Again";

    backButton.addEventListener("click", () => {
        backToSelectScreen();
    });

    wrapper.appendChild(backButton);
}

function attack(defender, move, currentHP, hpDisplay) {

    const accuracyRoll = Math.floor(Math.random() * 100) + 1;

    if (accuracyRoll > move.accuracy) {
        console.log(move.name + " missed!");
        return currentHP;
    }

    let effectiveness = 1;

    if (typeChart[move.type] && typeChart[move.type][defender.type] !== undefined) {
        effectiveness = typeChart[move.type][defender.type];
    }

    let damage = Math.round(move.power * effectiveness);

    currentHP = currentHP - damage;

    if (currentHP < 0) {
        currentHP = 0;
    }

    hpDisplay.textContent = "HP: " + currentHP;

    console.log("Damage: " + damage);
    console.log("Type effectiveness: " + effectiveness);

    if (effectiveness === 2) {
        console.log("Super effective!");
    } else if (effectiveness === 0.5) {
        console.log("Not very effective!");
    } else {
        console.log("Normal effectiveness!");
    }

    return currentHP;
}

function backToSelectScreen() {
    showSelectScreen();
}

fetch("data/pokedex.json")
    .then(response => response.json())
    .then(data => {
        pokemon = data;
        showSelectScreen();
    })
    .catch(error => console.log(error));
