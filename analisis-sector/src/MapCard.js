import React from 'react';
import { Card, Image } from 'react-bootstrap';

const MapCard = ({ map, sectorName, onOpen }) => {
  return (
    <Card style={{ width: 220, cursor: 'pointer' }} onClick={onOpen}>
      <div style={{ height: 120, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f4f4f4' }}>
        {map.image && <img src={map.image} alt={map.title} style={{ maxWidth: '100%', maxHeight: '120px', objectFit: 'cover' }} />}
      </div>
      <Card.Body style={{ padding: '8px' }}>
        <Card.Title style={{ fontSize: '0.95rem', marginBottom: 6 }}>{map.title}</Card.Title>
        <Card.Text style={{ fontSize: '0.8rem', color: '#666' }}>{sectorName}</Card.Text>
        <div style={{ fontSize: '0.75rem', color: '#999' }}>{(map.tags || []).slice(0,3).join(', ')}</div>
      </Card.Body>
    </Card>
  );
};

export default MapCard;
