'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Trash2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'
import type { Match, Team, MatchEvent } from '@prisma/client'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { updateMatchResultAction, deleteMatchAction } from './actions-custom'
import { toast } from 'sonner'

type MatchWithTeams = Match & { homeTeam: Team; awayTeam: Team; events: MatchEvent[] }
type MatchEventData = { playerId: string; type: 'GOAL' | 'YELLOW_CARD' | 'RED_CARD' }

export function ClientMatchCard({ 
  match, 
  simulateAction,
  homeTeamPlayers = [],
  awayTeamPlayers = []
}: { 
  match: MatchWithTeams
  simulateAction: (id: string) => Promise<void>
  homeTeamPlayers?: { id: string, name: string, number: number }[]
  awayTeamPlayers?: { id: string, name: string, number: number }[]
}) {
  const [isSimulating, setIsSimulating] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [open, setOpen] = useState(false)
  
  const [hScore, setHScore] = useState(match.homeScore ?? 0)
  const [aScore, setAScore] = useState(match.awayScore ?? 0)
  const [notes, setNotes] = useState(match.notes ?? '')
  const [events, setEvents] = useState<MatchEventData[]>(
    match.events ? match.events.map(e => ({ playerId: e.playerId, type: e.type as any })) : []
  )
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this match?')) return
    setIsDeleting(true)
    try {
      await deleteMatchAction(match.id, match.tournamentId)
      toast.success('Match deleted')
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast.error(err.message || 'Failed to delete match')
      } else {
        toast.error('Failed to delete match')
      }
    } finally {
      setIsDeleting(false)
    }
  }

  const handleSimulate = async () => {
    setIsSimulating(true)
    try {
      await simulateAction(match.id)
    } finally {
      setIsSimulating(false)
    }
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsUpdating(true)
    try {
      await updateMatchResultAction(match.id, hScore, aScore, notes, events)
      toast.success('Match updated')
      setOpen(false)
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast.error(err.message)
      } else {
        toast.error('Error updating match')
      }
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="relative overflow-hidden group hover:shadow-md transition-all">
        {match.status === 'FINISHED' && (
          <motion.div 
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            className="absolute top-0 inset-x-0 h-1 bg-green-500 origin-left"
          />
        )}
        
        <CardContent className="p-4 flex flex-col items-center justify-center min-h-[140px]">
          
          {/* Status Badges */}
          <div className="absolute top-3 left-3 flex gap-2">
            {match.status === 'FINISHED' ? (
              <span className="text-[10px] font-bold bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full">
                FT
              </span>
            ) : (
              <span className="text-[10px] uppercase font-bold bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full">
                Pending
              </span>
            )}
          </div>

          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" onClick={handleDelete} disabled={isDeleting} className="w-8 h-8 text-destructive hover:bg-destructive/10 hover:text-destructive">
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex w-full items-center justify-between gap-4 mt-4">
            {/* Home Team */}
            <div className="flex-1 text-right">
              <p className="font-semibold text-sm leading-tight line-clamp-2">
                {match.homeTeam.name}
              </p>
              <span className="text-xs text-muted-foreground opacity-50">PWR {match.homeTeam.power_rating}</span>
            </div>

            {/* Score Board */}
            <motion.div 
              key={match.status}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex-shrink-0 flex items-center justify-center bg-muted rounded-md px-3 py-2 font-mono text-xl font-bold min-w-[70px]"
            >
              {match.status === 'FINISHED' ? (
                <span>{match.homeScore} - {match.awayScore}</span>
              ) : (
                <span className="text-muted-foreground opacity-50">VS</span>
              )}
            </motion.div>

            {/* Away Team */}
            <div className="flex-1 text-left">
              <p className="font-semibold text-sm leading-tight line-clamp-2">
                {match.awayTeam.name}
              </p>
              <span className="text-xs text-muted-foreground opacity-50">PWR {match.awayTeam.power_rating}</span>
            </div>
          </div>

          {/* Goal Scorers */}
          {match.status === 'FINISHED' && (
            <div className="w-full flex justify-between mt-3 text-xs text-muted-foreground px-2">
              <div className="flex-1 text-right flex flex-col gap-0.5 border-r pr-4 border-border/50">
                {(() => {
                  const goals = match.events?.filter(e => e.type === 'GOAL' && homeTeamPlayers.some(p => p.id === e.playerId)) || []
                  const grouped = goals.reduce((acc, curr) => { acc[curr.playerId] = (acc[curr.playerId] || 0) + 1; return acc }, {} as Record<string, number>)
                  return Object.entries(grouped).map(([playerId, count], idx) => {
                    const player = homeTeamPlayers.find(p => p.id === playerId)
                    return <span key={idx}>{player?.name || 'Unknown'} {count > 1 ? `(${count})` : ''} ⚽</span>
                  })
                })()}
              </div>
              <div className="min-w-[50px] mx-2"></div>
              <div className="flex-1 text-left flex flex-col gap-0.5 border-l pl-4 border-border/50">
                {(() => {
                  const goals = match.events?.filter(e => e.type === 'GOAL' && awayTeamPlayers.some(p => p.id === e.playerId)) || []
                  const grouped = goals.reduce((acc, curr) => { acc[curr.playerId] = (acc[curr.playerId] || 0) + 1; return acc }, {} as Record<string, number>)
                  return Object.entries(grouped).map(([playerId, count], idx) => {
                    const player = awayTeamPlayers.find(p => p.id === playerId)
                    return <span key={idx}>⚽ {player?.name || 'Unknown'} {count > 1 ? `(${count})` : ''}</span>
                  })
                })()}
              </div>
            </div>
          )}

          {match.status === 'FINISHED' && match.notes && (
            <div className="w-full text-center mt-3 text-xs italic text-muted-foreground">
              * {match.notes}
            </div>
          )}

          {/* Simulate/Update Buttons */}
          <div className="mt-4 pt-4 border-t w-full flex justify-center opacity-0 group-hover:opacity-100 transition-opacity gap-2">
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="flex-1 text-xs">
                  {match.status === 'FINISHED' ? 'Edit Result' : 'Enter Result'}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Update Match Result</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleUpdate} className="space-y-4 pt-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-2 flex-1 text-center">
                      <Label>{match.homeTeam.name}</Label>
                      <Input type="number" min={0} value={hScore} onChange={e => setHScore(parseInt(e.target.value) || 0)} className="text-center text-lg font-bold" />
                    </div>
                    <span className="font-bold text-xl">-</span>
                    <div className="space-y-2 flex-1 text-center">
                      <Label>{match.awayTeam.name}</Label>
                      <Input type="number" min={0} value={aScore} onChange={e => setAScore(parseInt(e.target.value) || 0)} className="text-center text-lg font-bold" />
                    </div>
                  </div>
                  
                  {/* Events Section */}
                  <div className="space-y-2 border-t pt-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-semibold">Match Events</Label>
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="sm" 
                        onClick={() => setEvents([...events, { playerId: '', type: 'GOAL' }])}
                      >
                        Add Event
                      </Button>
                    </div>
                    
                    {events.length === 0 ? (
                      <p className="text-xs text-muted-foreground text-center py-2">No events recorded yet.</p>
                    ) : (
                      <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2">
                        {events.map((ev, idx) => (
                          <div key={idx} className="flex gap-2 items-center">
                            <select 
                              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                              value={ev.playerId}
                              onChange={(e) => {
                                const newEvents = [...events];
                                newEvents[idx].playerId = e.target.value;
                                setEvents(newEvents);
                              }}
                            >
                              <option value="" disabled>Select Player</option>
                              <optgroup label={match.homeTeam.name}>
                                {homeTeamPlayers.map(p => (
                                  <option key={p.id} value={p.id}>{p.number} - {p.name}</option>
                                ))}
                              </optgroup>
                              <optgroup label={match.awayTeam.name}>
                                {awayTeamPlayers.map(p => (
                                  <option key={p.id} value={p.id}>{p.number} - {p.name}</option>
                                ))}
                              </optgroup>
                            </select>
                            
                            <select 
                              className="flex h-9 w-[140px] rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                              value={ev.type}
                              onChange={(e) => {
                                const newEvents = [...events];
                                newEvents[idx].type = e.target.value as any;
                                setEvents(newEvents);
                              }}
                            >
                              <option value="GOAL">⚽ Goal</option>
                              <option value="YELLOW_CARD">🟨 Yellow</option>
                              <option value="RED_CARD">🟥 Red</option>
                            </select>

                            <Button 
                              type="button" 
                              variant="ghost" 
                              size="icon" 
                              className="w-8 h-8 text-destructive"
                              onClick={() => {
                                const newEvents = events.filter((_, i) => i !== idx);
                                setEvents(newEvents);
                              }}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 border-t pt-4">
                    <Label>Notes (Optional)</Label>
                    <Input placeholder="e.g. Won on penalties 4-3" value={notes} onChange={e => setNotes(e.target.value)} />
                  </div>
                  <Button type="submit" className="w-full" disabled={isUpdating}>
                    {isUpdating ? 'Saving...' : 'Save Result'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            {match.status === 'PENDING' && (
              <Button 
                onClick={handleSimulate} 
                disabled={isSimulating}
                size="sm" 
                variant="secondary" 
                className="flex-1 text-xs"
              >
                {isSimulating ? 'Simulating...' : 'Auto Sim'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
