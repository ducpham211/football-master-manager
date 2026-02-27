import prisma from '@/lib/prisma'
import { Trophy, Star, Shield, Activity } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AwardSelectors } from './award-selectors'
import { StatsCharts } from './stats-charts'

export default async function StatisticsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  const tournament = await prisma.tournament.findUnique({
    where: { id },
    include: {
      teams: true,
      standings: {
        include: { team: true }
      }
    }
  })

  if (!tournament) return null

  // 1. Calculate Top Scorer
  const goalEvents = await prisma.matchEvent.findMany({
    where: {
      match: { tournamentId: id },
      type: 'GOAL'
    },
    include: {
      player: {
        include: { team: true }
      }
    }
  })

  const goalCounts = goalEvents.reduce((acc, event) => {
    const pId = event.playerId
    if (!acc[pId]) {
      acc[pId] = {
        player: event.player,
        goals: 0
      }
    }
    acc[pId].goals++
    return acc
  }, {} as Record<string, { player: any, goals: number }>)

  const topScorers = Object.values(goalCounts).sort((a, b) => b.goals - a.goals)
  const topScorer = topScorers.length > 0 ? topScorers[0] : null

  // 2. Fetch Best Player & Goalkeeper
  let bestPlayer = null
  let bestGoalkeeper = null
  const anyTournament = tournament as any
  if (anyTournament.bestPlayerId) {
    bestPlayer = await prisma.player.findUnique({ where: { id: anyTournament.bestPlayerId }, include: { team: true } })
  }
  if (anyTournament.bestGoalkeeperId) {
    bestGoalkeeper = await prisma.player.findUnique({ where: { id: anyTournament.bestGoalkeeperId }, include: { team: true } })
  }

  // 3. Team Stats
  const teamStats = tournament.standings.map(s => ({
    name: s.team.name,
    goalsFor: s.goalsFor,
    goalsAgainst: s.goalsAgainst,
    points: s.points
  }))

  const allPlayers = await prisma.player.findMany({
    where: { team: { tournamentId: id } },
    include: { team: true }
  })

  return (
    <div className="space-y-8 animate-in fade-in pb-8">
      
      {/* Awards Section */}
      <div>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" /> Tournament Awards
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Top Scorer (Auto-calculated) */}
          <Card className="bg-gradient-to-br from-background to-muted/30 border-yellow-500/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-500" /> Top Scorer
              </CardTitle>
            </CardHeader>
            <CardContent>
              {topScorer ? (
                <div>
                  <p className="text-2xl font-bold">{topScorer.player.name}</p>
                  <p className="text-sm text-muted-foreground">{topScorer.player.team.name}</p>
                  <div className="mt-4 inline-flex items-center gap-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2.5 py-1 rounded-full text-sm font-semibold">
                    <span>⚽</span> {topScorer.goals} Goals
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">No goals recorded yet.</p>
              )}
            </CardContent>
          </Card>

          {/* Best Player (Manual) */}
          <Card className="bg-gradient-to-br from-background to-muted/30 border-yellow-500/30">
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-500" /> Best Player
              </CardTitle>
              <AwardSelectors type="player" tournamentId={id} currentId={anyTournament.bestPlayerId} players={allPlayers} />
            </CardHeader>
            <CardContent>
              {bestPlayer ? (
                <div>
                  <p className="text-2xl font-bold">{bestPlayer.name}</p>
                  <p className="text-sm text-muted-foreground">{bestPlayer.team.name}</p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">Not selected yet.</p>
              )}
            </CardContent>
          </Card>

          {/* Best Goalkeeper (Manual) */}
          <Card className="bg-gradient-to-br from-background to-muted/30 border-yellow-500/30">
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
                <Shield className="w-4 h-4 text-green-500" /> Best Goalkeeper
              </CardTitle>
              <AwardSelectors type="goalkeeper" tournamentId={id} currentId={anyTournament.bestGoalkeeperId} players={allPlayers} />
            </CardHeader>
            <CardContent>
              {bestGoalkeeper ? (
                <div>
                  <p className="text-2xl font-bold">{bestGoalkeeper.name}</p>
                  <p className="text-sm text-muted-foreground">{bestGoalkeeper.team.name}</p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">Not selected yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Charts Section */}
      <div>
        <h2 className="text-xl font-bold mb-4">Team Statistics</h2>
        <StatsCharts teamStats={teamStats} />
      </div>

    </div>
  )
}
