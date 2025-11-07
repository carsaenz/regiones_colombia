import React, { useState, useRef, useEffect } from 'react';
import { Button, Form, Row, Col, Card, Image, Modal } from 'react-bootstrap';

// MapSection: minimal gallery container. In edit mode it shows a prominent "Agregar mapa" button
// and a modal form that lets the user pick a sector, upload an image, set a title and write analysis.
// When the form is submitted it calls the provided `onCreateMap(sectorKey, file, title, analysis)` prop.
const MapSection = ({ appData, isEditMode, onCreateMap, onOpenMapViewer, onUpdateField, onDeleteMap }) => {
  const [creating, setCreating] = useState(false);
  const [selectedSector, setSelectedSector] = useState(Object.keys(appData || {})[0] || '');
  const [title, setTitle] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const cardFileRefs = useRef({});
  const [showImageModal, setShowImageModal] = useState(false);
  const [modalImageSrc, setModalImageSrc] = useState('');
  const [modalImageTitle, setModalImageTitle] = useState('');
  const [modalZoom, setModalZoom] = useState(1);

  const openImageModal = (src, title) => {
    if (!src) return;
    setModalImageSrc(src);
    setModalImageTitle(title || '');
    setShowImageModal(true);
  };
  const closeImageModal = () => {
    setShowImageModal(false);
    setModalImageSrc('');
    setModalImageTitle('');
    setModalZoom(1);
  };

  useEffect(() => {
    // keep selected sector in sync when appData changes
    if (!selectedSector) setSelectedSector(Object.keys(appData || {})[0] || '');
  }, [appData]);

  const startCreate = () => {
    setTitle('');
    setAnalysis('');
    setImageUrl('');
    setCreating(true);
    setSelectedSector(Object.keys(appData || {})[0] || '');
  };

  const cancelCreate = () => {
    setCreating(false);
    setImageUrl('');
  };

  const handleSave = () => {
    if (!imageUrl) {
      alert('Ingresa una URL para la imagen.');
      return;
    }
    if (!selectedSector) {
      alert('Selecciona un sector.');
      return;
    }
    if (onCreateMap) onCreateMap(selectedSector, imageUrl, title, analysis);
    // close creation card
    setCreating(false);
    setImageUrl('');
  };

  return (
    <div className="mapas-section" style={{ minHeight: 300, background: '#fff', padding: 20 }}>
      {isEditMode ? (
        <div className="d-flex justify-content-center align-items-center mb-3">
          <Button variant="primary" size="lg" onClick={startCreate} disabled={creating}>
            Agregar mapa
          </Button>
        </div>
      ) : (
        <div className="text-center text-muted" style={{ paddingTop: 40 }}>
          <p>Explora los mapas disponibles haciendo clic en uno desde la lista de mapas.</p>
        </div>
      )}

      <Row className="g-3">
        {creating && (
          <Col md={4}>
            <Card>
              <Card.Header>
                <div className="d-flex justify-content-between align-items-center">
                  <div style={{ flex: 1 }}>
                    <Form.Control value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título del mapa" />
                  </div>
                  <div style={{ marginLeft: 8 }}>
                    <Button variant="secondary" size="sm" onClick={cancelCreate}>Cancelar</Button>
                  </div>
                </div>
              </Card.Header>
              <Card.Body>
                <div className="mb-2 text-center">
                  <Form.Group className="mb-2">
                    <Form.Label>URL de la imagen</Form.Label>
                    <Form.Control type="text" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Pega la URL de la imagen aquí" />
                  </Form.Group>
                  {imageUrl && (
                    <Image src={imageUrl} alt="preview" fluid style={{ maxHeight: 180 }} />
                  )}
                </div>

                <Form.Group className="mb-2">
                  <Form.Label>Sector</Form.Label>
                  <Form.Control as="select" value={selectedSector} onChange={(e) => setSelectedSector(e.target.value)}>
                    {Object.keys(appData || {}).map(k => (
                      <option key={k} value={k}>{appData[k].name || k}</option>
                    ))}
                  </Form.Control>
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label>Análisis</Form.Label>
                  <Form.Control as="textarea" rows={3} value={analysis} onChange={(e) => setAnalysis(e.target.value)} placeholder="Análisis breve del mapa" />
                </Form.Group>

                <div className="text-end mt-2">
                  <Button variant="primary" size="sm" onClick={handleSave}>Guardar</Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        )}

        {/* Render existing maps as cards */}
        {Object.keys(appData || {}).flatMap(sectorKey => (appData[sectorKey].maps || []).map((m, idx) => ({ sectorKey, m, idx }))).map(({ sectorKey, m, idx }, i) => (
          <Col md={4} key={`${sectorKey}_${idx}_${i}`}>
            <Card>
              <Card.Header className="d-flex justify-content-between align-items-center">
                <div style={{ flex: 1 }}>
                  {isEditMode ? (
                    <Form.Control value={m.title || ''} onChange={(e) => { if (onUpdateField) onUpdateField(sectorKey, idx, ['title'], e.target.value); }} />
                  ) : (
                    <div style={{ fontWeight: 600 }}>{m.title || 'Sin título'}</div>
                  )}
                </div>
                {isEditMode && (
                  <div style={{ marginLeft: 8 }}>
                    <Button variant="danger" size="sm" onClick={() => { if (onDeleteMap && window.confirm('¿Eliminar este mapa?')) onDeleteMap(sectorKey, idx); }}>Eliminar</Button>
                  </div>
                )}
              </Card.Header>
              <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {m.image && <Image
                    src={m.image}
                    alt={m.title || 'Mapa'}
                    fluid
                    style={{ maxHeight: '100%', objectFit: 'cover', cursor: !isEditMode ? 'zoom-in' : 'default' }}
                    onClick={(e) => { e.stopPropagation(); if (!isEditMode) openImageModal(m.image, m.title); }}
                  />}
                </div>
              </div>
              <Card.Body>
                {isEditMode ? (
                  <>
                    <Form.Group className="mb-2">
                      <Form.Label className="d-block">URL de la imagen</Form.Label>
                      <Form.Control type="text" value={m.image || ''} onChange={(e) => { if (onUpdateField) onUpdateField(sectorKey, idx, ['image'], e.target.value); }} placeholder="Pega la URL de la imagen aquí" />
                    </Form.Group>

                    <Form.Group className="mb-2">
                      <Form.Label>Análisis</Form.Label>
                      <Form.Control as="textarea" rows={3} value={m.analysis || m.description || ''} onChange={(e) => { if (onUpdateField) onUpdateField(sectorKey, idx, ['analysis'], e.target.value); }} />
                    </Form.Group>
                  </>
                ) : (
                  <>
                    <Card.Text style={{ maxHeight: 100, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {m.analysis || m.description || ''}
                    </Card.Text>
                  </>
                )}
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
      <Modal show={showImageModal} onHide={closeImageModal} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>{modalImageTitle || 'Imagen'}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center">
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <img src={modalImageSrc} alt={modalImageTitle} style={{ maxWidth: '100%', maxHeight: '70vh', transform: `scale(${modalZoom})`, transition: 'transform 120ms ease' }} />
          </div>
        </Modal.Body>
        <Modal.Footer>
          <div className="me-auto">
            <small className="text-muted">Zoom: {(modalZoom * 100).toFixed(0)}%</small>
          </div>
          <div>
            <Button variant="outline-secondary" size="sm" onClick={() => setModalZoom(z => Math.max(0.25, z - 0.25))}>-</Button>
            <Button variant="outline-secondary" size="sm" className="mx-2" onClick={() => setModalZoom(z => Math.min(4, z + 0.25))}>+</Button>
            <Button variant="secondary" size="sm" onClick={() => setModalZoom(1)}>Reset</Button>
          </div>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default MapSection;
