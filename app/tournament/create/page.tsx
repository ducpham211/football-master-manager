import TournamentWizard from '@/components/tournament/tournament-wizard'

export default function CreateTournamentPage() {
  return (
    <div className="py-6">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight">Create a New Tournament</h1>
        <p className="text-muted-foreground mt-2 max-w-lg mx-auto">
          Setup your custom league or knockout competition in just three easy steps. Let the system handle the scheduling.
        </p>
      </div>

      <TournamentWizard />
    </div>
  )
}
