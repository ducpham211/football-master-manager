'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Trash2 } from 'lucide-react'
import { deleteTournamentAction } from './actions'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export function DeleteTournamentButton({ tournamentId }: { tournamentId: string }) {
  const [isDeleting, setIsDeleting] = useState(false)
  const router = useRouter()

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this tournament? This action cannot be undone.')) {
      return
    }

    try {
      setIsDeleting(true)
      await deleteTournamentAction(tournamentId)
      toast.success('Tournament deleted successfully')
      setTimeout(() => {
        router.push('/dashboard')
      }, 500)
    } catch (error) {
      toast.error('Failed to delete tournament')
      setIsDeleting(false)
    }
  }

  return (
    <Button 
      variant="destructive" 
      size="sm" 
      className="gap-2" 
      onClick={handleDelete}
      disabled={isDeleting}
    >
      <Trash2 className="w-4 h-4" />
      {isDeleting ? 'Deleting...' : 'Delete Tournament'}
    </Button>
  )
}
