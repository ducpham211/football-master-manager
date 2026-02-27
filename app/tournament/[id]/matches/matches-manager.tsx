'use client'

import { useState } from 'react'
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Button } from '@/components/ui/button'
import { GripVertical, Plus, Trash2 } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { addRoundAction, addMatchToRoundAction, reorderRoundsAction, deleteRoundAction } from './actions-custom'
import { ClientMatchCard } from './client-match-card'
import { toast } from 'sonner'
import type { Match, Team, Tournament, Player, MatchEvent } from '@prisma/client'

type TeamWithPlayers = Team & { players: Player[] }
type MatchWithTeams = Match & { homeTeam: Team; awayTeam: Team; events: MatchEvent[] }
type TournamentData = Tournament & { teams: TeamWithPlayers[], matches: MatchWithTeams[] }

const ROUND_OPTIONS = [
  "Vòng bảng",
  "Vòng 1/32",
  "Vòng 1/16",
  "Vòng 1/8",
  "Tứ kết",
  "Bán kết",
  "Tranh hạng 3",
  "Chung kết"
]

interface MatchesManagerProps {
  tournament: TournamentData
  simulateAction: (id: string) => Promise<void>
}

function SortableRoundItem({ 
  round, 
  matches, 
  teams, 
  tournamentId, 
  simulateAction 
}: { 
  round: string
  matches: MatchWithTeams[]
  teams: Team[]
  tournamentId: string
  simulateAction: (id: string) => Promise<void>
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: round })
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const [openMatchDialog, setOpenMatchDialog] = useState(false)
  const [homeTeam, setHomeTeam] = useState('')
  const [awayTeam, setAwayTeam] = useState('')
  const [date, setDate] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDeleteRound = async () => {
    if (!confirm(`Are you sure you want to delete round "${round}" and all its matches?`)) return
    setIsDeleting(true)
    try {
      await deleteRoundAction(tournamentId, round)
      toast.success('Round deleted')
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast.error(err.message || 'Failed to delete round')
      } else {
        toast.error('Failed to delete round')
      }
    } finally {
      setIsDeleting(false)
    }
  }

  const handleAddMatch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!homeTeam || !awayTeam) return toast.error('Please select both teams')
    if (homeTeam === awayTeam) return toast.error('Teams must be different')

    setIsSubmitting(true)
    try {
      await addMatchToRoundAction(tournamentId, round, homeTeam, awayTeam, date || undefined)
      toast.success('Match added')
      setOpenMatchDialog(false)
      setHomeTeam('')
      setAwayTeam('')
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast.error(err.message || 'Failed to add match')
      } else {
        toast.error('Failed to add match')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div ref={setNodeRef} style={style} className="bg-card border rounded-lg p-6 mb-6">
      <div className="flex items-center justify-between border-b pb-4 mb-4">
        <div className="flex items-center gap-2">
          <div {...attributes} {...listeners} className="cursor-grab text-muted-foreground hover:text-foreground">
            <GripVertical className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold">{round}</h2>
        </div>
        
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" onClick={handleDeleteRound} disabled={isDeleting} className="text-destructive hover:bg-destructive/10 hover:text-destructive">
            <Trash2 className="w-4 h-4" />
          </Button>
          <Dialog open={openMatchDialog} onOpenChange={setOpenMatchDialog}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="gap-2">
                <Plus className="w-4 h-4" /> Add Match
              </Button>
            </DialogTrigger>
            <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Match to {round}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddMatch} className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Home Team</Label>
                  <Select value={homeTeam} onValueChange={setHomeTeam}>
                    <SelectTrigger><SelectValue placeholder="Select team" /></SelectTrigger>
                    <SelectContent>
                      {teams.map(t => (
                        <SelectItem key={`home-${t.id}`} value={t.id}>{t.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Away Team</Label>
                  <Select value={awayTeam} onValueChange={setAwayTeam}>
                    <SelectTrigger><SelectValue placeholder="Select team" /></SelectTrigger>
                    <SelectContent>
                      {teams.map(t => (
                        <SelectItem key={`away-${t.id}`} value={t.id}>{t.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Date (Optional)</Label>
                <Input type="datetime-local" value={date} onChange={e => setDate(e.target.value)} />
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'Adding...' : 'Add Match'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {matches.length === 0 ? (
        <p className="text-muted-foreground text-sm text-center py-4">No matches in this round yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {matches.map(m => {
            const castedTeams = teams as unknown as TeamWithPlayers[]
            const homeT = castedTeams.find(t => t.id === m.homeTeamId)
            const awayT = castedTeams.find(t => t.id === m.awayTeamId)
            return (
              <ClientMatchCard 
                key={m.id} 
                match={m} 
                simulateAction={simulateAction} 
                homeTeamPlayers={homeT?.players || []}
                awayTeamPlayers={awayT?.players || []}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}

export function MatchesManager({ tournament, simulateAction }: MatchesManagerProps) {
  const defaultRounds = Array.from(new Set(tournament.matches.map(m => m.round).filter(Boolean))) as string[]
  // In case roundOrders is empty but there are automatically generated matches (e.g. from create flow)
  const initialRoundOrders = tournament.roundOrders.length > 0 ? tournament.roundOrders : defaultRounds

  const [roundOrders, setRoundOrders] = useState<string[]>(initialRoundOrders)
  const [openRoundDialog, setOpenRoundDialog] = useState(false)
  const [newRoundName, setNewRoundName] = useState('')
  const [isAddingRound, setIsAddingRound] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      const oldIndex = roundOrders.indexOf(active.id.toString())
      const newIndex = roundOrders.indexOf(over.id.toString())
      const newSorted = arrayMove(roundOrders, oldIndex, newIndex)
      setRoundOrders(newSorted)
      try {
        await reorderRoundsAction(tournament.id, newSorted)
      } catch (err: unknown) {
        toast.error('Failed to save round order')
      }
    }
  }

  const handleAddRound = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newRoundName.trim()) return toast.error('Round name required')
    setIsAddingRound(true)
    try {
      await addRoundAction(tournament.id, newRoundName)
      setRoundOrders([...roundOrders, newRoundName])
      toast.success('Round added')
      setOpenRoundDialog(false)
      setNewRoundName('')
    } catch (err: unknown) {
      if (err instanceof Error) toast.error(err.message)
      else toast.error('Failed to add round')
    } finally {
      setIsAddingRound(false)
    }
  }

  return (
    <div className="space-y-6 pb-20">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={roundOrders} strategy={verticalListSortingStrategy}>
          {roundOrders.map(round => {
            const matchesInRound = tournament.matches.filter(m => m.round === round)
            return (
              <SortableRoundItem 
                key={round} 
                round={round} 
                matches={matchesInRound} 
                teams={tournament.teams} 
                tournamentId={tournament.id}
                simulateAction={simulateAction}
              />
            )
          })}
        </SortableContext>
      </DndContext>

      {roundOrders.length === 0 && (
        <div className="text-center py-12 text-muted-foreground bg-muted/20 border border-dashed rounded-lg">
          No rounds created yet. Create one to start adding matches.
        </div>
      )}

      <div className="flex justify-center mt-8">
        <Dialog open={openRoundDialog} onOpenChange={setOpenRoundDialog}>
          <DialogTrigger asChild>
            <Button size="lg" className="w-full max-w-sm gap-2">
              <Plus className="w-5 h-5" /> Add New Round
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Round</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddRound} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Round Name</Label>
                <Select value={newRoundName} onValueChange={setNewRoundName}>
                  <SelectTrigger><SelectValue placeholder="Select round" /></SelectTrigger>
                  <SelectContent>
                    {ROUND_OPTIONS.map(opt => (
                      <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full" disabled={isAddingRound}>
                {isAddingRound ? 'Saving...' : 'Save Round'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
