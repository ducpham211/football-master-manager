'use server'

import prisma from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'
import { generateRoundRobin, generateKnockout } from '@/lib/tournament-scheduler'
import { TournamentType, TournamentStatus } from '@prisma/client'
import { redirect } from 'next/navigation'

export async function createTournamentAction(data: {
  name: string
  type: 'LEAGUE' | 'KNOCKOUT' | 'MIXED'
  teams: { name: string; power_rating: number; logo_url?: string; group?: string, players: { name: string, number: number }[] }[]
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  // Use a Prisma transaction
  const tournamentResult = await prisma.$transaction(async (tx) => {
    // 1. Create tournament
    const tournament = await tx.tournament.create({
      data: {
        name: data.name,
        type: data.type === 'LEAGUE' ? TournamentType.LEAGUE : data.type === 'MIXED' ? TournamentType.MIXED : TournamentType.KNOCKOUT,
        status: TournamentStatus.ACTIVE,
        userId: user.id,
      },
    })

    // 2. Create teams and their players
    const createdTeams = await Promise.all(
      data.teams.map((t) =>
        tx.team.create({
          data: {
            name: t.name,
            power_rating: t.power_rating,
            logo_url: t.logo_url,
            group: t.group,
            tournamentId: tournament.id,
            players: {
              create: t.players.map(p => ({
                name: p.name,
                number: p.number
              }))
            }
          },
        })
      )
    )

    // 3. Create initial standings (all 0)
    await tx.standing.createMany({
      data: createdTeams.map((team) => ({
        tournamentId: tournament.id,
        teamId: team.id,
      })),
    })

    // 4. Generate schedule
    let schedule: { homeTeamId: string; awayTeamId: string; round: string }[] = []
    
    if (data.type === 'LEAGUE' || data.type === 'MIXED') {
      const groups = new Map<string, string[]>()
      let hasGroups = false
      
      for (const t of createdTeams) {
        if (t.group) {
          hasGroups = true
          if (!groups.has(t.group)) groups.set(t.group, [])
          groups.get(t.group)!.push(t.id)
        }
      }

      if (hasGroups) {
        // Generate round robin per group
        Array.from(groups.entries()).forEach(([groupName, groupTeamIds]) => {
           const groupSchedule = generateRoundRobin(groupTeamIds)
           schedule.push(...groupSchedule)
        })
      } else {
        const teamIds = createdTeams.map((t) => t.id)
        schedule = generateRoundRobin(teamIds)
      }
    } else {
      const teamIds = createdTeams.map((t) => t.id)
      schedule = generateKnockout(teamIds)
    }

    // Collect unique rounds in order of appearance
    const uniqueRounds = Array.from(new Set(schedule.map(m => m.round)))

    // Update tournament with roundOrders BEFORE creating matches (or during create)
    // Prisma create doesn't let us easily update a self-referencing array inside tx without multiple, so
    // We already created tournament in step 1, let's update it
    await tx.tournament.update({
      where: { id: tournament.id },
      data: { roundOrders: uniqueRounds }
    })


    // 5. Create matches
    if (schedule.length > 0) {
      await tx.match.createMany({
        data: schedule.map((match) => ({
          tournamentId: tournament.id,
          homeTeamId: match.homeTeamId,
          awayTeamId: match.awayTeamId,
          round: match.round,
        })),
      })
    }

    return tournament
  }, {
    timeout: 30000,
  })

  // Return ID so client can handle redirect
  return tournamentResult.id
}
