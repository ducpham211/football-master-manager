import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { Prisma } from '@prisma/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { PlusCircle, Trophy, Users, Calendar, LogIn, LogOut, UserPlus } from 'lucide-react'
import { redirect } from 'next/navigation'

type TournamentWithCounts = Prisma.TournamentGetPayload<{
  include: {
    _count: {
      select: { teams: true; matches: true }
    }
  }
}>

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let tournaments: TournamentWithCounts[] = []
  if (user) {
    tournaments = await prisma.tournament.findMany({
      where: { userId: user.id },
      include: {
        _count: {
          select: { teams: true, matches: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    })
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b sticky top-0 bg-background z-10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="font-bold text-xl tracking-tight text-primary">
            Football Master Manager
          </Link>
          <div className="flex items-center gap-2 sm:gap-4">
            {user ? (
              <>
                <span className="text-sm text-muted-foreground hidden md:inline-block">
                  {user.email}
                </span>
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
                    Dashboard
                  </Button>
                </Link>
                <form action={async () => {
                  'use server'
                  const supabase = await createClient()
                  await supabase.auth.signOut()
                  redirect('/')
                }}>
                  <Button variant="outline" size="sm" className="gap-2">
                    <LogOut className="h-4 w-4" />
                    Logout
                  </Button>
                </form>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="outline" size="sm" className="gap-2">
                    <LogIn className="h-4 w-4" />
                    Login
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" className="gap-2">
                    <UserPlus className="h-4 w-4" />
                    <span className="hidden sm:inline">Register</span>
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Tournaments Explorer</h1>
              <p className="text-muted-foreground mt-1">
                {user ? "Manage and view your active and past tournaments." : "View the dashboard to manage your football tournaments."}
              </p>
            </div>
            {user && (
              <Link href="/tournament/create">
                <Button className="w-full sm:w-auto gap-2">
                  <PlusCircle className="h-4 w-4" />
                  Create Tournament
                </Button>
              </Link>
            )}
          </div>

          {!user ? (
            <Card className="flex flex-col items-center justify-center p-8 sm:p-12 text-center border-dashed mt-8">
              <Trophy className="h-16 w-16 text-muted-foreground mb-6" />
              <CardTitle className="text-2xl mb-3">Welcome to Football Master</CardTitle>
              <CardDescription className="max-w-md mb-8 text-base">
                You need to log in to view your tournaments or create new ones. Everything you need to manage leagues, fixtures, scores, and standings!
              </CardDescription>
              <div className="flex gap-4">
                <Link href="/login">
                  <Button className="gap-2" size="lg">
                    <LogIn className="h-4 w-4" />
                    Login
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="outline" className="gap-2" size="lg">
                    <UserPlus className="h-4 w-4" />
                    Register
                  </Button>
                </Link>
              </div>
            </Card>
          ) : tournaments.length === 0 ? (
            <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed mt-8">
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
              {tournaments.map((tournament) => (
                <Card key={tournament.id} className="hover:shadow-md transition-shadow flex flex-col">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-xl line-clamp-1">{tournament.name}</CardTitle>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        tournament.status === 'ACTIVE' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                        tournament.status === 'FINISHED' ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' :
                        'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                      }`}>
                        {tournament.status}
                      </span>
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
      </main>
    </div>
  )
}
