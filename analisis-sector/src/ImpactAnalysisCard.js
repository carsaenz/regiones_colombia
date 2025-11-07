
import React from 'react';
import { Card } from 'react-bootstrap';
import EditableText from './EditableText';

const ImpactAnalysisCard = ({ impact, isEditMode, onDataChange }) => {
  if (!impact) {
    return null;
  }

  return (
    <Card className="mb-4">
      <Card.Header as="h5">Análisis de Impacto</Card.Header>
      <Card.Body>
        <div className="impact-section">
          <h6>Impacto Social</h6>
          <EditableText
            isEditMode={isEditMode}
            useTextarea={true}
            value={impact.social}
            onValueChange={(newValue) => onDataChange(['impact', 'social'], newValue)}
          />
        </div>
        <div className="impact-section mt-3">
          <h6>Impacto Político</h6>
          <EditableText
            isEditMode={isEditMode}
            useTextarea={true}
            value={impact.political}
            onValueChange={(newValue) => onDataChange(['impact', 'political'], newValue)}
          />
        </div>
        <div className="impact-section mt-3">
          <h6>Impacto Económico</h6>
          <EditableText
            isEditMode={isEditMode}
            useTextarea={true}
            value={impact.economic}
            onValueChange={(newValue) => onDataChange(['impact', 'economic'], newValue)}
          />
        </div>
      </Card.Body>
    </Card>
  );
};

export default ImpactAnalysisCard;
