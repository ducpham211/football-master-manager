'use client'

import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Trophy, Users, CheckCircle, Trash2, LayoutGrid, Shuffle, Wand2 } from 'lucide-react'
import { createTournamentAction } from '@/app/tournament/create/actions'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

const FIRST_NAMES = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Võ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương', 'Lý']
const MIDDLE_NAMES = ['Văn', 'Thị', 'Hữu', 'Đức', 'Công', 'Quang', 'Minh', 'Ngọc', 'Hải', 'Tuấn', 'Thanh']
const LAST_NAMES = ['Anh', 'Bảo', 'Cường', 'Dũng', 'Đạt', 'Huy', 'Hùng', 'Hải', 'Khang', 'Khoa', 'Long', 'Nam', 'Nghĩa', 'Phong', 'Phúc', 'Quân', 'Sơn', 'Thắng', 'Thành', 'Trung', 'Việt', 'Vinh', 'Đức', 'Lâm']

// Schema for Step 1
const detailsSchema = z.object({
  name: z.string().min(3, 'Tournament name must be at least 3 characters'),
  type: z.enum(['LEAGUE', 'KNOCKOUT', 'MIXED']),
})

// Schema for single team
const teamSchema = z.object({
  name: z.string().min(2, 'Team name must be at least 2 characters'),
  power_rating: z.number().min(1).max(100),
  group: z.string().optional(),
  players: z.array(z.object({
    name: z.string().min(2, 'Name required'),
    number: z.number().min(1).max(99)
  })).min(1, 'At least 1 player is required per team') // Mandatory requirement
})

// Schema for Step 2
const teamsSchema = z.object({
  teams: z.array(teamSchema)
    .min(4, 'At least 4 teams are required')
    .max(20, 'Maximum 20 teams allowed'),
})

