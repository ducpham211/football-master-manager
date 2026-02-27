import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { PlusCircle, Trophy, Users, Calendar } from 'lucide-react'
import { DeleteDashboardTournamentButton } from './delete-button'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null // Layout already redirects, but TS needs this
  }

  const tournaments = await prisma.tournament.findMany({
    where: {
      userId: user.id
    },
    include: {
      _count: {
        select: { teams: true, matches: true }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Your Tournaments</h1>
          <p className="text-muted-foreground mt-1">
            Manage and view your active and past tournaments.
          </p>
        </div>
        <Link href="/tournament/create">
          <Button className="w-full sm:w-auto gap-2">
            <PlusCircle className="h-4 w-4" />
            Create Tournament
          </Button>
        </Link>
      </div>

      {tournaments.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
          <Trophy className="h-12 w-12 text-muted-foreground mb-4" />
          <CardTitle className="mb-2">No tournaments found</CardTitle>
          <CardDescription className="max-w-sm mb-6">
            You haven&apos;t created any tournaments yet. Start your first league or knockout cup now!
          </CardDescription>
          <Link href="/tournament/create">
            <Button className="gap-2">
              <PlusCircle className="h-4 w-4" />
              Create Tournament
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tournaments.map((tournament) => (
            <Card key={tournament.id} className="hover:shadow-md transition-shadow flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start gap-4">
                  <CardTitle className="text-xl line-clamp-1 flex-1">{tournament.name}</CardTitle>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      tournament.status === 'ACTIVE' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                      tournament.status === 'FINISHED' ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' :
                      'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                    }`}>
                      {tournament.status}
                    </span>
                    <DeleteDashboardTournamentButton id={tournament.id} />
                  </div>
                </div>
                <CardDescription>
                  {tournament.type === 'LEAGUE' ? 'League format' : 'Knockout format'}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 pb-4">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>{tournament._count.teams} Teams</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <span>{tournament._count.matches} Matches</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-0">
                <Link href={`/tournament/${tournament.id}/matches`} className="w-full">
                  <Button variant="secondary" className="w-full">
                    Manage Tournament
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
