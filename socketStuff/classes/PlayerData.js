// this is where all the data that Everyone needs to know about everyone else

class PlayerData {
  constructor(playerName, playerId, settings) {
    this.name = playerName;
    this.id = playerId;
    this.locX = Math.floor(settings.worldWidth * Math.random() + 10); // horizontal axis
    this.locY = Math.floor(settings.worldHeight * Math.random() + 10); // vertical axis
    this.radius = settings.defaultSize;
    this.color = this.getRandomColor();
    this.score = 0;
    this.orbsAbsorbed = 0;
    this.playersAbsorbed = 0;
  }

  getRandomColor() {
    const r = Math.floor(Math.random() * 200 + 50);
    const g = Math.floor(Math.random() * 200 + 50);
    const b = Math.floor(Math.random() * 200 + 50);

    // rgb(112,234,201)
    return `rgb(${r},${g},${b})`;
  }
}

module.exports = PlayerData;
