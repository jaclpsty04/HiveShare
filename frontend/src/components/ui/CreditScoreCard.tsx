// src/components/ui/CreditScoreCard.tsx
interface CreditScoreCardProps {
  score: number
}

function getCreditLevel(score: number): string {
  if (score >= 85) return 'Excellent'
  if (score >= 70) return 'Good'
  if (score >= 60) return 'Fair'
  return 'Low'
}

// choose a color from red -> orange -> green based on score
function getCreditColor(score: number): string {
  if (score >= 85) return '#22c55e' // bright green
  if (score >= 70) return '#4ade80' // softer green
  if (score >= 60) return '#f97316' // orange
  return '#ef4444' // red
}

export function CreditScoreCard({ score }: CreditScoreCardProps) {
  const level = getCreditLevel(score)
  const color = getCreditColor(score)

  return (
    <div className="credit-card">
      <div className="credit-label">Credit score</div>

      <div className="credit-score" style={{ color }}>
        {score}
      </div>

      <div className="credit-level-row">
        <span className="credit-level">{level}</span>
        <span
          className="credit-level-indicator"
          style={{ backgroundColor: color }}
        />
      </div>
    </div>
  )
}
