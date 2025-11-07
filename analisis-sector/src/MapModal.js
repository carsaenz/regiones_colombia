import React from 'react';
import { Modal, Button } from 'react-bootstrap';
import EditableText from './EditableText';

const MapModal = ({ show, onHide, mapObj, sectorKey, mapIndex, isEditMode, onUpdateField, onDeleteMap }) => {
  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>{mapObj ? (mapObj.title || 'Mapa') : 'Mapa'}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {mapObj ? (
          <div>
            <div style={{ textAlign: 'center' }}>
            {mapObj.image && <img src={mapObj.image} alt={mapObj.title} style={{ maxWidth: '100%', border: '1px solid #ddd' }} />}
            </div>

            <div className="mt-3">
              <h5>Título</h5>
              <EditableText isEditMode={isEditMode} value={mapObj.title || ''} onValueChange={(newValue) => onUpdateField(sectorKey, mapIndex, ['title'], newValue)} />

              <h5 className="mt-3">Análisis</h5>
              <textarea className="form-control" rows={6} value={mapObj.analysis || ''} onChange={(e) => onUpdateField(sectorKey, mapIndex, ['analysis'], e.target.value)} />

              <h5 className="mt-3">Descripción</h5>
              <EditableText isEditMode={isEditMode} useTextarea={true} displayAs="p" value={mapObj.description || ''} onValueChange={(newValue) => onUpdateField(sectorKey, mapIndex, ['description'], newValue)} />

              <h6 className="mt-2">Etiquetas</h6>
              <input type="text" className="form-control" placeholder="Separar etiquetas por comas" value={(mapObj.tags || []).join(', ')} onChange={(e) => onUpdateField(sectorKey, mapIndex, ['tags'], e.target.value.split(',').map(t => t.trim()).filter(Boolean))} />

              {isEditMode && (
                <div className="mt-3 text-end">
                  <Button variant="danger" onClick={() => { if (onDeleteMap) onDeleteMap(sectorKey, mapIndex); }}>Eliminar Mapa</Button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div>No hay mapa seleccionado.</div>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default MapModal;
