export function generateRoundRobin(
  teamIds: string[],
): Array<{ homeTeamId: string; awayTeamId: string; round: string }> {
  const n = teamIds.length;
  // If odd number of teams, add a dummy "BYE" team
  const teams = n % 2 === 0 ? [...teamIds] : [...teamIds, "BYE"];
  const totalRounds = teams.length - 1;
  const matchesPerRound = teams.length / 2;
  const schedule = [];

  for (let round = 0; round < totalRounds; round++) {
    for (let match = 0; match < matchesPerRound; match++) {
      const home = teams[match];
      const away = teams[teams.length - 1 - match];
      
      // If neither team is the dummy team, schedule the match
      if (home !== "BYE" && away !== "BYE") {
        // Alternate home/away based on round to ensure fairness
        if (match === 0 && round % 2 === 1) {
          schedule.push({ homeTeamId: away, awayTeamId: home, round: `Round ${round + 1}` });
        } else {
          schedule.push({ homeTeamId: home, awayTeamId: away, round: `Round ${round + 1}` });
        }
      }
    }
    // Rotate: fix index 0, rotate the rest right
    teams.splice(1, 0, teams.pop()!);
  }
  return schedule;
}

// Tạo bracket cho KNOCKOUT
export function generateKnockout(
  teamIds: string[]
): Array<{ homeTeamId: string; awayTeamId: string; round: string }> {
  // A simplified knockout scheduler: teams are paired up for Round 1
  const schedule = []
  let roundIdx = 1
  for (let i = 0; i < teamIds.length; i += 2) {
    if (i + 1 < teamIds.length) {
      schedule.push({
        homeTeamId: teamIds[i],
        awayTeamId: teamIds[i + 1],
        round: `Knockout Round 1`
      })
    }
  }
  // This is a naive implementation just for the first round
  // Full knockout trees require advancing logic
  return schedule;
}
