const spellLevel = document.getElementById("spellLevel");
const attackBonus = document.getElementById("attackBonus");
const innateSorcery = document.getElementById("innateSorcery");
const elvenAccuracy = document.getElementById("elvenAccuracy");
const wildMagic = document.getElementById("wildMagic");
const empoweredSpell = document.getElementById("empoweredSpell");
const charismaModifier = document.getElementById("charismaModifier");
const wildMagicButton = document.getElementById("wildMagicButton");
const wildMagicAmount = document.getElementById("wildMagicAmount");
const wildMagicResults = document.getElementById("wildMagicResults");
const enemyList = document.getElementById("enemyList");
const addEnemy = document.getElementById("addEnemy");
const rollButton = document.getElementById("rollButton");
const results = document.getElementById("results");
const rollResults = document.getElementById("rollResults");

let enemyNumber = 0;
let enemies = [];
let currentTarget = 0;
let maxTargets = 0;
let d8Count = 0;
let totalDamage = 0;
let activeDice = [];
let selectedDice = [];
let currentCard = null;

function addEnemyRow() {
    enemyNumber++;
    const enemy = document.createElement("div");
    enemy.className = "enemy";
    enemy.innerHTML = `
        <input type="text" class="enemy-name" value="Enemy ${enemyNumber}">
        <button class="remove" title="Remove enemy">×</button>
    `;
    enemy.querySelector(".remove").addEventListener("click", function () {
        if (enemyList.children.length > 1) enemy.remove();
    });
    enemyList.appendChild(enemy);
}
addEnemy.addEventListener("click", addEnemyRow);
addEnemyRow();
addEnemyRow();
addEnemyRow();

function rollDie(sides) {
    return Math.floor(Math.random() * sides) + 1;
}

function rollD8(numberOfDice) {
    const rolls = [];
    for (let i = 0; i < numberOfDice; i++) rolls.push(rollDie(8));
    return rolls;
}

function hasMatchingD8(rolls) {
    const seen = {};
    for (const roll of rolls) {
        if (seen[roll]) return true;
        seen[roll] = true;
    }
    return false;
}

function makeAttack() {
    const rolls = [rollDie(20)];
    if (innateSorcery.checked) {
        rolls.push(rollDie(20));
        if (elvenAccuracy.checked) rolls.push(rollDie(20));
    }
    return { rolls, chosen: Math.max(...rolls) };
}

