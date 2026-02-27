'use server'

import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function addRoundAction(tournamentId: string, roundName: string) {
  if (!roundName.trim()) throw new Error('Round name cannot be empty')

  const tournament = await prisma.tournament.findUnique({
    where: { id: tournamentId }
  })
  if (!tournament) throw new Error('Tournament not found')

  if (tournament.roundOrders.includes(roundName)) {
    throw new Error('A round with this name already exists')
  }

  await prisma.tournament.update({
    where: { id: tournamentId },
    data: {
      roundOrders: {
        push: roundName
      }
    }
  })

  revalidatePath(`/tournament/${tournamentId}/matches`)
}

export async function addMatchToRoundAction(
  tournamentId: string,
  roundName: string,
  homeTeamId: string,
  awayTeamId: string,
  date?: string
) {
  if (homeTeamId === awayTeamId) throw new Error('A team cannot play against itself')

  await prisma.match.create({
    data: {
      tournamentId,
      homeTeamId,
      awayTeamId,
      round: roundName,
      matchDate: date ? new Date(date) : null
    }
  })

  revalidatePath(`/tournament/${tournamentId}/matches`)
}

export async function reorderRoundsAction(tournamentId: string, newRoundOrders: string[]) {
  await prisma.tournament.update({
    where: { id: tournamentId },
    data: {
      roundOrders: newRoundOrders
    }
  })

  revalidatePath(`/tournament/${tournamentId}/matches`)
}

export async function updateMatchResultAction(
  matchId: string,
  homeScore: number,
  awayScore: number,
  notes: string,
  events: { playerId: string; type: 'GOAL' | 'YELLOW_CARD' | 'RED_CARD' }[] = []
) {
  const match = await prisma.match.findUnique({
    where: { id: matchId }
  })
  if (!match) throw new Error('Match not found')

  await prisma.match.update({
    where: { id: matchId },
    data: {
      homeScore,
      awayScore,
      notes,
      status: 'FINISHED',
      matchDate: new Date()
    }
  })

  // Update match events
  await prisma.matchEvent.deleteMany({
    where: { matchId }
  })

  if (events.length > 0) {
    await prisma.matchEvent.createMany({
      data: events.map(e => ({
        matchId,
        playerId: e.playerId,
        type: e.type
      }))
    })
  }

  // Recalculate standings using the same logic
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
  
  const teamIds = teams.map((t: { id: string }) => t.id)
  
  // We need calculateStandings from lib
  const { calculateStandings } = await import('@/lib/standings-calculator')
  
  const newStandings = calculateStandings(
    allFinishedMatches.map((m: { homeTeamId: string; awayTeamId: string; homeScore: number | null; awayScore: number | null }) => ({
      homeTeamId: m.homeTeamId,
      awayTeamId: m.awayTeamId,
      homeScore: m.homeScore,
      awayScore: m.awayScore
    })),
    teamIds
  )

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

  revalidatePath(`/tournament/${match.tournamentId}/matches`)
  revalidatePath(`/tournament/${match.tournamentId}/standings`)
}

export async function deleteMatchAction(matchId: string, tournamentId: string) {
  await prisma.match.delete({ where: { id: matchId } })
  revalidatePath(`/tournament/${tournamentId}/matches`)
}

export async function deleteRoundAction(tournamentId: string, roundName: string) {
  await prisma.match.deleteMany({
    where: { tournamentId, round: roundName }
  })
  
  const tournament = await prisma.tournament.findUnique({ where: { id: tournamentId } })
  if (tournament) {
    await prisma.tournament.update({
      where: { id: tournamentId },
      data: {
        roundOrders: tournament.roundOrders.filter(r => r !== roundName)
      }
    })
  }

  revalidatePath(`/tournament/${tournamentId}/matches`)
}
