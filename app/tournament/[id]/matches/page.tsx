import prisma from '@/lib/prisma'
import { simulateMatchAction } from '../actions'
import { MatchesManager } from './matches-manager'
import { Trophy } from 'lucide-react'

export default async function MatchesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  const tournament = await prisma.tournament.findUnique({
    where: { id },
    include: {
      matches: {
        include: {
          homeTeam: true,
          awayTeam: true,
          events: true
        },
        orderBy: [
          { matchDate: 'asc' },
          { id: 'asc' }
        ]
      },
      teams: {
        include: {
          players: true
        }
      }
    }
  })

  if (!tournament) return null

  const finalsMatch = tournament.matches.find(m => m.round === 'Chung kết' && m.status === 'FINISHED')
  let championTeam = null
  if (finalsMatch) {
    if ((finalsMatch.homeScore || 0) > (finalsMatch.awayScore || 0)) {
      championTeam = finalsMatch.homeTeam
    } else if ((finalsMatch.awayScore || 0) > (finalsMatch.homeScore || 0)) {
      championTeam = finalsMatch.awayTeam
    }
  }

  return (
    <div className="space-y-6">
      {championTeam && (
        <div className="bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 rounded-lg p-6 text-white shadow-lg flex items-center justify-center gap-4 animate-in fade-in slide-in-from-top-4">
          <Trophy className="w-12 h-12 text-yellow-100" />
          <div className="text-center">
            <h2 className="text-sm font-bold uppercase tracking-wider text-yellow-100">Tournament Champion</h2>
            <p className="text-3xl font-black drop-shadow-md">{championTeam.name}</p>
          </div>
          <Trophy className="w-12 h-12 text-yellow-100" />
        </div>
      )}
      
      <MatchesManager tournament={tournament} simulateAction={simulateMatchAction} />
    </div>
  )
}
