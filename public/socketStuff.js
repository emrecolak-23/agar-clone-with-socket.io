const socket = io.connect("http://localhost:9000");

const init = async () => {
  // init call inside of start-game click listener
  const initData = await socket.emitWithAck("init", {
    playerName: player.name,
  });
  // our await has resolved, so start "tocking"
  setInterval(() => {
    socket.emit("tock", {
      xVector: player.xVector ? player.xVector : 0.1,
      yVector: player.yVector ? player.yVector : 0.1,
    });
  }, 33);
  orbs = initData.orbs;
  player.id = initData.playerId;

  draw(); // draw function is in canvasStuff
};

// the server sends out the location data of all players 30/second
socket.on("tick", (playersArr) => {
  players = playersArr;
  console.log(playersArr, "playersArr");
  const playerme = players.find((p) => p.playerData.id === player.id);
  player.locX = playerme.playerData.locX;
  player.locY = playerme.playerData.locY;
});

socket.on("orbSwitch", (orbData) => {
  // the server just told us that an orb was absorbed, Replace it in the orbs array
  orbs.splice(orbData.captureOrbI, 1, orbData.newOrb);
});

socket.on("playerAbsorbed", (absorData) => {
  const gameMessageUI = document.querySelector("#game-message");
  gameMessageUI.innerHTML = `${absorData.absorbed} was absorbed by ${absorData.absorbedBy}`;
  gameMessageUI.style.opacity = 1;
  window.setTimeout(() => {
    gameMessageUI.style.opacity = 0;
  }, 2000);
});

socket.on("updateLeaderBoard", (leaderBoardArr) => {
  leaderBoardArr.sort((a, b) => b.score - a.score);
  const leaderBoardUI = document.querySelector(".leader-board");
  leaderBoardUI.innerHTML = "";
  leaderBoardArr.forEach((player) => {
    if (player.name) {
      return;
    }
    leaderBoardUI.innerHTML += `
      <li class="leaderboard-player">${player.name}-${player.score}</li>
    `;
  });
});
