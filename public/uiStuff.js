// Set Height and Width canvas = window
const wHeight = window.innerHeight;
const wWidth = window.innerWidth;
// canvas element needs to be in a variable
const canvas = document.querySelector("#the-canvas");
// context is how we draw! we will be drawing in 2d
const context = canvas.getContext("2d");
// set the canvas height and width to = window height and width
canvas.height = wHeight;
canvas.width = wWidth;

const player = {}; // this will be all things "this" player
let orbs = []; // this is a global for all non-player orbs
let players = []; // this is an array of all players

// put the modals into variables so we can interact with them
const loginModalUI = document.querySelector("#loginModal");
const loginModal = new bootstrap.Modal(loginModalUI);
const spawnModalUI = document.querySelector("#spawnModal");
const spawnModal = new bootstrap.Modal(spawnModalUI);

window.addEventListener("load", () => {
  // on page load, open the login modal
  loginModal.show();
});

const loginFormUI = document.querySelector(".name-form");
loginFormUI.addEventListener("submit", (e) => {
  e.preventDefault();
  const nameInputUI = document.querySelector("#name-input");
  player.name = nameInputUI.value;

  const playerName = document.querySelector(".player-name");
  playerName.innerHTML = player.name;

  loginModal.hide();
  spawnModal.show();
  console.log(player);
});

const startGameButton = document.querySelector(".start-game");
startGameButton.addEventListener("click", (e) => {
  // hide start modal
  spawnModal.hide();
  // show the hidden start elements
  const hiddenElArr = Array.from(document.querySelectorAll(".hiddenOnStart"));
  hiddenElArr.forEach((el) => el.removeAttribute("hidden"));
  init(); // init is inside of socketStuff
});
