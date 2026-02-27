export function simulateMatch(homePower: number, awayPower: number): { homeScore: number, awayScore: number } {
  // Simple weighted random algorithm for football scores
  const totalPower = homePower + awayPower
  const homeAdvantage = 1.1 // 10% boost for playing at home 
  const adjustedHomePower = homePower * homeAdvantage
  
  const homeWinChance = adjustedHomePower / (adjustedHomePower + awayPower)
  
  // Base goals is basically random, but more goals likely for stronger teams overall
  // A standard football match has an average of ~2.5 goals.
  const averageGoals = 2 + (totalPower / 200) // 2 to 3 average
  
  // Determine winner or draw
  const r = Math.random()
  
  let homeScore = 0
  let awayScore = 0

  if (r < homeWinChance - 0.15) {
    // Home wins clearly
    homeScore = Math.floor(Math.random() * 3) + 1
    awayScore = Math.floor(Math.random() * homeScore)
  } else if (r > homeWinChance + 0.15) {
    // Away wins clearly
    awayScore = Math.floor(Math.random() * 3) + 1
    homeScore = Math.floor(Math.random() * awayScore)
  } else {
    // Draw or tight game
    homeScore = Math.floor(Math.random() * 3)
    awayScore = homeScore
  }

  // Adding random outlier goals based on power difference
  if (homePower > awayPower + 20 && Math.random() > 0.7) {
    homeScore += Math.floor(Math.random() * 3)
  }
  if (awayPower > homePower + 20 && Math.random() > 0.7) {
    awayScore += Math.floor(Math.random() * 3)
  }

  return { homeScore, awayScore }
}
