export function calculateStandings(
  matches: { homeTeamId: string; awayTeamId: string; homeScore: number | null; awayScore: number | null }[],
  teamIds: string[],
) {
  const table = Object.fromEntries(
    teamIds.map((id) => [
      id,
      {
        teamId: id,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
        points: 0,
      },
    ]),
  );

  for (const match of matches) {
    // Only process finished matches
    if (match.homeScore === null || match.awayScore === null) continue;

    const { homeTeamId, awayTeamId, homeScore, awayScore } = match;
    
    // Safety check just in case a team was deleted or malformed data
    if (!table[homeTeamId] || !table[awayTeamId]) continue;

    table[homeTeamId].played++;
    table[awayTeamId].played++;
    table[homeTeamId].goalsFor += homeScore;
    table[homeTeamId].goalsAgainst += awayScore;
    table[awayTeamId].goalsFor += awayScore;
    table[awayTeamId].goalsAgainst += homeScore;

    if (homeScore > awayScore) {
      table[homeTeamId].won++;
      table[homeTeamId].points += 3;
      table[awayTeamId].lost++;
    } else if (homeScore < awayScore) {
      table[awayTeamId].won++;
      table[awayTeamId].points += 3;
      table[homeTeamId].lost++;
    } else {
      table[homeTeamId].drawn++;
      table[homeTeamId].points++;
      table[awayTeamId].drawn++;
      table[awayTeamId].points++;
    }
  }

  return Object.values(table).map((t) => ({
    ...t,
    goalDifference: t.goalsFor - t.goalsAgainst,
  })).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    return 0; // fallback
  });
}