function getWildMagicEffect() {
    const roll = rollDie(100);
    const pick = list => {
        const n = rollDie(list.length);
        return { n, text: list[n - 1] };
    };
    const dice = (count, sides) => {
        const rolls = Array.from({ length: count }, () => rollDie(sides));
        return { total: rolls.reduce((a, b) => a + b, 0), shown: rolls.join(" + ") };
    };

    // Rows 17-20 (also used by result 6 of rows 97-00)
    const oddities = [
        "You're surrounded by faint, ethereal music only you and creatures within 5 feet of you can hear.",
        "Your size increases by one size category.",
        "You grow a long beard made of feathers that remains until you sneeze, when the feathers explode from your face and vanish.",
        "You must shout when you speak.",
        "Illusory butterflies flutter in the air within 10 feet of you.",
        "An eye appears on your forehead, granting you Advantage on Wisdom (Perception) checks.",
        "Pink bubbles float out of your mouth whenever you speak.",
        "Your skin turns a vibrant blue for 24 hours or until ended by a Remove Curse spell."
    ];

    let effect = "";
    if (roll <= 4) effect = "Roll on this table at the start of each of your turns for the next minute, ignoring this result on subsequent rolls.";
    else if (roll <= 8) {
        const c = pick(["Modron Duodrone", "Flumph", "Modron Monodrone", "Unicorn"]);
        effect = `A Friendly ${c.text} appears in a random unoccupied space within 60 feet of you. It is under the DM's control and disappears 1 minute later.\n(1d4: ${c.n})`;
    }
    else if (roll <= 12) effect = "For the next minute, you regain 5 Hit Points at the start of each of your turns.";
    else if (roll <= 16) effect = "Creatures have Disadvantage on saving throws against the next spell you cast in the next minute that involves a saving throw.";
    else if (roll <= 20) {
        const o = pick(oddities);
        effect = `${o.text} Lasts 1 minute unless stated otherwise.\n(1d8: ${o.n})`;
    }
    else if (roll <= 24) effect = "For the next minute, all your spells with a casting time of an action have a casting time of a Bonus Action.";
    else if (roll <= 28) effect = "You are transported to the Astral Plane until the end of your next turn.";
    else if (roll <= 32) effect = "The next time you cast a spell that deals damage within the next minute, use the highest number possible for each damage die.";
    else if (roll <= 36) effect = "You have Resistance to all damage for the next minute.";
    else if (roll <= 40) effect = "You turn into a potted plant until the start of your next turn.";
    else if (roll <= 44) effect = "For the next minute, you can teleport up to 20 feet as a Bonus Action on each of your turns.";
    else if (roll <= 48) effect = "You and up to three creatures you choose within 30 feet of you have the Invisible condition for 1 minute.";
    else if (roll <= 52) effect = "A spectral shield hovers near you for the next minute, granting you a +2 bonus to AC and immunity to Magic Missile.";
    else if (roll <= 56) effect = "You can take one extra action on this turn.";
    else if (roll <= 60) {
        const s = pick(["Confusion", "Fireball", "Fog Cloud", "Fly (on a random creature within 60 feet of you)", "Grease", "Levitate (on yourself)", "Magic Missile (as a level 5 spell)", "Mirror Image", "Polymorph (on yourself; if you fail the save, you turn into a Goat)", "See Invisibility"]);
        effect = `You cast ${s.text}. If it normally requires Concentration, it doesn't this time and lasts its full duration.\n(1d10: ${s.n})`;
    }
    else if (roll <= 64) effect = "For the next minute, any flammable, nonmagical object you touch that isn't being worn or carried by another creature bursts into flame.";
    else if (roll <= 68) effect = "If you die within the next hour, you immediately revive as if by the Reincarnate spell.";
    else if (roll <= 72) effect = "You have the Frightened condition until the end of your next turn.";
    else if (roll <= 76) effect = "You teleport up to 60 feet to an unoccupied space you can see.";
    else if (roll <= 80) {
        const hours = rollDie(4);
        effect = `A random creature within 60 feet of you has the Poisoned condition for 1d4 hours.\n(1d4: ${hours})`;
    }
    else if (roll <= 84) effect = "You radiate Bright Light in a 30-foot radius for the next minute.";
    else if (roll <= 88) {
        const n = rollDie(10);
        effect = `Up to three creatures you can see within 30 feet take 1d10 Necrotic damage. You regain Hit Points equal to the damage dealt.\n(1d10: ${n})`;
    }
    else if (roll <= 92) {
        const d = dice(4, 10);
        effect = `Up to three creatures you can see within 30 feet take 4d10 Lightning damage.\n(4d10: ${d.total})`;
    }
    else if (roll <= 96) effect = "You and all creatures within 30 feet have Vulnerability to Piercing damage for the next minute.";
    else {
        const n = rollDie(6);
        const heal = dice(2, 10);
        const healed = "2d10 Hit Points";
        const results = [
            () => `You regain ${healed}.`,
            () => `One ally of your choice within 300 feet of you regains ${healed}.`,
            () => "You regain your lowest-level expended spell slot.",
            () => "One ally of your choice within 300 feet of you regains their lowest-level expended spell slot.",
            () => "You regain all your expended Sorcery Points.",
            () => "All the effects of rows 17–20 affect you at once:\n" + oddities.map(o => "• " + o).join("\n")
        ];
        effect = `${results[n - 1]()}\n(1d6: ${n})`;
        if (n <= 2) effect += `\n(2d10: ${heal.total})`;
    }
    return { roll, effect };
}

function rollChromaticOrb() {
    const level = Number(spellLevel.value);
    d8Count = 3 + (level - 1);
    maxTargets = level + 1;
    enemies = [...document.querySelectorAll(".enemy")].map(row => ({
        name: row.querySelector(".enemy-name").value || "Enemy"
    }));
    currentTarget = 0;
    totalDamage = 0;
    rollResults.innerHTML = "";
    results.classList.remove("hidden");
    document.getElementById("diceSummary").textContent = `${d8Count}d8`;
    document.getElementById("targetSummary").textContent = maxTargets;
    document.getElementById("totalDamage").textContent = "0";

    if (wildMagic.checked) {
        const surgeRoll = rollDie(20);
        const card = document.createElement("div");
        card.className = "roll-card";
        if (surgeRoll === 20) {
            const effect = getWildMagicEffect();
            card.innerHTML = `<h3>Wild Magic — SURGE</h3><div class="roll-line">D20: <span class="d20">${surgeRoll}</span></div><div class="roll-line">Effect roll: <span class="damage">${effect.roll}</span></div><div class="roll-line wild-magic-effect">${effect.effect}</div>`;
        } else {
            card.innerHTML = `<h3>Wild Magic — NO SURGE</h3><div class="roll-line">D20: <span class="d20">${surgeRoll}</span></div>`;
        }
        rollResults.appendChild(card);
    }
    showNextTarget();
    results.scrollIntoView({ behavior: "smooth", block: "start" });
}

