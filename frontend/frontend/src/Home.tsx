import { useState, useEffect } from 'react';
import axios from 'axios';
import PostCard from './PostCard';
import { CATEGORIES, API_URL } from './constants';

type CategoryKey = keyof typeof CATEGORIES;

interface Post {
  id: number;
  category: CategoryKey;
  title: string;
  slotsFilled: number;
  slotsTotal: number;
  creatorName: string;
  creatorCreditScore: number;
}

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [filter, setFilter] = useState('all');
  
  useEffect(() => {
    loadPosts();
  }, [filter]);
  
  const loadPosts = async () => {
    try {
      const url = filter === 'all' 
        ? `${API_URL}/posts` 
        : `${API_URL}/posts?category=${filter}`;
      
      const res = await axios.get(url);
      setPosts(res.data.data || []);
    } catch (error) {
      console.error('Failed to load posts', error);
      
      // Mock data for demo
      const allPosts: Post[] = [
        { 
          id: 1, 
          category: 'RIDE' as CategoryKey,
          title: 'Need ride to JFK Airport on 12/20', 
          slotsFilled: 2, 
          slotsTotal: 4, 
          creatorName: 'Alice', 
          creatorCreditScore: 95 
        },
        { 
          id: 2, 
          category: 'SHIPPING' as CategoryKey,
          title: 'Split Whole Foods order for free shipping', 
          slotsFilled: 1, 
          slotsTotal: 3, 
          creatorName: 'Bob', 
          creatorCreditScore: 88 
        },
        { 
          id: 3, 
          category: 'PHONEPLAN' as CategoryKey,
          title: 'T-Mobile family plan - need 1 more person', 
          slotsFilled: 3, 
          slotsTotal: 4, 
          creatorName: 'Carol', 
          creatorCreditScore: 92 
        },
        { 
          id: 4, 
          category: 'FOOD' as CategoryKey,
          title: 'Costco run tonight 6PM - share gas', 
          slotsFilled: 2, 
          slotsTotal: 5, 
          creatorName: 'David', 
          creatorCreditScore: 85 
        },
        { 
          id: 5, 
          category: 'ROOMMATE' as CategoryKey,
          title: 'Looking for roommate - 2BR in Brooklyn', 
          slotsFilled: 1, 
          slotsTotal: 2, 
          creatorName: 'Emma', 
          creatorCreditScore: 90 
        },
        { 
          id: 6, 
          category: 'STUDYBUDDY' as CategoryKey,
          title: 'CS 101 study group - Tuesdays & Thursdays', 
          slotsFilled: 2, 
          slotsTotal: 4, 
          creatorName: 'Frank', 
          creatorCreditScore: 87 
        },
        { 
          id: 7, 
          category: 'GROUPBUY' as CategoryKey,
          title: 'Yamibuy snack order - need $30 more for free shipping', 
          slotsFilled: 2, 
          slotsTotal: 3, 
          creatorName: 'Grace', 
          creatorCreditScore: 93 
        }
      ];
      
      // Apply filter to mock data
      if (filter === 'all') {
        setPosts(allPosts);
      } else {
        const filtered = allPosts.filter(post => post.category === filter);
        setPosts(filtered);
      }
    }
  };
  
  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
      {/* Filter buttons */}
      <div style={{ marginBottom: '24px', display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px' }}>
        <button
          onClick={() => setFilter('all')}
          style={{
            padding: '8px 16px',
            borderRadius: '20px',
            border: 'none',
            background: filter === 'all' ? '#3b82f6' : '#f3f4f6',
            color: filter === 'all' ? 'white' : 'black',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            fontWeight: filter === 'all' ? 'bold' : 'normal'
          }}
        >
          All
        </button>
        
        {Object.entries(CATEGORIES).map(([key, val]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            style={{
              padding: '8px 16px',
              borderRadius: '20px',
              border: 'none',
              background: filter === key ? '#3b82f6' : '#f3f4f6',
              color: filter === key ? 'white' : 'black',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              fontWeight: filter === key ? 'bold' : 'normal'
            }}
          >
            {val.icon} {val.label}
          </button>
        ))}
      </div>
      
      {/* Post grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '16px'
      }}>
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
      
      {posts.length === 0 && (
        <div style={{ textAlign: 'center', color: '#999', padding: '48px' }}>
          No posts available
        </div>
      )}
    </div>
  );
}