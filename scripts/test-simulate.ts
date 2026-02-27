// scripts/test-simulate.ts
import { PrismaClient } from '@prisma/client'
import { simulateMatchAction } from '../app/tournament/[id]/actions'

const prisma = new PrismaClient()

async function main() {
  const match = await prisma.match.findFirst({
    where: { status: 'PENDING' },
    include: {
      homeTeam: { include: { players: true } },
      awayTeam: { include: { players: true } },
    }
  })

  if (!match) {
    console.log('No pending match found')
    return
  }

  if (match.homeTeam.players.length === 0 || match.awayTeam.players.length === 0) {
    console.log('Match teams missing players, cannot test event creation. Adding dummy players...')
    await prisma.player.create({ data: { name: 'Player A', number: 10, teamId: match.homeTeam.id } })
    await prisma.player.create({ data: { name: 'Player B', number: 9, teamId: match.awayTeam.id } })
  }

  console.log(`Simulating match ${match.id}...`)
  try {
    await simulateMatchAction(match.id)
    console.log('Simulation complete')
    
    const events = await prisma.matchEvent.findMany({
      where: { matchId: match.id }
    })
    console.log('Generated events:', events)
  } catch (e: any) {
    console.error('Error simulating:', e.message)
    console.error('Stack:', e.stack)
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
