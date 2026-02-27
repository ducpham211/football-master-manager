import prisma from '@/lib/prisma'
import { Trophy } from 'lucide-react'

export default async function StandingsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const standings = await prisma.standing.findMany({
    where: { tournamentId: id },
    include: {
      team: true
    },
    orderBy: [
      { points: 'desc' },
      { goalDifference: 'desc' },
      { goalsFor: 'desc' }
    ]
  })

  // Group standings by team.group
  const groupedStandings: Record<string, typeof standings> = {}
  standings.forEach(row => {
    const groupName = row.team.group || 'Standings'
    if (!groupedStandings[groupName]) {
      groupedStandings[groupName] = []
    }
    groupedStandings[groupName].push(row)
  })

  // Sort groups alphabetically
  const groupNames = Object.keys(groupedStandings).sort()

  return (
    <div className="w-full overflow-x-auto pb-8 space-y-12">
      {groupNames.map(groupName => {
        const groupData = groupedStandings[groupName]
        return (
          <div key={groupName} className="min-w-[800px]">
            {groupName !== 'Standings' && (
              <h3 className="text-xl font-bold mb-4 flex items-center gap-3 text-foreground/90 pl-1">
                <span className="w-2 h-6 bg-primary rounded-full inline-block shadow-sm"></span>
                {groupName}
              </h3>
            )}
            <table className="w-full text-sm text-left border-collapse shadow-sm rounded-lg overflow-hidden border">
              <thead className="bg-muted text-muted-foreground font-semibold text-xs uppercase sticky top-0">
                <tr>
                  <th className="px-4 py-3 text-center w-12 border-b">#</th>
                  <th className="px-4 py-3 border-b">Club</th>
                  <th className="px-4 py-3 text-center w-12 border-b" title="Played">MP</th>
                  <th className="px-4 py-3 text-center w-12 border-b" title="Won">W</th>
                  <th className="px-4 py-3 text-center w-12 border-b" title="Drawn">D</th>
                  <th className="px-4 py-3 text-center w-12 border-b" title="Lost">L</th>
                  <th className="px-4 py-3 text-center w-12 border-b" title="Goals For">GF</th>
                  <th className="px-4 py-3 text-center w-12 border-b" title="Goals Against">GA</th>
                  <th className="px-4 py-3 text-center w-16 border-b" title="Goal Difference">GD</th>
                  <th className="px-4 py-3 text-center w-16 border-b text-foreground bg-muted/80">Pts</th>
                </tr>
              </thead>
              <tbody className="divide-y bg-card text-card-foreground">
                {groupData.map((row, index) => {
                  const position = index + 1
                  // Top 3 gets special styling (Champions League spots in real life often) or Top 2 for groups
                  const isTop = groupName === 'Standings' ? position <= 3 : position <= 2
                  // Bottom relegated
                  const isBottom = groupName === 'Standings' 
                    ? position > groupData.length - 3 && groupData.length > 6
                    : position > groupData.length - 1 && groupData.length > 4

                  return (
                    <tr 
                      key={row.id} 
                      className={`
                        hover:bg-muted/50 transition-colors
                        ${isTop ? 'bg-green-50/50 dark:bg-green-950/20' : ''}
                      `}
                    >
                      <td className="px-4 py-3 text-center">
                        <div className="flex justify-center items-center h-full">
                          {position === 1 ? (
                            <div className="bg-yellow-400 text-yellow-950 rounded-full w-6 h-6 flex items-center justify-center font-bold text-xs shadow-sm"><Trophy className="w-3 h-3" /></div>
                          ) : (
                            <span className={`font-semibold ${isTop ? 'text-green-600 dark:text-green-500' : isBottom ? 'text-red-500' : 'text-muted-foreground'}`}>
                              {position}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-medium flex items-center gap-2">
                        {row.team.name}
                        <span className="text-[10px] text-muted-foreground ml-2 opacity-60 bg-muted px-1.5 py-0.5 rounded-sm">PWR {row.team.power_rating}</span>
                      </td>
                      <td className="px-4 py-3 text-center font-medium">{row.played}</td>
                      <td className="px-4 py-3 text-center text-muted-foreground">{row.won}</td>
                      <td className="px-4 py-3 text-center text-muted-foreground">{row.drawn}</td>
                      <td className="px-4 py-3 text-center text-muted-foreground">{row.lost}</td>
                      <td className="px-4 py-3 text-center text-muted-foreground">{row.goalsFor}</td>
                      <td className="px-4 py-3 text-center text-muted-foreground">{row.goalsAgainst}</td>
                      <td className="px-4 py-3 text-center font-medium">
                        {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-base bg-muted/20">
                        {row.points}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            
            {groupData.length > 0 && (
              <div className="mt-3 flex gap-6 text-xs text-muted-foreground px-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-50/80 dark:bg-green-950/80 border border-green-200 dark:border-green-800 rounded-sm"></div>
                  <span>{groupName === 'Standings' ? 'Championship Round' : 'Next Round'}</span>
                </div>
                {((groupName === 'Standings' && groupData.length > 6) || (groupName !== 'Standings' && groupData.length > 4)) && (
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 border border-red-200 dark:border-red-900 rounded-sm"></div>
                    <span>{groupName === 'Standings' ? 'Relegation' : 'Eliminated'}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