function showNextTarget() {
    if (currentTarget >= Math.min(maxTargets, enemies.length)) return;
    const enemy = enemies[currentTarget];
    const attack = makeAttack();
    const isNatural20 = attack.chosen === 20;
    activeDice = rollD8(isNatural20 ? d8Count * 2 : d8Count);
    selectedDice = [];

    currentCard = document.createElement("div");
    currentCard.className = "roll-card hit";
    currentCard.innerHTML = `
        <div class="roll-top"><h3>${enemy.name}</h3><span class="badge hit">DAMAGE ROLLED</span></div>
        <div class="roll-line">Spell attack: <span class="d20">${attack.rolls.join(" / ")}</span> + ${Number(attackBonus.value)} = <strong>${attack.chosen + Number(attackBonus.value)}</strong></div>
        ${isNatural20 ? '<div class="jump">Natural 20! Critical hit — damage dice doubled.</div>' : ''}
        <div class="roll-line">Damage dice (select dice to reroll):</div>
        <div class="empowered-dice"></div>
        <div class="roll-line empowered-count"></div>
        <button class="secondary reroll-button">Reroll Selected Dice</button>
        <button class="secondary finish-button">${empoweredSpell.checked ? 'Keep These Rolls' : 'Continue'}</button>
    `;
    rollResults.appendChild(currentCard);

    const diceArea = currentCard.querySelector(".empowered-dice");
    const rerollButton = currentCard.querySelector(".reroll-button");
    const finishButton = currentCard.querySelector(".finish-button");
    const countText = currentCard.querySelector(".empowered-count");
    const limit = empoweredSpell.checked ? Math.max(0, Number(charismaModifier.value) || 0) : 0;
    let rerollsUsed = 0;
    let hasRerolled = false;

    function updateDice() {
        diceArea.innerHTML = "";
        activeDice.forEach((value, index) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = selectedDice.includes(index) ? "die selected" : "die";
            button.textContent = value;
            button.disabled = !empoweredSpell.checked || hasRerolled || (selectedDice.length >= limit && !selectedDice.includes(index));
            button.addEventListener("click", () => {
                if (selectedDice.includes(index)) selectedDice = selectedDice.filter(i => i !== index);
                else if (selectedDice.length < limit) selectedDice.push(index);
                updateDice();
            });
            diceArea.appendChild(button);
        });
        countText.textContent = !empoweredSpell.checked
            ? "Empowered Spell is off."
            : hasRerolled
                ? `Rerolled ${rerollsUsed} dice. These new rolls must be used.`
                : `Selected ${selectedDice.length} dice. Choose up to ${limit} dice to reroll once.`;
        rerollButton.disabled = selectedDice.length === 0 || hasRerolled;
    }
    updateDice();

    rerollButton.addEventListener("click", () => {
        selectedDice.forEach(index => activeDice[index] = rollDie(8));
        rerollsUsed = selectedDice.length;
        selectedDice = [];
        hasRerolled = true;
        updateDice();
    });

    finishButton.addEventListener("click", () => {
        const damage = activeDice.reduce((sum, value) => sum + value, 0);
        totalDamage += damage;
        document.getElementById("totalDamage").textContent = totalDamage;
        const damageLine = document.createElement("div");
        damageLine.className = "roll-line final-damage";
        damageLine.textContent = `Final damage: ${activeDice.join(" + ")} = ${damage}`;
        diceArea.replaceWith(damageLine);
        countText.remove();
        rerollButton.remove();
        finishButton.remove();

        const bounced = hasMatchingD8(activeDice);
        if (bounced && currentTarget + 1 < Math.min(maxTargets, enemies.length)) {
            const jump = document.createElement("div");
            jump.className = "jump";
            jump.textContent = "Matching rolls, orb bounces";
            currentCard.appendChild(jump);
            currentTarget++;
            showNextTarget();
        } else if (bounced) {
            const note = document.createElement("div");
            note.className = "jump";
            note.textContent = "Matching final d8s, but there are no more available targets.";
            currentCard.appendChild(note);
        }
    });
}

rollButton.addEventListener("click", rollChromaticOrb);

wildMagicButton.addEventListener("click", function () {
    const amount = Math.max(1, Number(wildMagicAmount.value) || 1);
    wildMagicResults.innerHTML = "";
    for (let i = 0; i < amount; i++) {
        const result = getWildMagicEffect();
        const resultCard = document.createElement("div");
        resultCard.className = "wild-magic-result";
        resultCard.innerHTML = `<div class="wild-magic-roll">Roll: ${String(result.roll).padStart(2, "0")}</div><div class="wild-magic-effect">${result.effect}</div>`;
        wildMagicResults.appendChild(resultCard);
    }
});
