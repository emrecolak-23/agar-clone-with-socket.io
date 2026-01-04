const Orb = require("./classes/Orb");
const io = require("../server").io;

function checkForOrbCollisions(pData, pConfig, orbs, settings) {
  //ORB COLLISIONS
  for (let i = 0; i < orbs.length; i++) {
    const orb = orbs[i];
    // console.log("CHECK FOR COLLISIONS")
    // AABB Test(square)  - Axis-aligned bounding boxes
    if (
      pData.locX + pData.radius + orb.radius > orb.locX &&
      pData.locX < orb.locX + pData.radius + orb.radius &&
      pData.locY + pData.radius + orb.radius > orb.locY &&
      pData.locY < orb.locY + pData.radius + orb.radius
    ) {
      // Pythagoras test(circle)
      distance = Math.sqrt(
        (pData.locX - orb.locX) * (pData.locX - orb.locX) +
          (pData.locY - orb.locY) * (pData.locY - orb.locY)
      );
      if (distance < pData.radius + orb.radius) {
        //COLLISION!!!
        pData.score += 1;
        pData.orbsAbsorbed += 1;
        // pData.color = orb.color;
        if (pConfig.zoom > 1) {
          pConfig.zoom -= 0.001;
        }
        pData.radius += 0.25;
        if (pConfig.speed < -0.005) {
          pConfig.speed += 0.005;
        } else if (pConfig.speed > 0.005) {
          pConfig.speed -= 0.005;
        }
        // can't hit more than one orb on a tick so return
        return i;
      }
    }
  }
  // if we got out of the loop, there was no collision.
  return null;
}

function checkForPlayerCollisions(
  pData,
  pConfig,
  players,
  playersForUsers,
  playerId
) {
  //PLAYER COLLISIONS
  for (let i = 0; i < players.length; i++) {
    const curPlayer = players[i].playerData;
    if (curPlayer.id != playerId) {
      // console.log(curPlayer.id,pData.id)
      let pLocx = curPlayer.locX;
      let pLocy = curPlayer.locY;
      let pR = curPlayer.radius;
      // AABB Test - Axis-aligned bounding boxes
      if (
        pData.locX + pData.radius + pR > pLocx &&
        pData.locX < pLocx + pData.radius + pR &&
        pData.locY + pData.radius + pR > pLocy &&
        pData.locY < pLocy + pData.radius + pR
      ) {
        // Pythagoras test
        distance = Math.sqrt(
          (pData.locX - pLocx) * (pData.locX - pLocx) +
            (pData.locY - pLocy) * (pData.locY - pLocy)
        );
        if (distance < pData.radius + pR) {
          //COLLISION!!
          if (pData.radius > pR) {
            // ENEMY DEATH
            let collisionData = updateScores(pData, curPlayer);
            if (pConfig.zoom > 1) {
              pConfig.zoom -= pR * 0.25 * 0.001;
            }
            players.splice(i, 1);
            playersForUsers.splice(i, 1);

            return collisionData;
          }
          // else if(pData.radius < pR){
          //     let collisionData = updateScores(curPlayer,pData);
          //     players.forEach((p,i)=>{
          //         console.log(players[i].name, i)
          //         if (pData.uid == p.uid){
          //             players.splice(i, 1);
          //         }
          //     });
          //     resolve(collisionData);
          // }
        }
      }
    }
  }

  return null;
}

function updateScores(killer, killed) {
  killer.score += killed.score + 10;
  killer.playersAbsorbed += 1;
  killed.alive = false;
  killer.radius += killed.radius * 0.25;
  return {
    died: killed,
    killedBy: killer,
  };
}

module.exports = { checkForOrbCollisions, checkForPlayerCollisions };
