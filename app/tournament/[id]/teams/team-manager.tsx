'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Trash2, Users, Wand2 } from 'lucide-react'
import { saveTeamPlayersAction } from './actions'
import type { Player, Team } from '@prisma/client'

type TeamWithPlayers = Team & { players: Player[] }

interface TeamManagerProps {
  team: TeamWithPlayers
  tournamentId: string
}

const FIRST_NAMES = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Võ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương', 'Lý']
const MIDDLE_NAMES = ['Văn', 'Thị', 'Hữu', 'Đức', 'Công', 'Quang', 'Minh', 'Ngọc', 'Hải', 'Tuấn', 'Thanh']
const LAST_NAMES = ['Anh', 'Bảo', 'Cường', 'Dũng', 'Đạt', 'Huy', 'Hùng', 'Hải', 'Khang', 'Khoa', 'Long', 'Nam', 'Nghĩa', 'Phong', 'Phúc', 'Quân', 'Sơn', 'Thắng', 'Thành', 'Trung', 'Việt', 'Vinh', 'Đức', 'Lâm']

export function TeamManager({ team, tournamentId }: TeamManagerProps) {
  const [players, setPlayers] = useState<{ id?: string, name: string, number: number | '' }[]>(
    team.players.length > 0 
      ? team.players.map(p => ({ id: p.id, name: p.name, number: p.number }))
      : []
  )
  const [quantity, setQuantity] = useState(team.players.length || 11)
  const [isSaving, setIsSaving] = useState(false)

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = parseInt(e.target.value)
    if (isNaN(val) || val < 0) val = 0
    if (val > 50) val = 50 // sensible max
    setQuantity(val)
  }

  const applyQuantity = () => {
    const currentCount = players.length
    if (quantity > currentCount) {
      const added = Array.from({ length: quantity - currentCount }).map(() => ({ name: '', number: '' as const }))
      setPlayers([...players, ...added])
    } else if (quantity < currentCount) {
      if (confirm(`This will remove ${currentCount - quantity} player rows from the bottom. Proceed?`)) {
        setPlayers(players.slice(0, quantity))
      } else {
        setQuantity(currentCount)
      }
    }
  }

  const generateDummy = () => {
    const usedNumbers = new Set<number>()
    const generated = []
    
    for (let i = 0; i < quantity; i++) {
      const fn = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)]
      const mn = MIDDLE_NAMES[Math.floor(Math.random() * MIDDLE_NAMES.length)]
      const ln = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)]
      
      let num = Math.floor(Math.random() * 99) + 1
      while (usedNumbers.has(num)) {
        num = Math.floor(Math.random() * 99) + 1
      }
      usedNumbers.add(num)
      
      generated.push({ id: players[i]?.id, name: `${fn} ${mn} ${ln}`, number: num })
    }
    
    setPlayers(generated)
  }

  const handleUpdatePlayer = (index: number, field: 'name' | 'number', value: string) => {
    const updated = [...players]
    if (field === 'number') {
      updated[index].number = value === '' ? '' : parseInt(value)
    } else {
      updated[index].name = value
    }
    setPlayers(updated)
  }

  const handleRemoveRow = (index: number) => {
    const updated = players.filter((_, i) => i !== index)
    setPlayers(updated)
    setQuantity(updated.length)
  }

  const handleSave = async () => {
    // Validate
    const invalid = players.some(p => !p.name.trim() || p.number === '')
    if (invalid) {
      return toast.error('Please fill in all player names and numbers')
    }

    setIsSaving(true)
    try {
      await saveTeamPlayersAction(team.id, tournamentId, players as { id?: string, name: string, number: number }[])
      toast.success('Roster saved')
    } catch (err: unknown) {
      toast.error('Failed to save roster')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="bg-muted/30 pb-4 border-b">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg line-clamp-1" title={team.name}>{team.name}</CardTitle>
          <span className="text-xs font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full whitespace-nowrap">
            {players.length} Players
          </span>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 p-4 flex flex-col gap-4">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-2 border-b pb-4">
          <div className="space-y-1 flex-1 w-full">
            <Label className="text-xs text-muted-foreground">Desired Squad Size</Label>
            <div className="flex gap-2">
              <Input 
                type="number" 
                min={0} 
                max={50} 
                value={quantity} 
                onChange={handleQuantityChange} 
                className="h-8 text-sm"
              />
              <Button size="sm" variant="secondary" onClick={applyQuantity} className="h-8 px-3">
                Apply
              </Button>
            </div>
          </div>
          <Button size="sm" variant="outline" onClick={generateDummy} className="h-8 gap-1 w-full sm:w-auto" title="Auto-generate dummy names & numbers">
            <Wand2 className="w-3.5 h-3.5" /> Auto
          </Button>
        </div>

        {/* Players List */}
        <div className="flex-1 overflow-y-auto max-h-[350px] pr-2 space-y-2">
          {players.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No players added yet. Set a squad size and apply to start.
            </p>
          ) : (
            players.map((player, index) => (
              <div key={index} className="flex gap-2 items-center group">
                <Input 
                  placeholder="No." 
                  type="number" 
                  className="w-16 h-8 text-center text-sm font-mono" 
                  value={player.number}
                  onChange={(e) => handleUpdatePlayer(index, 'number', e.target.value)}
                />
                <Input 
                  placeholder="Player Name" 
                  className="flex-1 h-8 text-sm" 
                  value={player.name}
                  onChange={(e) => handleUpdatePlayer(index, 'name', e.target.value)}
                />
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="w-8 h-8 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity text-destructive shrink-0"
                  onClick={() => handleRemoveRow(index)}
                  title="Remove Player"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))
          )}
        </div>

        {/* Save Button */}
        <Button 
          className="w-full mt-auto gap-2" 
          onClick={handleSave} 
          disabled={isSaving || players.length === 0}
        >
          <Users className="w-4 h-4" /> 
          {isSaving ? 'Saving Roster...' : 'Save Roster'}
        </Button>
      </CardContent>
    </Card>
  )
}