export default function TournamentWizard() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [numGroups, setNumGroups] = useState(2)
  const [activeTeamIdx, setActiveTeamIdx] = useState(0)
  const [quantity, setQuantity] = useState(11)
  
  // Step 1 Form
  const form1 = useForm<z.infer<typeof detailsSchema>>({
    resolver: zodResolver(detailsSchema),
    defaultValues: { name: '', type: 'LEAGUE' },
  })

  // Step 2, 3 & 4 Form
  const form2 = useForm<z.infer<typeof teamsSchema>>({
    resolver: zodResolver(teamsSchema),
    defaultValues: {
      teams: [
        { name: '', power_rating: 70, players: [{ name: '', number: 1 }] },
        { name: '', power_rating: 70, players: [{ name: '', number: 1 }] },
        { name: '', power_rating: 70, players: [{ name: '', number: 1 }] },
        { name: '', power_rating: 70, players: [{ name: '', number: 1 }] },
      ],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form2.control,
    name: 'teams',
  })

  const handleApplyQuantity = () => {
    const newTeams = [...form2.getValues('teams')]
    const currentPlayers = newTeams[activeTeamIdx].players || []
    const currentCount = currentPlayers.length
    
    if (quantity > currentCount) {
      const added = Array.from({ length: quantity - currentCount }).map((_, i) => ({ name: '', number: currentCount + i + 1 }))
      form2.setValue(`teams.${activeTeamIdx}.players`, [...currentPlayers, ...added], { shouldValidate: true })
    } else if (quantity < currentCount) {
      if (confirm(`This will remove ${currentCount - quantity} player rows from the bottom. Proceed?`)) {
        form2.setValue(`teams.${activeTeamIdx}.players`, currentPlayers.slice(0, quantity), { shouldValidate: true })
      } else {
        return;
      }
    }
  }

  const handleGenerateDummy = () => {
    const usedNumbers = new Set<number>()
    const generated = []
    
    // Fill up to the current array length, or at least 1
    const newTeams = [...form2.getValues('teams')]
    const targetLength = newTeams[activeTeamIdx].players?.length > 0 ? newTeams[activeTeamIdx].players.length : 11
    
    for (let i = 0; i < targetLength; i++) {
      const fn = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)]
      const mn = MIDDLE_NAMES[Math.floor(Math.random() * MIDDLE_NAMES.length)]
      const ln = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)]
      
      let num = Math.floor(Math.random() * 99) + 1
      while (usedNumbers.has(num)) {
        num = Math.floor(Math.random() * 99) + 1
      }
      usedNumbers.add(num)
      
      generated.push({ name: `${fn} ${mn} ${ln}`, number: num })
    }
    
    newTeams[activeTeamIdx].players = generated
    form2.setValue(`teams.${activeTeamIdx}.players`, generated, { shouldValidate: true })
    if (targetLength !== quantity) {
        setQuantity(targetLength)
    }
  }

  const handleNextStep1 = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    const isValid = await form1.trigger()
    if (isValid) setStep(2)
  }

  const handleNextStep2 = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    
    const teams = form2.getValues('teams')
    if (teams.length < 4 || teams.length > 20) {
      form2.setError('teams.root', { type: 'manual', message: 'Between 4 and 20 teams are required' })
      return
    }

    const fieldsToTrigger: any[] = []
    teams.forEach((_, i) => {
      fieldsToTrigger.push(`teams.${i}.name`, `teams.${i}.power_rating`)
    })
    
    const isValid = await form2.trigger(fieldsToTrigger)
    if (isValid) {
      setStep(3)
    }
  }

  const handleAutoDivide = () => {
    const teams = [...form2.getValues('teams')]
    for (let i = teams.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [teams[i], teams[j]] = [teams[j], teams[i]];
    }
    
    teams.forEach((team, idx) => {
      const groupChar = String.fromCharCode(65 + (idx % numGroups))
      team.group = groupChar
    })
    
    form2.setValue('teams', teams)
    toast.success('Teams automatically divided into groups')
  }

  const handleClearGroups = () => {
    const teams = form2.getValues('teams').map(t => ({ ...t, group: undefined }))
    form2.setValue('teams', teams)
  }

  const handleNextStep3 = async () => {
    // Validate players
    const isValid = await form2.trigger('teams')
    if (!isValid) {
      toast.error('Please ensure all teams have at least 1 valid player')
      return
    }

    const type = form1.getValues('type')
    if (type === 'MIXED') {
      setStep(4)
    } else {
      setStep(5) // skip groups
    }
  }

  const handleNextStep4 = () => {
    const teams = form2.getValues('teams')
    const hasGroup = teams.some(t => t.group)
    const allHaveGroup = teams.every(t => t.group)
    
    if (hasGroup && !allHaveGroup) {
      toast.error('All teams must be assigned to a group if grouping is used')
      return
    }
    setStep(5)
  }

  const handleSubmitFinal = async () => {
    try {
      setIsSubmitting(true)
      const data1 = form1.getValues()
      const data2 = form2.getValues()
      
      const tournamentId = await createTournamentAction({
        name: data1.name,
        type: data1.type,
        teams: data2.teams,
      })
      toast.success('Tournament created successfully!')
      router.push(`/tournament/${tournamentId}/matches`)
    } catch (error: any) {
      console.error(error)
      toast.error('Failed to create tournament')
      setIsSubmitting(false)
    }
  }

  const getGroupOptions = () => {
    return Array.from({length: numGroups}).map((_, i) => String.fromCharCode(65 + i))
  }

  // RENDER STEP 1
  if (step === 1) {
    return (
      <Card className="w-full max-w-2xl mx-auto shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2 mb-2">
            <Trophy className="text-primary w-6 h-6" />
            <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Step 1</span>
          </div>
          <CardTitle className="text-2xl">Tournament Details</CardTitle>
          <CardDescription>Give your tournament a name and select its format.</CardDescription>
        </CardHeader>
        <CardContent>
          <form id="step1-form" onSubmit={handleNextStep1} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Tournament Name</Label>
              <Input
                id="name"
                placeholder="e.g. Champions League 2026"
                {...form1.register('name')}
                className={form1.formState.errors.name ? 'border-red-500' : ''}
              />
              {form1.formState.errors.name && (
                <p className="text-sm text-red-500">{form1.formState.errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Format</Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div 
                  className={`border rounded-lg p-4 cursor-pointer transition-all ${form1.watch('type') === 'LEAGUE' ? 'border-primary bg-primary/5 shadow-sm' : 'hover:bg-muted/50'}`}
                  onClick={() => form1.setValue('type', 'LEAGUE')}
                >
                  <h3 className="font-medium mb-1">League</h3>
                  <p className="text-sm text-muted-foreground">Round-robin format where everyone plays each other.</p>
                </div>
                <div 
                  className={`border rounded-lg p-4 cursor-pointer transition-all ${form1.watch('type') === 'KNOCKOUT' ? 'border-primary bg-primary/5 shadow-sm' : 'hover:bg-muted/50'}`}
                  onClick={() => form1.setValue('type', 'KNOCKOUT')}
                >
                  <h3 className="font-medium mb-1">Knockout</h3>
                  <p className="text-sm text-muted-foreground">Single elimination bracket format.</p>
                </div>
                <div 
                  className={`border rounded-lg p-4 cursor-pointer transition-all ${form1.watch('type') === 'MIXED' ? 'border-primary bg-primary/5 shadow-sm' : 'hover:bg-muted/50'}`}
                  onClick={() => form1.setValue('type', 'MIXED')}
                >
                  <h3 className="font-medium mb-1">Mixed</h3>
                  <p className="text-sm text-muted-foreground">Group stage followed by Knockout rounds.</p>
                </div>
              </div>
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex justify-end border-t pt-6 bg-muted/20">
          <Button type="submit" form="step1-form">Next Step: Add Teams</Button>
        </CardFooter>
      </Card>
    )
  }

  // RENDER STEP 2
  if (step === 2) {
    return (
      <Card className="w-full max-w-2xl mx-auto shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2 mb-2">
            <Users className="text-primary w-6 h-6" />
            <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Step 2</span>
          </div>
          <CardTitle className="text-2xl">Add Teams</CardTitle>
          <CardDescription>Add the participating teams and their power ratings (1-100).</CardDescription>
        </CardHeader>
        <CardContent>
          <form id="step2-form" onSubmit={handleNextStep2} className="space-y-4">
            <div className="space-y-3">
              {fields.map((field, index) => (
                <div key={field.id} className="flex gap-4 items-start">
                  <div className="flex-1 space-y-1">
                    <Input
                      placeholder={`Team ${index + 1} Name`}
                      {...form2.register(`teams.${index}.name` as const)}
                      className={form2.formState.errors.teams?.[index]?.name ? 'border-red-500' : ''}
                    />
                    {form2.formState.errors.teams?.[index]?.name && (
                      <p className="text-xs text-red-500">{form2.formState.errors.teams[index]?.name?.message}</p>
                    )}
                  </div>
                  <div className="w-32 space-y-1">
                    <Input
                      type="number"
                      placeholder="Power (1-100)"
                      {...form2.register(`teams.${index}.power_rating` as const, { valueAsNumber: true })}
                      className={form2.formState.errors.teams?.[index]?.power_rating ? 'border-red-500' : ''}
                    />
                    {form2.formState.errors.teams?.[index]?.power_rating && (
                      <p className="text-xs text-red-500">Invalid</p>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-red-500"
                    onClick={() => remove(index)}
                    disabled={fields.length <= 4}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
            
            {form2.formState.errors.teams?.root && (
               <p className="text-sm text-red-500 font-medium">{form2.formState.errors.teams.root.message}</p>
            )}

            <Button
              type="button"
              variant="outline"
              className="w-full mt-2"
              onClick={() => append({ name: '', power_rating: 70, players: [{ name: '', number: 1 }] })}
              disabled={fields.length >= 20}
            >
              + Add Another Team
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-between border-t pt-6 bg-muted/20">
          <Button type="button" variant="ghost" onClick={() => setStep(1)}>Back</Button>
          <Button type="submit" form="step2-form">Next Step</Button>
        </CardFooter>
      </Card>
    )
  }

  // RENDER STEP 3 (Players)
  if (step === 3) {
    const activeTeams = form2.watch('teams')
    return (
      <Card className="w-full max-w-3xl mx-auto shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2 mb-2">
            <Users className="text-primary w-6 h-6" />
            <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Step 3</span>
          </div>
          <CardTitle className="text-2xl">Add Players</CardTitle>
          <CardDescription>Mandatory: Every team must have at least 1 player to track goals.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Team Selection Sidebar */}
            <div className="w-full md:w-1/3 flex flex-col gap-2 max-h-[400px] overflow-y-auto md:pr-2 border-b md:border-b-0 md:border-r pb-4 md:pb-0">
              {fields.map((field, index) => (
                <button
                  key={field.id}
                  type="button"
                  onClick={() => { setActiveTeamIdx(index); setQuantity(activeTeams[index]?.players?.length > 0 ? activeTeams[index].players.length : 11) }}
                  className={`text-left px-3 py-2 text-sm rounded-md transition-colors ${activeTeamIdx === index ? 'bg-primary text-primary-foreground font-medium' : 'hover:bg-muted'}`}
                >
                  {activeTeams[index].name || `Team ${index + 1}`}
                  {form2.formState.errors.teams?.[index]?.players && (
                     <span className="ml-2 text-destructive font-bold">*</span>
                  )}
                </button>
              ))}
            </div>
            
            {/* Active Team Player Editor */}
            <div className="flex-1 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold">{activeTeams[activeTeamIdx]?.name || `Team ${activeTeamIdx + 1}`} Players</h3>
                <span className="text-xs font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full whitespace-nowrap">
                    {activeTeams[activeTeamIdx]?.players?.length || 0} Players
                </span>
              </div>

              {/* Toolbar */}
              <div className="flex flex-col sm:flex-row items-start sm:items-end gap-2 border-b pb-4">
                <div className="space-y-1 flex-1 w-full">
                  <Label className="text-xs text-muted-foreground">Desired Squad Size</Label>
                  <div className="flex gap-2">
                    <Input 
                      type="number" 
                      min={1} 
                      max={50} 
                      value={quantity} 
                      onChange={(e) => setQuantity(parseInt(e.target.value) || 11)} 
                      className="h-8 text-sm w-24"
                    />
                    <Button type="button" size="sm" variant="secondary" onClick={handleApplyQuantity} className="h-8 px-3">
                      Apply
                    </Button>
                  </div>
                </div>
                <Button type="button" size="sm" variant="outline" onClick={handleGenerateDummy} className="h-8 gap-1 w-full sm:w-auto" title="Auto-generate dummy names & numbers">
                  <Wand2 className="w-3.5 h-3.5" /> Auto-Fill (Faker)
                </Button>
              </div>

              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2">
                {activeTeams[activeTeamIdx]?.players.map((_, pIdx) => (
                  <div key={pIdx} className="flex gap-2 items-start group">
                    <div className="w-20 space-y-1">
                      <Input
                         type="number"
                         placeholder="No."
                         {...form2.register(`teams.${activeTeamIdx}.players.${pIdx}.number` as const, { valueAsNumber: true })}
                         className={form2.formState.errors.teams?.[activeTeamIdx]?.players?.[pIdx]?.number ? 'border-red-500' : ''}
                      />
                    </div>
                    <div className="flex-1 space-y-1">
                      <Input
                         placeholder="Player Name"
                         {...form2.register(`teams.${activeTeamIdx}.players.${pIdx}.name` as const)}
                         className={form2.formState.errors.teams?.[activeTeamIdx]?.players?.[pIdx]?.name ? 'border-red-500' : ''}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity text-destructive shrink-0"
                      onClick={() => {
                        const newTeams = [...form2.getValues('teams')]
                        newTeams[activeTeamIdx].players.splice(pIdx, 1)
                        form2.setValue('teams', newTeams, { shouldValidate: true })
                      }}
                      disabled={activeTeams[activeTeamIdx]?.players.length <= 1}
                      title="Remove Player"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => {
                  const newTeams = [...form2.getValues('teams')]
                  const nextNum = (newTeams[activeTeamIdx].players.length || 0) + 1
                  newTeams[activeTeamIdx].players.push({ name: '', number: nextNum })
                  form2.setValue('teams', newTeams, { shouldValidate: true })
                }}
              >
                + Add Player
              </Button>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-between border-t pt-6 bg-muted/20">
          <Button type="button" variant="ghost" onClick={() => setStep(2)}>Back</Button>
          <Button onClick={handleNextStep3}>Next Step</Button>
        </CardFooter>
      </Card>
    )
  }

  // RENDER STEP 4 (Groups)
  if (step === 4) {
    const activeTeams = form2.watch('teams')
    return (
      <Card className="w-full max-w-2xl mx-auto shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2 mb-2">
            <LayoutGrid className="text-primary w-6 h-6" />
            <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Step 4</span>
          </div>
          <CardTitle className="text-2xl">Group Division (Optional)</CardTitle>
          <CardDescription>Divide teams into groups for group stage matches. You can auto-divide or manually select groups.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-end gap-4 p-4 bg-muted/30 rounded-lg border flex-wrap">
            <div className="space-y-2 flex-1 min-w-[150px]">
              <Label>Number of Groups</Label>
              <Select value={numGroups.toString()} onValueChange={(v) => setNumGroups(parseInt(v))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select groups" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2">2 Groups</SelectItem>
                  <SelectItem value="4">4 Groups</SelectItem>
                  <SelectItem value="8">8 Groups</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="button" onClick={handleAutoDivide} variant="secondary" className="gap-2">
              <Shuffle className="w-4 h-4" /> Auto Divide
            </Button>
            <Button type="button" onClick={handleClearGroups} variant="outline" className="gap-2">
               Clear
            </Button>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
            {fields.map((field, index) => (
              <div key={field.id} className="flex justify-between items-center p-3 border rounded-md">
                <span className="font-medium">{activeTeams[index]?.name || `Team ${index + 1}`}</span>
                <Select 
                  value={activeTeams[index]?.group || "none"} 
                  onValueChange={(val) => {
                    const t = [...form2.getValues('teams')]
                    t[index].group = val === "none" ? undefined : val
                    form2.setValue('teams', t)
                  }}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="No Group" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No Group</SelectItem>
                    {getGroupOptions().map(g => (
                      <SelectItem key={g} value={g}>Group {g}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
          </div>
        </CardContent>
        <CardFooter className="flex justify-between border-t pt-6 bg-muted/20">
          <Button type="button" variant="ghost" onClick={() => setStep(m => Math.max(1, m - 1))}>Back</Button>
          <Button onClick={handleNextStep4}>Next Step: Review</Button>
        </CardFooter>
      </Card>
    )
  }

  // RENDER STEP 5 (Review & Confirm)
  const d1 = form1.getValues()
  const d2 = form2.getValues()
  
  // Group teams by group for display
  const groupedTeams = d2.teams.reduce((acc, team) => {
    const g = team.group || 'Ungrouped'
    if (!acc[g]) acc[g] = []
    acc[g].push(team)
    return acc
  }, {} as Record<string, typeof d2.teams>)
  
  return (
    <Card className="w-full max-w-2xl mx-auto shadow-sm">
      <CardHeader>
        <div className="flex items-center gap-2 mb-2">
          <CheckCircle className="text-primary w-6 h-6" />
          <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Final Step</span>
        </div>
        <CardTitle className="text-2xl">Review & Create</CardTitle>
        <CardDescription>Confirm the details below. This will automatically generate the schedule.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="p-4 bg-muted/30 rounded-lg border">
          <h3 className="font-semibold text-lg">{d1.name}</h3>
          <p className="text-sm text-muted-foreground mt-1">Format: {d1.type}</p>
          <p className="text-sm text-muted-foreground">Total Teams: {d2.teams.length}</p>
        </div>
        
        <div className="space-y-4">
          <h4 className="font-medium">Participating Teams</h4>
          {Object.entries(groupedTeams).sort().map(([group, teams]) => (
            <div key={group} className="space-y-2">
              <h5 className="text-sm font-semibold text-muted-foreground">{group === 'Ungrouped' ? (Object.keys(groupedTeams).length > 1 ? 'Ungrouped Teams' : '') : `Group ${group}`}</h5>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {teams.map((t, idx) => (
                  <div key={idx} className="flex flex-col text-sm p-3 border rounded bg-background shadow-xs">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-semibold mr-2">{t.name}</span>
                      <span className="text-muted-foreground tabular-nums text-xs font-medium px-1.5 py-0.5 bg-muted rounded">PWR {t.power_rating}</span>
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1.5 mt-1 pt-1 border-t">
                      <Users className="w-3.5 h-3.5" />
                      <span>{t.players.length} Player{t.players.length !== 1 ? 's' : ''}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter className="flex justify-between border-t pt-6 bg-muted/20">
        <Button type="button" variant="ghost" onClick={() => setStep(d1.type === 'MIXED' ? 4 : 3)}>Back</Button>
        <Button onClick={handleSubmitFinal} disabled={isSubmitting} className="min-w-32">
          {isSubmitting ? 'Creating...' : 'Generate Tournament'}
        </Button>
      </CardFooter>
    </Card>
  )
}
