'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { generateKnockoutPhaseAction } from '../actions'
import { toast } from 'sonner'
import { Trophy } from 'lucide-react'

export function GenerateKnockoutButton({ tournamentId }: { tournamentId: string }) {
  const [isGenerating, setIsGenerating] = useState(false)

  const handleGenerate = async () => {
    try {
      setIsGenerating(true)
      await generateKnockoutPhaseAction(tournamentId)
      toast.success('Knockout phase generated successfully!')
    } catch (error: any) {
      toast.error(error.message || 'Failed to generate knockout phase')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Button 
      onClick={handleGenerate} 
      disabled={isGenerating}
      className="gap-2 mb-6 w-full md:w-auto"
    >
      <Trophy className="w-4 h-4" />
      {isGenerating ? 'Generating...' : 'Generate Knockout Phase'}
    </Button>
  )
}
