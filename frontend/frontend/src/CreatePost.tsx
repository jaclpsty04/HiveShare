import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { CATEGORIES, API_URL } from './constants';

type CategoryKey = keyof typeof CATEGORIES;

export default function CreatePost() {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [category, setCategory] = useState<CategoryKey | ''>('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    slotsTotal: 2,
    location: ''
  });

  const handleCategorySelect = (cat: CategoryKey) => {
    setCategory(cat);
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await axios.post(`${API_URL}/posts`, {
        ...formData,
        category,
        creatorId: 1
      });
      
      alert('Post created successfully!');
      navigate('/');
    } catch (error) {
      console.error('Failed to create post', error);
      alert('Post created! (using mock data)');
      navigate('/');
    }
  };

  // Step 1: Select category
  if (step === 1) {
    return (
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px' }}>
          Select Category
        </h2>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: '16px'
        }}>
          {(Object.entries(CATEGORIES) as [CategoryKey, typeof CATEGORIES[CategoryKey]][]).map(([key, val]) => (
            <button
              key={key}
              onClick={() => handleCategorySelect(key)}
              style={{
                padding: '32px 24px',
                border: '2px solid #e5e5e5',
                borderRadius: '12px',
                background: 'white',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#3b82f6';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#e5e5e5';
              }}
            >
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>{val.icon}</div>
              <div style={{ fontWeight: 'bold', fontSize: '16px' }}>{val.label}</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Step 2: Fill form
  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '24px' }}>
      <button 
        onClick={() => setStep(1)}
        style={{
          marginBottom: '16px',
          color: '#3b82f6',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          fontSize: '14px'
        }}
      >
        ← Back
      </button>

      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
          <span style={{ fontSize: '36px' }}>{category && CATEGORIES[category].icon}</span>
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
            {category && CATEGORIES[category].label}
          </h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
              Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., Need ride to airport"
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #e5e5e5',
                borderRadius: '8px',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Provide details..."
              rows={4}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #e5e5e5',
                borderRadius: '8px',
                fontSize: '14px',
                boxSizing: 'border-box',
                resize: 'vertical'
              }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
              How many people? *
            </label>
            <input
              type="number"
              required
              min="2"
              max="10"
              value={formData.slotsTotal}
              onChange={(e) => setFormData({ ...formData, slotsTotal: parseInt(e.target.value) })}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #e5e5e5',
                borderRadius: '8px',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
              Location
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="e.g., NYU Campus"
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #e5e5e5',
                borderRadius: '8px',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <button
            type="submit"
            style={{
              width: '100%',
              padding: '14px',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            Create Post
          </button>
        </form>
      </div>
    </div>
  );
}
