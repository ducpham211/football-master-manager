'use server'

import prisma from '@/lib/prisma'
import { simulateMatch } from '@/lib/match-simulator'
import { calculateStandings } from '@/lib/standings-calculator'
import { revalidatePath } from 'next/cache'

export async function simulateMatchAction(matchId: string) {
  // 1. Fetch match and teams
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: {
      homeTeam: true,
      awayTeam: true,
      tournament: true
    }
  })

  if (!match) throw new Error('Match not found')
  if (match.status === 'FINISHED') throw new Error('Match already finished')

  // 2. Simulate
  // We need players to assign goals, fetch them first
  let homePlayers = await prisma.player.findMany({ where: { teamId: match.homeTeamId } })
  let awayPlayers = await prisma.player.findMany({ where: { teamId: match.awayTeamId } })

  // If a team has 0 players, generate a dummy one so simulation can work.
  // Realistically the wizard makes players mandatory now, but fallback is good.
  if (homePlayers.length === 0) {
    const p = await prisma.player.create({ data: { name: `Unknown (${match.homeTeam.name})`, number: 9, teamId: match.homeTeamId } })
    homePlayers = [p]
  }
  if (awayPlayers.length === 0) {
    const p = await prisma.player.create({ data: { name: `Unknown (${match.awayTeam.name})`, number: 9, teamId: match.awayTeamId } })
    awayPlayers = [p]
  }

  const { homeScore, awayScore } = simulateMatch(match.homeTeam.power_rating, match.awayTeam.power_rating)

  const newEvents = []

  // Assign home goals randomly
  for (let i = 0; i < homeScore; i++) {
    const randomPlayer = homePlayers[Math.floor(Math.random() * homePlayers.length)]
    newEvents.push({
      matchId,
      playerId: randomPlayer.id,
      type: 'GOAL' as const
    })
  }

  // Assign away goals randomly
  for (let i = 0; i < awayScore; i++) {
    const randomPlayer = awayPlayers[Math.floor(Math.random() * awayPlayers.length)]
    newEvents.push({
      matchId,
      playerId: randomPlayer.id,
      type: 'GOAL' as const
    })
  }

  // 3. Update Match and Create Events in Transaction
  await prisma.$transaction([
    prisma.match.update({
      where: { id: matchId },
      data: {
        homeScore,
        awayScore,
        status: 'FINISHED',
        matchDate: new Date()
      }
    }),
    ...(newEvents.length > 0 ? [
      // @ts-ignore
      prisma.matchEvent.createMany({
        data: newEvents
      })
    ] : [])
  ])

  // 4. Recalculate standings
  const allFinishedMatches = await prisma.match.findMany({
    where: {
      tournamentId: match.tournamentId,
      status: 'FINISHED'
    }
  })

  const teams = await prisma.team.findMany({
    where: { tournamentId: match.tournamentId },
    select: { id: true }
  })
  
  const teamIds = teams.map(t => t.id)
  
  const newStandings = calculateStandings(
    allFinishedMatches.map(m => ({
      homeTeamId: m.homeTeamId,
      awayTeamId: m.awayTeamId,
      homeScore: m.homeScore,
      awayScore: m.awayScore
    })),
    teamIds
  )

  // 5. Update Standing records via transaction
  await prisma.$transaction(
    newStandings.map(s => 
      prisma.standing.update({
        where: {
          tournamentId_teamId: {
            tournamentId: match.tournamentId,
            teamId: s.teamId
          }
        },
        data: {
          played: s.played,
          won: s.won,
          drawn: s.drawn,
          lost: s.lost,
          goalsFor: s.goalsFor,
          goalsAgainst: s.goalsAgainst,
          goalDifference: s.goalDifference,
          points: s.points
        }
      })
    )
  )

  // Revalidate tournament pages
  revalidatePath(`/tournament/${match.tournamentId}/matches`)
  revalidatePath(`/tournament/${match.tournamentId}/standings`)
}

export async function deleteTournamentAction(tournamentId: string) {
  // Cascading delete is handled in Prisma via onDelete: Cascade
  // so we just need to delete the main tournament record
  await prisma.tournament.delete({
    where: { id: tournamentId }
  })
  
  // Refetch dashboard
  revalidatePath('/dashboard')
  revalidatePath('/')
  
  // Because it's a client action calling this via router push, 
  // returning instead of redirect() is safer for some client error handling scenarios,
  // but redirect() from next/navigation also works if preferred.
}

export async function generateKnockoutPhaseAction(tournamentId: string) {
  const tournament = await prisma.tournament.findUnique({
    where: { id: tournamentId },
    include: {
      matches: true,
      standings: {
        orderBy: [
          { points: 'desc' },
          { goalDifference: 'desc' },
          { goalsFor: 'desc' }
        ]
      },
      teams: true
    }
  })

  if (!tournament) throw new Error('Tournament not found')
  if (tournament.type !== 'MIXED') throw new Error('Only MIXED tournaments can generate a knockout phase manually')

  const n = tournament.teams.length
  const leagueRounds = n % 2 === 0 ? n - 1 : n
  
  const maxRoundMatch = tournament.matches.reduce((max, m) => {
    const r = parseInt(m.round || '0')
    return Math.max(max, isNaN(r) ? 0 : r)
  }, 0)
  if (maxRoundMatch > leagueRounds) {
    throw new Error('Knockout phase already generated')
  }

  // Ensure all existing matches are finished
  const unfinishedMatches = tournament.matches.filter(m => m.status !== 'FINISHED')
  if (unfinishedMatches.length > 0) {
    throw new Error('All group stage matches must be finished before generating the knockout phase')
  }

  // Determine advancing teams (power of 2)
  const totalTeams = tournament.teams.length
  let advancingCount = 2
  if (totalTeams >= 16) advancingCount = 16
  else if (totalTeams >= 8) advancingCount = 8
  else if (totalTeams >= 4) advancingCount = 4

  const advancingStandings = tournament.standings.slice(0, advancingCount)
  
  // Pair 1st vs Last, 2nd vs 2nd-to-Last, etc.
  const knockoutTeamIds: string[] = []
  for (let i = 0; i < advancingCount / 2; i++) {
    knockoutTeamIds.push(advancingStandings[i].teamId)
    knockoutTeamIds.push(advancingStandings[advancingCount - 1 - i].teamId)
  }

  // Import generateKnockout from tournament-scheduler
  const { generateKnockout } = await import('@/lib/tournament-scheduler')
  
  const schedule = generateKnockout(knockoutTeamIds).map(m => ({
    ...m,
    round: (maxRoundMatch + 1).toString()
  }))

  await prisma.match.createMany({
    data: schedule.map(match => ({
      tournamentId: tournament.id,
      homeTeamId: match.homeTeamId,
      awayTeamId: match.awayTeamId,
      round: match.round
    }))
  })

  revalidatePath(`/tournament/${tournament.id}/matches`)
  revalidatePath(`/tournament/${tournament.id}/standings`)
}

export async function finishTournamentAction(tournamentId: string) {
  await prisma.tournament.update({
    where: { id: tournamentId },
    data: { status: 'FINISHED' }
  })
  revalidatePath(`/tournament/${tournamentId}`)
  revalidatePath(`/tournament/${tournamentId}/matches`)
  revalidatePath(`/tournament/${tournamentId}/standings`)
  revalidatePath('/dashboard')
}
