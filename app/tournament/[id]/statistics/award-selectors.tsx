'use client'

import { useState } from 'react'
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select'
import { updateAwardAction } from './actions'
import { toast } from 'sonner'
import type { Player, Team } from '@prisma/client'

type PlayerWithTeam = Player & { team: Team }

export function AwardSelectors({ 
  type, 
  tournamentId, 
  currentId, 
  players 
}: { 
  type: 'player' | 'goalkeeper'
  tournamentId: string
  currentId: string | null
  players: PlayerWithTeam[] 
}) {
  const [isUpdating, setIsUpdating] = useState(false)

  // Group players by team for the multiselect
  const teams = Array.from(new Set(players.map(p => p.team.id))).map(teamId => {
    return {
      id: teamId,
      name: players.find(p => p.team.id === teamId)?.team.name || 'Unknown',
      players: players.filter(p => p.team.id === teamId)
    }
  })

  const handleSelect = async (playerId: string) => {
    setIsUpdating(true)
    try {
      await updateAwardAction(tournamentId, type, playerId)
      toast.success('Award updated')
    } catch (err: unknown) {
      toast.error('Failed to update award')
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <Select 
      value={currentId || ''} 
      onValueChange={handleSelect}
      disabled={isUpdating}
    >
      <SelectTrigger className="w-[140px] h-8 text-xs">
        <SelectValue placeholder="Select..." />
      </SelectTrigger>
      <SelectContent>
        {teams.map(team => (
          <SelectGroup key={team.id}>
            <SelectLabel className="text-xs uppercase text-muted-foreground">{team.name}</SelectLabel>
            {team.players.map(p => (
              <SelectItem key={p.id} value={p.id} className="text-sm">
                {p.number} - {p.name}
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  )
}
