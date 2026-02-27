'use server'

import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function updateAwardAction(tournamentId: string, type: 'player' | 'goalkeeper', playerId: string) {
  const data = type === 'player' 
    ? { bestPlayerId: playerId }
    : { bestGoalkeeperId: playerId }
  
  await prisma.tournament.update({
    where: { id: tournamentId },
    data: data as any
  })

  revalidatePath(`/tournament/${tournamentId}/statistics`)
}
