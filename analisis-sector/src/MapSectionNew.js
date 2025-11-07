import React, { useState, useRef } from 'react';
import { Button, Modal, Form, Row, Col } from 'react-bootstrap';

// Clean MapSection implementation (temporary file until MapSection.js is cleaned)
const MapSection = ({ appData, isEditMode, onCreateMap }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedSector, setSelectedSector] = useState(Object.keys(appData || {})[0] || '');
  const [title, setTitle] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const openAdd = () => {
    setTitle('');
    setAnalysis('');
    setImageUrl('');
    setShowAddModal(true);
    setSelectedSector(Object.keys(appData || {})[0] || '');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!imageUrl) {
      alert('Por favor ingresa una URL para la imagen del mapa.');
      return;
    }
    if (!selectedSector) {
      alert('Selecciona un sector.');
      return;
    }
    if (onCreateMap) onCreateMap(selectedSector, imageUrl, title, analysis);
    setShowAddModal(false);
  };

  return (
    <div className="mapas-section" style={{ minHeight: 300, background: '#fff', padding: 20 }}>
      {isEditMode ? (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: 220 }}>
          <Button variant="primary" size="lg" onClick={openAdd}>
            Agregar mapa
          </Button>
        </div>
      ) : (
        <div className="text-center text-muted" style={{ paddingTop: 40 }}>
          <p>Explora los mapas disponibles haciendo clic en uno desde la lista de mapas.</p>
        </div>
      )}

      <Modal show={showAddModal} onHide={() => setShowAddModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Agregar mapa</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row className="mb-3">
              <Col>
                <Form.Group>
                  <Form.Label>Sector</Form.Label>
                  <Form.Control as="select" value={selectedSector} onChange={(e) => setSelectedSector(e.target.value)}>
                    {Object.keys(appData || {}).map(k => (
                      <option key={k} value={k}>{appData[k].name || k}</option>
                    ))}
                  </Form.Control>
                </Form.Group>
              </Col>
            </Row>

            <Row className="mb-3">
              <Col>
                <Form.Group>
                  <Form.Label>URL de la imagen del mapa</Form.Label>
                  <Form.Control type="text" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Pega la URL de la imagen aquí" />
                </Form.Group>
              </Col>
            </Row>

            <Row className="mb-3">
              <Col>
                <Form.Group>
                  <Form.Label>Título</Form.Label>
                  <Form.Control value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título del mapa" />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col>
                <Form.Group>
                  <Form.Label>Análisis</Form.Label>
                  <Form.Control as="textarea" rows={4} value={analysis} onChange={(e) => setAnalysis(e.target.value)} placeholder="Análisis breve del mapa" />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>Cancelar</Button>
            <Button variant="primary" type="submit">Guardar mapa</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default MapSection;
