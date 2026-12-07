// loot table that will be used
let Loot = [];
let partySize = 1;

// used for disabling or enabling split value rendering, as well as a few other things in the Split section
let splitEnable = false;

// set to true when invalid data is loaded, tells updateUI() not to remove the data error message until
// a valid item is added to the array. the message disappears if the Loot array becomes empty as well
let lootDataError = false;

// storage key
const STORAGE_KEY = "lootSplitterState";

// event listeners
document.getElementById("party-num").addEventListener("input", saveState);
document.getElementById("loot-add-button").addEventListener("click", addLoot);
document.getElementById("loot-split-button").addEventListener("click", updateUI);
document.getElementById("reset-button").addEventListener("click", resetState);

function updateUI() {
    // calculate totals
    let lootTotal = (getTotal()).toFixed(2);
    // render loot list
    let lootRows = document.getElementById("lootRows");
    let listTotalHolder = document.getElementById("total-holder-list");
    lootRows.innerHTML = "";
    for (let i = 0; i < Loot.length; i++) {
        // row
        let row = document.createElement("div");
        row.className = "loot-row";
        // name
        let nameCell = document.createElement("div");
        nameCell.className = "loot-cell";
        nameCell.innerText = Loot[i].name;
        // value   
        let valueCell = document.createElement("div");
        valueCell.className = "loot-cell";
        valueCell.innerText = Loot[i].value;
        // quantity
        let quantityCell = document.createElement("div");
        quantityCell.className = "loot-cell";
        quantityCell.innerText = Loot[i].quantity;
        // action
        let actionCell = document.createElement("div");
        actionCell.className = "loot-cell loot-actions";
        // remove button
        let removeBtn = document.createElement("button");
        removeBtn.innerText = "Remove";
        removeBtn.addEventListener("click", function () {
            removeLoot(i);
        });

        // append everything to the list
        actionCell.appendChild(removeBtn);

        row.appendChild(nameCell);
        row.appendChild(valueCell);
        row.appendChild(quantityCell);
        row.appendChild(actionCell);

        lootRows.appendChild(row);
    }

    // if the table would be empty due to no loot...
    if (Loot.length == 0) {
        // this gets EVERY element with the class loot-header
        document.querySelectorAll('.loot-header').forEach(element => {
            element.hidden = true;
        });
        if (lootDataError == false) {
            errorSend("list-error", "No Loot added.");
        }
    } else {
        document.querySelectorAll('.loot-header').forEach(element => {
            element.hidden = false;
        });
        if (lootDataError == false) {
            errorSend("list-error", "[CLEAR]");
        }   
    }

    listTotalHolder.innerText = `Total Loot: $${lootTotal}`;

    // calculate split
    const Party = [];
    for (let i = 1; i <= partySize; i++) {
        Party.push({
            memberNumber: i,
            lootGiven: [],
            totalValueGiven: 0
        })
    }
    
    // validation goes in order of party size -> loot count
    if (isNaN(partySize) == true) {
        errorSend("split-error", "Party count is not a number, is empty, or is less than 1!");
        splitEnable = false;
    } else if (partySize == "" || partySize <= 0) {
        errorSend("split-error", "Party count is not a number, is empty, or is less than 1!");
        splitEnable = false;
    } else if (Loot.length == 0) {
        splitEnable = false;
    } else {
        errorSend("split-error", "[CLEAR]");
        splitEnable = true;
    }

    // new version of the loot splitting thing i had that's going unused because we have to split total value and not individual items :\

    // splits the loot per party member, also takes item quantity into account
    //let sortedLoot = [...Loot].sort((a, b) => (b.value * b.quantity) - (a.value * a.quantity));
    /*for (let i = 0; i < sortedLoot.length; i++) {
        
        // distribute each individual item
        for (let k = 0; k < sortedLoot[i].quantity; k++) {

            let lowestMember = Party[0];

            // find the member with the lowest total value
            for (let j = 1; j < Party.length; j++) {
                if (Party[j].totalValueGiven < lowestMember.totalValueGiven) {
                    lowestMember = Party[j];
                }
            }
            // give one item to the lowest-value member
            lowestMember.lootGiven.push(sortedLoot[i].name + " ($" +Number(sortedLoot[i].value).toFixed(2) + ")");

            lowestMember.totalValueGiven += Number(sortedLoot[i].value);
        }
        

        
    }*/

    let lootSplit = (getTotal() / Party.length).toFixed(2);

    for (let i = 0; i < Party.length; i++) {
        Party[i].totalValueGiven = lootSplit;
    }
    
    // enable/disable split button
    let splitButton = document.getElementById("loot-split-button");
    
    if (splitEnable == true) {
        splitButton.disabled = false;
    } else {
        splitButton.disabled = true;
    }

    // show/hide results

    // split list
    let splitContainer = document.getElementById("split-log");
    splitContainer.innerHTML = ""; // clean container out

    // this is for the split log rendering, which is a bit useless now but i wanted to keep it in
    if (splitEnable) {
        for (let i = 0; i < Party.length; i++) {
            let hr = document.createElement("hr");
            let member = document.createElement("p");
            member.innerText = "Member " + Party[i].memberNumber;
            splitContainer.appendChild(member);

            // this was for individual item rendering
            /*for (let j = 0; j < Party[i].lootGiven.length; j++) {
                let loot = document.createElement("p");
                loot.innerText = "Loot: " + Party[i].lootGiven[j];
                splitContainer.appendChild(loot);
            }*/

            // member total value 
            let memberTotal = document.createElement("p");
            memberTotal.innerText = "Total value: $" + Number(Party[i].totalValueGiven).toFixed(2);
            splitContainer.appendChild(memberTotal);
        
            splitContainer.appendChild(hr);
        }
    }

    // split totals
    let splitTotalHolder = document.getElementById("total-holder-split");
    let lootPerHolder = document.getElementById("loot-per-member-holder");

    if (splitEnable) {
        splitTotalHolder.innerText = `Total Loot: $${lootTotal}`;
        lootPerHolder.innerText = `Loot Per Party Member: $${lootSplit}`;
    } else {
        splitTotalHolder.innerText = `Total Loot: -`;
        lootPerHolder.innerText = `Loot Per Party Member: -`;
    }

    
}

