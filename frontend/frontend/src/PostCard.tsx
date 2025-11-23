import { CATEGORIES } from './constants';

interface PostCardProps {
  post: {
    id: number;
    category: keyof typeof CATEGORIES;
    title: string;
    slotsFilled: number;
    slotsTotal: number;
    creatorName: string;
    creatorCreditScore: number;
  };
}

export default function PostCard({ post }: PostCardProps) {
  const categoryInfo = CATEGORIES[post.category];
  
  return (
    <div style={{
      border: '1px solid #ddd',
      borderRadius: '8px',
      padding: '16px',
      cursor: 'pointer',
      background: 'white'
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <span style={{ fontSize: '24px' }}>{categoryInfo.icon}</span>
        <h3 style={{ fontWeight: 'bold', margin: 0, fontSize: '16px' }}>{post.title}</h3>
      </div>
      
      {/* Progress */}
      <div style={{ marginBottom: '8px' }}>
        <div style={{ fontSize: '14px', color: '#666', marginBottom: '4px' }}>
          {post.slotsFilled}/{post.slotsTotal} people
        </div>
        <div style={{ width: '100%', backgroundColor: '#e5e5e5', borderRadius: '4px', height: '8px' }}>
          <div 
            style={{
              width: `${(post.slotsFilled/post.slotsTotal)*100}%`,
              backgroundColor: '#3b82f6',
              height: '8px',
              borderRadius: '4px'
            }}
          />
        </div>
      </div>
      
      {/* Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#666' }}>
        <span>{post.creatorName}</span>
        <span>⭐ {post.creatorCreditScore}</span>
      </div>
    </div>
  );
}