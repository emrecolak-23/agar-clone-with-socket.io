// Where all our socket stuff will go
const io = require("../server").io;
// we need express, get app, but only put what we need inside
const app = require("../server").app;
const {
  checkForOrbCollisions,
  checkForPlayerCollisions,
} = require("./checkCollisions");

// ======== CLASSES ========== //
const Player = require("./classes/Player");
const PlayerConfig = require("./classes/PlayerConfig");
const PlayerData = require("./classes/PlayerData");
const Orb = require("./classes/Orb");
// =========================== //

// make an orbs array that will host all 500/5000 not player orbs
// every time one is absorb, the server will make a new one
const orbs = [];
const settings = {
  defaultNumberOfOrbs: 5000, // number of orbs on the map
  defaultSpeed: 6, // player spped
  defaultSize: 6, // default player size
  defaultZoom: 1.5, // as the player gets bigger, zoom needs to go out
  worldWidth: 5000,
  worldHeight: 5000,
  defaultGenericOrbSize: 5,
};
const players = [];
const playersForUsers = [];
let tickTokInternal;

// on server start, to make our initial 500
initGame();
// console.log(orbs);

// tick-tock - issue an event to EVERY connected socket, that is playing game, 30 time per seconds

io.on("connect", (socket) => {
  let player = {};
  // a player has connected
  socket.on("init", (playerObj, ackCallBack) => {
    if (players.length === 0) {
      // someone is about to be added, start tick tocking
      tickTokInternal = setInterval(() => {
        io.to("game").emit("tick", playersForUsers); // send event to game room
      }, 33); // 1000/30 = 33.3333333 30's in 1000 milliseconds, 1/30th of a second, or 1 of 30ps
    }
    // event that runs on join that does init game stuff
    socket.join("game"); // add socket to game room
    // make a playerConfig object - the data specific to this player that only the player needs to know
    // make a playerData object - the data specific to this player that everyone needs
    // a master player object to house both
    const playerName = playerObj.playerName;
    const playerConfig = new PlayerConfig(settings);
    const playerData = new PlayerData(playerName, socket.id, settings);
    player = new Player(socket.id, playerConfig, playerData);
    players.push(player); // server use only
    playersForUsers.push({ playerData });

    ackCallBack({ orbs, playerId: socket.id }); // send the orbs array back as acknowledge
  });

  // the client sent over tock
  socket.on("tock", (data) => {
    // a tock has come in before the player is setup
    // this is beacuse the client kept tocking after disconnect
    if (!player || !player.playerConfig || !player.playerData) {
      console.log("Player not ready, ignoring tock");
      return;
    }
    speed = player.playerConfig.speed;
    const xV = (player.playerConfig.xVector = data.xVector);
    const yV = (player.playerConfig.yVector = data.yVector);

    // if player can move in the x, move
    if (
      (player.playerData.locX > 5 && xV < 0) ||
      (player.playerData.locX < settings.worldWidth && xV > 0)
    ) {
      player.playerData.locX += speed * xV;
    }

    // if player can move in the y, move
    if (
      (player.playerData.locY > 5 && yV > 0) ||
      (player.playerData.locY < settings.worldHeight && yV < 0)
    ) {
      player.playerData.locY -= speed * yV;
    }

    // Check for the tocking player to hit orbs

    const captureOrbI = checkForOrbCollisions(
      player.playerData,
      player.playerConfig,
      orbs,
      settings
    );

    // function returns null if not collision, an index if collision
    if (captureOrbI != null) {
      // remove the orb that needs to be replaced (at captureOrbI)
      // add a new Orb
      orbs.splice(captureOrbI, 1, new Orb(settings));

      // now update the clients with new orb
      const orbData = {
        captureOrbI,
        newOrb: orbs[captureOrbI],
      };

      // emit to all Sockets playing the game, orbSwitch event so it can update orbs
      io.to("game").emit("orbSwitch", orbData);
      // emit to all sockets playing game, the updateLeaderBoard event someone score
      io.to("game").emit("updateLeaderBoard", getLeaderBoard());
    }

    // player collision of tocking player
    const absorbData = checkForPlayerCollisions(
      player.playerData,
      player.playerConfig,
      players,
      playersForUsers,
      socket.id
    );

    console.log(absorbData, "absorbData");

    if (absorbData) {
      io.to("game").emit("playerAbsorbed", absorbData);
      // emit to all sockets playing game, the updateLeaderBoard
      io.to("game").emit("updateLeaderBoard", getLeaderBoard());
    }
  });

  socket.on("disconnect", (reason) => {
    // console.log(reason);
    // loop through players and find  the player with this players socketId
    // and splice that player out
    for (let i = 0; i < players.length; i++) {
      if (players[i].socketId === player.socketId) {
        // these are the droids we're looking for
        // splice the player out of the players AND playersForUsers
        players.splice(i, 1);
        playersForUsers(i, 1);
      }
    }
    // check to see if players is empty, If so, stop ticking
    if (players.length === 0) {
      clearInterval(tickTokInternal);
    }
  });
});

function initGame() {
  // loop 500 times, and push a new orb into our array
  for (let i = 0; i < settings.defaultNumberOfOrbs; i++) {
    orbs.push(new Orb(settings));
  }
}

function getLeaderBoard() {
  const leaderBoardArr = players.map((p) => {
    if (p.playerData) {
      return {
        name: p.playerData.name,
        score: p.playerData.score,
      };
    } else {
      return {};
    }
  });

  return leaderBoardArr;
}
