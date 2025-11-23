// src/pages/ProfilePage.tsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Card,
  CardBody,
  CardHeader,
  CardSubtitle,
  CardTitle,
} from '../components/ui/Card'
import { CreditScoreCard } from '../components/ui/CreditScoreCard'
import { useAuth } from '../authContext'

export function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const [creditScore, setCreditScore] = useState<number | null>(null)
  
  // Refresh user info when component mounts or user changes
  useEffect(() => {
    if (user) {
      refreshUser().then(() => {
        // Update local state after refresh
        if (user) {
          setCreditScore(user.creditScore)
        }
      })
    }
  }, [user, refreshUser])
  
  if (!user) {
    return (
      <div className="page">
        <Link to="/" className="page-back-link">
          ← Back to home
        </Link>
        <header className="page-header" style={{ marginTop: 8 }}>
          <h1 className="page-title">My profile</h1>
          <p className="page-subtitle">
            Please log in to view your profile.
          </p>
        </header>
      </div>
    )
  }
  
  const currentUser = {
    id: String(user.id),
    name: user.name,
    email: '', // Email not in login response
    creditScore: creditScore !== null ? creditScore : user.creditScore,
  }
  
  const creditLogs: Array<{ id: string; type: 'complete' | 'cancel'; delta: number; time: string; desc: string }> = [] // Credit logs not yet implemented in backend

  return (
    <div className="page">
      <Link to="/" className="page-back-link">
        ← Back to home
      </Link>

      <header className="page-header" style={{ marginTop: 8 }}>
        <h1 className="page-title">My profile</h1>
        <p className="page-subtitle">
          Your campus identity, credit score and recent activity.
        </p>
      </header>

      <div className="layout-two-column">
        {/* Left: basic info + credit events */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Basic info</CardTitle>
              <CardSubtitle>
                Account information linked to your campus identity.
              </CardSubtitle>
            </CardHeader>
            <CardBody>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 16,
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: '999px',
                    background: '#e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 600,
                    fontSize: '1.2rem',
                    color: '#111827',
                  }}
                >
                  {currentUser.name[0]?.toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 500 }}>{currentUser.name}</div>
                  <div style={{ fontSize: '0.9rem', color: '#64748b' }}>
                    {currentUser.email}
                  </div>
                </div>
              </div>

              <dl
                style={{
                  display: 'grid',
                  gridTemplateColumns: '130px 1fr',
                  rowGap: 6,
                }}
              >
                <dt style={{ color: '#64748b', fontSize: '0.9rem' }}>Campus</dt>
                <dd>Example University</dd>
                <dt style={{ color: '#64748b', fontSize: '0.9rem' }}>Joined</dt>
                <dd>Demo hackathon build</dd>
              </dl>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent credit events</CardTitle>
              <CardSubtitle>
                How your score changed based on completed and cancelled orders.
              </CardSubtitle>
            </CardHeader>
            <CardBody>
              {creditLogs.length === 0 ? (
                <p style={{ fontSize: '0.9rem', color: '#64748b' }}>
                  No credit history yet. Complete your first group buy or ride to
                  build your score.
                </p>
              ) : (
                <ul className="list-plain">
                  {creditLogs.map(log => (
                    <li
                      key={log.id}
                      style={{
                        padding: '8px 10px',
                        borderRadius: 10,
                        background: '#f8fafc',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <span style={{ fontWeight: 500 }}>{log.desc}</span>
                        <span
                          style={{
                            color: log.delta > 0 ? '#15803d' : '#b91c1c',
                            fontWeight: 600,
                          }}
                        >
                          {log.delta > 0 ? `+${log.delta}` : log.delta}
                        </span>
                      </div>
                      <span
                        style={{ fontSize: '0.85rem', color: '#64748b' }}
                      >
                        {log.time}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Right: credit summary + tips */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card>
            <CardHeader>
              <CardTitle>Credit score</CardTitle>
              <CardSubtitle>
                Your campus reputation based on attendance, cancellations and
                reviews.
              </CardSubtitle>
            </CardHeader>
            <CardBody>
              <CreditScoreCard score={currentUser.creditScore} />
              <p
                style={{
                  marginTop: 12,
                  fontSize: '0.9rem',
                  color: '#64748b',
                }}
              >
                Higher credit scores unlock more sensitive features like room
                share and high-value group orders. Keep completing orders on time
                to increase your score.
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tips to improve</CardTitle>
            </CardHeader>
            <CardBody>
              <ul className="list-plain">
                <li>• Only join orders you are confident you can attend.</li>
                <li>• Avoid last-minute cancellations whenever possible.</li>
                <li>• Leave fair, constructive reviews after each order.</li>
              </ul>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}
