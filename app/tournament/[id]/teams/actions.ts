'use server'

import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function saveTeamPlayersAction(
  teamId: string, 
  tournamentId: string, 
  players: { id?: string, name: string, number: number }[]
) {
  const existingPlayers = await prisma.player.findMany({ where: { teamId } })
  const newIds = players.map(p => p.id).filter(Boolean) as string[]
  
  // Find which to delete
  const toDelete = existingPlayers.filter(ep => !newIds.includes(ep.id))
  
  if (toDelete.length > 0) {
    await prisma.player.deleteMany({ where: { id: { in: toDelete.map(d => d.id) } } })
  }
  
  // Update or Create in a transaction to be safe and fast
  const transactionQueue = []
  
  for (const p of players) {
    if (p.id) {
      transactionQueue.push(
        prisma.player.update({
          where: { id: p.id },
          data: { name: p.name, number: p.number }
        })
      )
    } else {
      transactionQueue.push(
        prisma.player.create({
          data: { name: p.name, number: p.number, teamId }
        })
      )
    }
  }

  await prisma.$transaction(transactionQueue)
  
  revalidatePath(`/tournament/${tournamentId}/teams`)
}
