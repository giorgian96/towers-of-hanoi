// Proiect inceput in 2017
// Reluat si terminat in sfarsit in 2026
// L-am avut prima oara ca proiect la o materie pe semestrul 1
// al anului universitar 2015-2016 (anul 2), si atunci nu am reusit sa il termin

// Get needed UI elements
const restartBtn = document.getElementById('restart');
const diskNrSelect = document.getElementById('number-of-disks');
const towers = document.querySelector('.towers');

// The default gamestate
let gameState = {
    tower1: [1, 2, 3],
    tower2: [],
    tower3: []
};

// Handle disk number select
diskNrSelect.addEventListener('change', function () {
    setInitialGameState(this.value);
    drawDisksFromGameState();
});

// Handle restart button click
restartBtn.addEventListener('click', function () {
    setInitialGameState(diskNrSelect.value);
    drawDisksFromGameState();
});

// Handle drag and drop
let draggedDisk = null;

towers.addEventListener('mousedown', function (event) {
    event.stopPropagation();
    event.preventDefault();

    // Check if allowed
    if (event.target.className.includes('disk')) {
        const tower = event.target.closest('.tower');
        if (tower && canGrab(event.target, tower)) {
            draggedDisk = event.target;
            draggedDisk.style.pointerEvents = 'none'; // prevent bug, allow to detect nearest tower on mouseup
        }
    }
});

towers.addEventListener('mousemove', function (event) {
    if (draggedDisk) {
        draggedDisk.style.position = 'fixed';
        draggedDisk.style.zIndex = 10;
        draggedDisk.style.left = (event.clientX - draggedDisk.offsetWidth / 2) + 'px';
        draggedDisk.style.top = (event.clientY - draggedDisk.offsetHeight / 2) + 'px';
    }
});

towers.addEventListener('mouseup', function (event) {
    // Check if allowed
    if (draggedDisk) {
        // Find the tower we are hovering over
        const tower = event.target.closest('.tower');

        if (tower && canDrop(draggedDisk, tower)) {
            updateGameState(draggedDisk, tower);
        }

        drawDisksFromGameState();
        draggedDisk.remove();
        draggedDisk = null;
    }
});

// Game logic
function canGrab(theDisk, theTower) {
    const diskSize = parseInt(theDisk.dataset.size);

    // Can grab if it's the smallest disk on the tower
    if (diskSize === gameState[theTower.id][0]) {
        return true;
    }

    return false;
}

function canDrop(theDisk, theTower) {
    const diskSize = parseInt(theDisk.dataset.size);

    // Can drop if tower has no disks or if top disk on tower is bigger
    if (gameState[theTower.id].length === 0) {
        return true;
    }

    if (diskSize < gameState[theTower.id][0]) {
        return true;
    }

    if (diskSize === gameState[theTower.id][0]) {
        // If we place it back
        return true;
    }

    return false;
}

function setInitialGameState(numOfDisks) {
    let theDisks = [];
    for (let i = 1; i <= numOfDisks; i++) {
        theDisks.push(i);
    }

    gameState['tower1'] = theDisks;
    gameState['tower2'] = [];
    gameState['tower3'] = [];

    let winDisplay = document.getElementById('win-display');
    winDisplay.style.display = 'none';
}

function updateGameState(theDisk, theTower) {
    const diskSize = parseInt(theDisk.dataset.size);

    // First remove the disk from where it was previously
    for (let tower in gameState) {
        if (gameState[tower].includes(diskSize)) {
            gameState[tower] = gameState[tower].filter(disk => disk !== diskSize);
        }
    }

    // Then add the disk to the new tower
    gameState[theTower.id].unshift(diskSize);

    // Check if we won (all disks on tower 3)
    if (gameState['tower3'].length == diskNrSelect.value) {
        let winDisplay = document.getElementById('win-display');
        winDisplay.style.display = 'block';
    }
}

function drawDisksFromGameState() {
    for (let tower in gameState) {
        let towerElem = document.getElementById(tower);
        let slots = towerElem.querySelectorAll('.slot');

        // Clear display first
        for (let i = 0; i < slots.length; i++) {
            slots[i].innerHTML = '';
        }

        // Display the new disks
        let numOfDisks = gameState[tower].length;
        let startIndex = 8 - numOfDisks;
        let diskIndex = 0;
        for (let i = startIndex; i < slots.length; i++) {
            let size = gameState[tower][diskIndex];
            slots[i].innerHTML = `<div class="disk disk${size}" data-size="${size}"></div>`;
            diskIndex++;
        }
    }
}