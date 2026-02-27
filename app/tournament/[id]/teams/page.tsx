import prisma from '@/lib/prisma'
import { TeamManager } from './team-manager'

export default async function TeamsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  const tournament = await prisma.tournament.findUnique({
    where: { id },
    include: {
      teams: {
        include: {
          players: true
        },
        orderBy: { name: 'asc' }
      }
    }
  })

  if (!tournament) return null

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Manage Teams & Players</h2>
      <p className="text-muted-foreground text-sm">
        Set up the player roster for each team participating in this tournament.
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        {tournament.teams.map(team => (
          <TeamManager key={team.id} team={team} tournamentId={tournament.id} />
        ))}
      </div>
    </div>
  )
}