// renders error messages on the page separately from updateUI()
// l = element to apply error to, e = error message
// when using "[CLEAR]" for e, removes error message instead
function errorSend(l, e) {
    const Container = document.getElementById(l);
    Container.innerHTML = ""; // clean container out
    if (e != "[CLEAR]") {
        const Error = document.createElement("p");
        Error.innerText = e;
        Container.appendChild(Error);
    }
}

// helper function for getting the total value
function getTotal() {
    let total = 0;

    for (let i = 0; i < Loot.length; i++) {
        total += Number(Loot[i].value * Loot[i].quantity);
    }

    return total;
}

// adds loot to the loot list, then saves state 
function addLoot() {
    // input info (existing elements)
    let lootName = document.getElementById("lootName").value;
    let lootValue = document.getElementById("lootValue").value;
    let lootQuantity = document.getElementById("lootQuantity").value;
    
    // validation 
    // as a side effect to how this works, this prevents saving to state/overwriting state if the loot input was incorrect
    if (lootName == "" || lootValue == "" || lootQuantity == "") {
        errorSend("add-error", "Loot Name, Value, or Quantity is empty!");
        return;
    } else if (isNaN(lootValue)) {
        errorSend("add-error", "Loot Value must be a number that is above 0.");
        return;
    } else if (lootValue <= 0) {
        errorSend("add-error", "Loot Value must be a number that is above 0.");
        return
    } else if (isNaN(lootQuantity)) {
        errorSend("add-error", "Loot Quantity must be a whole number that is above 0.");
        return;
    } else if (lootQuantity <= 0 || Number.isInteger(Number(lootQuantity)) == false) {
        errorSend("add-error", "Loot Quantity must be a whole number that is above 0.");
        return;
    }

    lootDataError = false; // this is done here so that other uses of saveState() don't delete the message
    errorSend("add-error", "[CLEAR]");

    // move valid data to Loot array
    Loot.push({name: lootName, value: Number(lootValue).toFixed(2), quantity: Number(lootQuantity)});

    saveState();
}

