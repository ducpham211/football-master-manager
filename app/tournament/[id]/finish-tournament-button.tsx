'use client'

import { Button } from '@/components/ui/button'
import { CheckCircle } from 'lucide-react'
import { useState } from 'react'
import { finishTournamentAction } from './actions'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

export function FinishTournamentButton({ tournamentId, status }: { tournamentId: string, status: string }) {
  const [isFinishing, setIsFinishing] = useState(false)

  if (status === 'FINISHED') return null

  const handleFinish = async () => {
    setIsFinishing(true)
    try {
      await finishTournamentAction(tournamentId)
      toast.success('Tournament marked as FINISHED')
    } catch (_) {
      toast.error('Failed to finish tournament')
    } finally {
      setIsFinishing(false)
    }
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" className="gap-2 text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200">
          <CheckCircle className="w-4 h-4" /> Finish Tournament
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Finish Tournament?</AlertDialogTitle>
          <AlertDialogDescription>
            This action will mark the tournament as FINISHED. Are you sure you want to proceed?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction 
            onClick={handleFinish} 
            disabled={isFinishing}
            className="bg-green-600 hover:bg-green-700"
          >
            {isFinishing ? 'Finishing...' : 'Yes, Finish'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
