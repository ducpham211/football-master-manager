import Link from 'next/link'
import prisma from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { DeleteTournamentButton } from './delete-button'
import { FinishTournamentButton } from './finish-tournament-button'

export default async function TournamentDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const tournament = await prisma.tournament.findUnique({
    where: { id },
  })

  if (!tournament) {
    notFound()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 border-b pb-4">
        <Link href="/dashboard" className="text-muted-foreground hover:text-foreground transition-colors p-2 -ml-2 rounded-full hover:bg-muted">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">{tournament.name}</h1>
          <p className="text-muted-foreground uppercase text-xs font-semibold tracking-wider mt-1">
            {tournament.type} • {tournament.status}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <FinishTournamentButton tournamentId={tournament.id} status={tournament.status} />
          <DeleteTournamentButton tournamentId={tournament.id} />
        </div>
      </div>

      <div className="flex gap-1 border-b pb-1">
        <Link 
          href={`/tournament/${tournament.id}/matches`} 
          className="px-4 py-2 border-b-2 border-transparent hover:text-primary transition-colors text-sm font-medium"
        >
          Matches
        </Link>
        <Link 
          href={`/tournament/${tournament.id}/standings`} 
          className="px-4 py-2 border-b-2 border-transparent hover:text-primary transition-colors text-sm font-medium"
        >
          Standings
        </Link>
        <Link 
          href={`/tournament/${tournament.id}/teams`} 
          className="px-4 py-2 border-b-2 border-transparent hover:text-primary transition-colors text-sm font-medium"
        >
          Teams
        </Link>
        <Link 
          href={`/tournament/${tournament.id}/statistics`} 
          className="px-4 py-2 border-b-2 border-transparent hover:text-yellow-500 transition-colors text-sm font-medium"
        >
          Awards & Stats
        </Link>
      </div>

      <div className="pt-2">
        {children}
      </div>
    </div>
  )
}