// removes loot from the Loot array, then saves state
function removeLoot(index) {
    Loot.splice(index, 1);
    saveState();
}

// state functions (for saving, loading and resetting)

// saves data to storage, also updates ui after saving
// this runs after any input in party setup and after adding loot (if valid in addLoot())
function saveState() {
    // party validation, prevents overwriting if invalid
    // also sends an error if something is wrong
    let tempParty = document.getElementById("party-num");
    if (isNaN(tempParty.value) == false) {
        if (tempParty.value > 0 && Number.isInteger(Number(tempParty.value)) == true) {
            partySize = tempParty.value;
            errorSend("party-error", "[CLEAR]");
        } else {
            errorSend("party-error", "Party size must be a whole number above 0");
        }
    } else {
        errorSend("party-error", "Party size must be a whole number above 0");
    }
    
    // NOTE: the logic for handling loot saving validation is in addLoot()
    // empty loot contents would just end up as an empty array, which is valid
    let state = {loot: Loot, party: partySize}; 

    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

    updateUI();
}

// loads data from storage
function restoreState() {
    // this checks if there even IS data
    if (localStorage.getItem(STORAGE_KEY) != null) {
        // if the data is malformed, the page is brought to a default state and storage is cleared
        try {
            let state = JSON.parse(localStorage.getItem(STORAGE_KEY));
            let parsed = state.loot;

            // validation, loot items that are invalid are cut out of calculations
            // an error is displayed if any item is excluded
            // note that invalid items get overwritten when the user takes an action that saves data (saveState), but do not if the user just refreshes the page again
            // the above behavior is intended, and items are still excluded as they should be
            if (Array.isArray(parsed)) {
                for (let i = 0; i < parsed.length; i++) {
                    const item = parsed[i];
                    if (item.name == "" || item.value == "" || item.quantity == "") {
                        errorSend("list-error", "Invalid data exists in the loot list, and some entries have been excluded.");
                        lootDataError = true;
                    } else if (isNaN(item.value) || isNaN(item.quantity)) {
                        errorSend("list-error", "Invalid data exists in the loot list, and some entries have been excluded.");
                        lootDataError = true;
                    } else if (item.value <= 0 || item.quantity <= 0 || Number.isInteger(item.quantity) == false) {
                        errorSend("list-error", "Invalid data exists in the loot list, and some entries have been excluded.");
                        lootDataError = true;
                    } else {
                        Loot.push(parsed[i]);
                    }
                }
            }

            // validation for party size
            // this one is slightly different as there were a few issues where party size would just be NaN for some reason
            let partyElement = document.getElementById("party-num");

            if (isNaN(state.party) == false) {
                if (state.party >= 0 && Number.isInteger(Number(state.party)) == true) {
                    partySize = state.party;
                    partyElement.value = partySize; // non-default
                } else {
                    partyElement.value = partySize; // default
                }
            } else {
                partyElement.value = partySize; // default
            }

            updateUI();
        } catch (e) {
            resetState();
        }
    } else {
        updateUI(); // this still needs to run
    }
}

// returns the page to it's initial state and clears any data in storage
function resetState() {
    // reset in-memory data
    Loot.length = 0;
    partySize = 1;
    
    // reset party-size field
    let partyElement = document.getElementById("party-num");
    partyElement.value = partySize;

    // clear saved data
    localStorage.removeItem(STORAGE_KEY);

    // show default state
    errorSend("party-error", "[CLEAR]");
    errorSend("add-error", "[CLEAR]");
    errorSend("list-error", "[CLEAR]");
    errorSend("split-error", "[CLEAR]");
    updateUI();
}

// runs on start
restoreState();