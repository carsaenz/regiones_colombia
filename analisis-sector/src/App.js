import React, { useState, useEffect, useRef, useCallback } from 'react';
import { sectorData as initialSectorData } from './data';
import { Navbar, Nav, Container, Row, Col, Card, Image, Button, Modal, Dropdown } from 'react-bootstrap';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  BarController,
  ArcElement,
  DoughnutController,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import './App.css';
import CompanyInfoAccordion from './CompanyInfoAccordion';
import HomePage from './HomePage';
import EditableText from './EditableText';
import EditableChartData from './EditableChartData';
import ReactDOM from 'react-dom';
import MapSection from './MapSection';
import GDPCard from './GDPCard';
import ImpactAnalysisCard from './ImpactAnalysisCard';
import ThemeEditor from './ThemeEditor'; // Import the Theme Editor
export const ThemeContext = React.createContext();

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  BarController,
  ArcElement,
  DoughnutController,
  Title,
  Tooltip,
  Legend
);

function App() {
  const [showHomePage, setShowHomePage] = useState(true);
  const [appData, setAppData] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [activeRegion, setActiveRegion] = useState(null);
  const [regions, setRegions] = useState(['Región Pacífica', 'Región Andina', 'Región Amazonía', 'Región Caribe', 'Región Orinoquía']);
  const [activeView, setActiveView] = useState('petroleo');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [selectedMap, setSelectedMap] = useState(null);
  const [activeChartIndex, setActiveChartIndex] = useState(0);
  const [showChartsModal, setShowChartsModal] = useState(false);
  const [mapUploadSector, setMapUploadSector] = useState(null);
  const mapFileInputRef = useRef(null);
  const [mapFilterSector, setMapFilterSector] = useState('all');
  const [mapFilterTag, setMapFilterTag] = useState('');
  const [mapZoom, setMapZoom] = useState(1);
  const [isAddingMarker, setIsAddingMarker] = useState(false);
  const [newMarkerCoords, setNewMarkerCoords] = useState(null);
  const [showAddMarkerModal, setShowAddMarkerModal] = useState(false);
  const [newMarkerTitle, setNewMarkerTitle] = useState('');
  const [newMarkerNote, setNewMarkerNote] = useState('');
  const [leafletAvailable, setLeafletAvailable] = useState(false);
  const [LeafletComponents, setLeafletComponents] = useState(null);
  const [editBackup, setEditBackup] = useState(null);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showCompanySelectModal, setShowCompanySelectModal] = useState(false);
  const [showCompanyProfileModal, setShowCompanyProfileModal] = useState(false);
  const logoInputRefs = useRef({});
  const bgInputRefs = useRef({});
  const [profileCompany, setProfileCompany] = useState(null);
  const [activeCompanyIndex, setActiveCompanyIndex] = useState(0);
  const [showThemeEditor, setShowThemeEditor] = useState(false);
  const [theme, setTheme] = useState({
    primaryColor: '#000000',
    secondaryColor: '#ffffff',
    fontColor: '#000000',
    titleColor: '#000000',
    paragraphColor: '#000000',
    fontSize: '16',
  });

  const loadData = useCallback(async () => {
    try {
      const response = await fetch('/api/data');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setAppData(data);
      // Assuming the regions are the keys of the loaded data object
      setRegions(Object.keys(data));
    } catch (error) {
      console.error("Failed to load data from server, falling back to initial data:", error);
      // Fallback in case of error: re-initialize all regions with Pacifica data
      const initialAppData = {};
      const pacificoData = JSON.parse(JSON.stringify(initialSectorData));
      regions.forEach(regionName => {
        initialAppData[regionName] = JSON.parse(JSON.stringify(pacificoData));
      });
      setAppData(initialAppData);
    }
  }, [regions]);

  const saveData = useCallback(async (dataToSave) => {
    try {
      const response = await fetch('/api/data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dataToSave),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      console.log(result.message);
    } catch (error) {
      console.error("Failed to save data to server:", error);
      alert(`Error: No se pudieron guardar los cambios en el servidor. ${error.message}.`);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // --- END OF NEW DATA HANDLING LOGIC ---

  const handleTimelineClick = (item) => {
    if (selectedEvent && selectedEvent.year === item.year) {
      setSelectedEvent(null);
    } else {
      setSelectedEvent(item);
    }
  };



  const handleStartUploadMap = (sectorKey) => {
    setMapUploadSector(sectorKey);
    if (mapFileInputRef.current) mapFileInputRef.current.click();
  };

  useEffect(() => {
    let mounted = true;
    const tryLoad = async () => {
      try {
        const L = await import('leaflet');
        const RL = await import('react-leaflet');
        const cssHref = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        if (!document.querySelector(`link[href="${cssHref}"]`)) {
          const link = document.createElement('link');
          link.rel = 'stylesheet';
          link.href = cssHref;
          document.head.appendChild(link);
        }
        if (mounted) {
          setLeafletComponents({ L, ...RL });
          setLeafletAvailable(true);
        }
      } catch (err) {
        console.warn('react-leaflet or leaflet not available:', err);
        if (mounted) setLeafletAvailable(false);
      }
    };
    tryLoad();
    return () => { mounted = false; };
  }, []);

  const handleEnter = (region) => {
    if (appData && !appData[region]) {
      const newAppData = { ...appData };
      newAppData[region] = JSON.parse(JSON.stringify(initialSectorData));
      setAppData(newAppData);
    }
    setActiveRegion(region);
    setShowHomePage(false);
  };

  const handleGoHome = () => {
    setActiveRegion(null);
    setShowHomePage(true);
  };

  const handleReset = () => {
    if (window.confirm('¿Estás seguro de que quieres restablecer todos los datos a su estado original? Esto borrará tus datos guardados localmente y los reemplazará con los datos iniciales.')) {
        const initialDataCopy = JSON.parse(JSON.stringify(initialSectorData));
        setAppData(initialDataCopy);
        saveData(initialDataCopy);
    }
  };

  const handleAddSector = () => {
    const newSectorKey = `sector_${Date.now()}`;
    const petroleoSector = appData[activeRegion].petroleo;
    const newSector = JSON.parse(JSON.stringify(petroleoSector));
    newSector.name = "Nuevo Sector";
    newSector.pageTitle = "Análisis de Nuevo Sector";

    setAppData(prevData => {
        const newData = JSON.parse(JSON.stringify(prevData));
        newData[activeRegion][newSectorKey] = newSector;
        return newData;
    });
  };

  const handleAddChart = () => {
    const newData = JSON.parse(JSON.stringify(appData));
    const currentSector = newData[activeRegion][activeView];
    if (!currentSector.charts) {
      currentSector.charts = [];
    }
    const newChartIndex = currentSector.charts.length;

    let newChart;
    if (currentSector.charts.length > 0) {
      const templateChart = currentSector.charts[0];
      newChart = JSON.parse(JSON.stringify(templateChart));
      newChart.title = "Nueva Gráfica (Copia)";
    } else {
      newChart = {
        title: 'Nueva Gráfica',
        analysis: { behavior: '', growth: '' },
        chartData: {
          labels: ['2025'],
          datasets: [{ type: 'line', label: 'Serie', data: [0], borderColor: 'rgba(0,0,0,1)', backgroundColor: 'rgba(0,0,0,0.2)', yAxisID: 'y' }]
        }
      };
    }
    
    currentSector.charts.push(newChart);
    setAppData(newData);
    setActiveChartIndex(newChartIndex);
  };

  const handleDeleteChart = () => {
    if (!data || !data.charts) return;
    if (!window.confirm('¿Estás seguro de que deseas eliminar la gráfica seleccionada?')) return;

    const newData = JSON.parse(JSON.stringify(appData));
    const charts = newData[activeRegion][activeView].charts;
    charts.splice(activeChartIndex, 1);
    if (charts.length === 0) {
      charts.push({
        title: 'Nueva Gráfica',
        analysis: { behavior: '', growth: '' },
        chartData: {
          labels: ['2025'],
          datasets: [{ type: 'line', label: 'Serie', data: [0], borderColor: 'rgba(0,0,0,1)', backgroundColor: 'rgba(0,0,0,0.2)', yAxisID: 'y' }]
        }
      });
    }
    setAppData(newData);
    setActiveChartIndex(prev => Math.max(0, Math.min(prev, (charts.length - 1))));
  };

  const handleToggleEdit = () => {
    if (!isEditMode) {
      setEditBackup(JSON.parse(JSON.stringify(appData)));
      setIsEditMode(true);
    } else {
      setShowSaveModal(true);
    }
  };

  const handleSaveEdits = () => {
    saveData(appData);
    setEditBackup(null);
    setIsEditMode(false);
    setShowSaveModal(false);
  };

  const handleDiscardEdits = () => {
    if (editBackup) {
      setAppData(editBackup);
    }
    setEditBackup(null);
    setIsEditMode(false);
    setShowSaveModal(false);
  };

  const handleCancelSaveModal = () => {
    setShowSaveModal(false);
  };

  const handleOpenCompanyProfile = () => setShowCompanyProfileModal(true);
  const handleCloseCompanyProfile = () => setShowCompanyProfileModal(false);

  const handleLogoFile = (file, cIdx) => {
    const imageUrl = `/imagenes/${file.name}`;
    handleDataChange([activeView, 'representativeCompanies', cIdx, 'logo'], imageUrl);
  };

  const handleBackgroundFile = (file, cIdx) => {
    const imageUrl = `/imagenes/${file.name}`;
    handleDataChange([activeView, 'representativeCompanies', cIdx, 'backgroundImage'], imageUrl);
  };

  const handleLogoInputChange = (e, cIdx) => {
    const file = e.target.files && e.target.files[0];
    if (file) handleLogoFile(file, cIdx);
    e.target.value = null;
  };

  const handleBgInputChange = (e, cIdx) => {
    const file = e.target.files && e.target.files[0];
    if (file) handleBackgroundFile(file, cIdx);
    e.target.value = null;
  };



  const handleDeleteCompany = (cIdx) => {
    if (!window.confirm('¿Eliminar esta empresa?')) return;
    setAppData(prev => {
      const newData = JSON.parse(JSON.stringify(prev));
      const companies = newData[activeView].representativeCompanies || [];
      companies.splice(cIdx, 1);
      if (typeof newData[activeView].activeCompanyIndex === 'number') {
        newData[activeView].activeCompanyIndex = Math.max(0, Math.min(newData[activeView].activeCompanyIndex, companies.length - 1));
      } else {
        newData[activeView].activeCompanyIndex = 0;
      }
      return newData;
    });
  };

  const handleDataChange = (path, value) => {
    setAppData(prevData => {
      const newData = JSON.parse(JSON.stringify(prevData));
      let current = newData[activeRegion];
      for (let i = 0; i < path.length - 1; i++) {
        current = current[path[i]];
      }
      current[path[path.length - 1]] = value;
      return newData;
    });
  };

  const data = (appData && activeRegion && appData[activeRegion] && appData[activeRegion][activeView]) ? appData[activeRegion][activeView] : {};
  const activeChart = data && data.charts ? data.charts[activeChartIndex] : null;

  useEffect(() => {
    if (data && data.activeCompanyIndex) {
      setActiveCompanyIndex(typeof data.activeCompanyIndex === 'number' ? data.activeCompanyIndex : 0);
    }
  }, [activeView, data]);

  const handleOpenCompanyList = () => setShowCompanySelectModal(true);

  const handleChooseCompanyToShow = (cIdx) => {
    setAppData(prev => {
      const newData = JSON.parse(JSON.stringify(prev));
      if (!newData[activeView].representativeCompanies) newData[activeView].representativeCompanies = [];
      newData[activeView].activeCompanyIndex = cIdx;
      return newData;
    });
    setActiveCompanyIndex(cIdx);
    setShowCompanySelectModal(false);
  };

  const handleSelectView = (view) => {
    setActiveView(view);
    setActiveChartIndex(0);
    setSelectedEvent(null);
    setShowMapModal(false);
    setSelectedMap(null);
  };

  const handleOpenMapModal = (map) => {
    setSelectedMap(map);
    setMapZoom(1);
    setIsAddingMarker(false);
    setShowMapModal(true);
  };

  const handleCloseMapModal = () => {
    setShowMapModal(false);
  };

  const handleMapFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const imageUrl = `/imagenes/${file.name}`;
    const title = file.name || `Mapa ${Date.now()}`;
    setAppData(prev => {
      const newData = JSON.parse(JSON.stringify(prev));
      const sectorKey = mapUploadSector || activeView;
      if (!newData[sectorKey].maps) newData[sectorKey].maps = [];
      newData[sectorKey].maps.push({
        title,
        image: imageUrl,
        description: '',
        metadata: { source: '', date: '' },
        tags: [],
        markers: [],
        analysis: ''
      });
      const newIndex = newData[sectorKey].maps.length - 1;
      setSelectedMap({ sectorKey, mapIndex: newIndex });
      setShowMapModal(true);
      return newData;
    });
    e.target.value = null;
  };

  const handleAddMap = (sectorKey) => {
    const key = sectorKey || activeView || Object.keys(appData)[0];
    setAppData(prev => {
      const newData = JSON.parse(JSON.stringify(prev));
      if (!newData[key].maps) newData[key].maps = [];
      newData[key].maps.push({
        title: 'Nuevo Mapa',
        image: '/imagenes/minerales.png',
        description: '',
        metadata: { source: '', date: '' },
        tags: [],
        markers: [],
        analysis: ''
      });
      const newIndex = newData[key].maps.length - 1;
      setSelectedMap({ sectorKey: key, mapIndex: newIndex });
      setShowMapModal(true);
      return newData;
    });
  };

  const handleDeleteMap = (sectorKey, mapIndex) => {
    if (!window.confirm('¿Eliminar este mapa?')) return;
    setAppData(prev => {
      const newData = JSON.parse(JSON.stringify(prev));
      if (!newData[sectorKey] || !newData[sectorKey].maps) return prev;
      newData[sectorKey].maps.splice(mapIndex, 1);
      return newData;
    });
    if (selectedMap && selectedMap.sectorKey === sectorKey && selectedMap.mapIndex === mapIndex) {
      setShowMapModal(false);
      setSelectedMap(null);
    }
  };

  const handleCreateMapWithData = (sectorKey, file, title, analysisText) => {
    if (!file) return;
    const imageUrl = `/imagenes/${file.name}`;
    setAppData(prev => {
      const newData = JSON.parse(JSON.stringify(prev));
      const key = sectorKey || activeView || Object.keys(newData)[0];
      if (!newData[key].maps) newData[key].maps = [];
      newData[key].maps.push({
        title: title || file.name || `Mapa ${Date.now()}`,
        image: imageUrl,
        description: '',
        metadata: { source: '', date: '' },
        tags: [],
        markers: [],
        analysis: analysisText || ''
      });
      const newIndex = newData[key].maps.length - 1;
      setSelectedMap({ sectorKey: key, mapIndex: newIndex });
      setShowMapModal(true);
      return newData;
    });
  };

  const getAllMaps = () => {
    if (!appData) return [];
    const maps = [];
    for (const sectorKey of Object.keys(appData)) {
      if (!appData[sectorKey] || !appData[sectorKey].maps) continue;
      appData[sectorKey].maps.forEach((m, idx) => maps.push({ ...m, sectorKey, mapIndex: idx }));
    }
    return maps;
  };

  const filteredMaps = () => {
    let maps = getAllMaps();
    if (mapFilterSector && mapFilterSector !== 'all') {
      maps = maps.filter(m => m.sectorKey === mapFilterSector);
    }
    if (mapFilterTag && mapFilterTag.trim() !== '') {
      const q = mapFilterTag.trim().toLowerCase();
      maps = maps.filter(m => (m.tags || []).some(t => t.toLowerCase().includes(q)) || (m.title || '').toLowerCase().includes(q));
    }
    return maps;
  };

  const handleOpenMapViewer = (sectorKey, mapIndex) => {
    setSelectedMap({ sectorKey, mapIndex });
    setMapZoom(1);
    setIsAddingMarker(false);
    setShowMapModal(true);
  };

  const handleImageClickInModal = (e) => {
    if (!isAddingMarker) return;
    const imgRect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - imgRect.left;
    const y = e.clientY - imgRect.top;
    const xPercent = (x / imgRect.width) * 100;
    const yPercent = (y / imgRect.height) * 100;
    setNewMarkerCoords({ xPercent, yPercent });
    setNewMarkerTitle('');
    setNewMarkerNote('');
    setShowAddMarkerModal(true);
  };

  const handleConfirmAddMarker = () => {
    if (!selectedMap || !newMarkerCoords) return;
    const { sectorKey, mapIndex } = selectedMap;
    setAppData(prev => {
      const newData = JSON.parse(JSON.stringify(prev));
      const mapObj = newData[sectorKey].maps[mapIndex];
      if (!mapObj.markers) mapObj.markers = [];
      mapObj.markers.push({ x: newMarkerCoords.xPercent, y: newMarkerCoords.yPercent, title: newMarkerTitle, note: newMarkerNote });
      return newData;
    });
    setShowAddMarkerModal(false);
    setIsAddingMarker(false);
    setNewMarkerCoords(null);
  };

  const handleDeleteMarker = (mIdx) => {
    if (!selectedMap) return;
    const { sectorKey, mapIndex } = selectedMap;
    if (!window.confirm('¿Eliminar este marcador?')) return;
    setAppData(prev => {
      const newData = JSON.parse(JSON.stringify(prev));
      const mapObj = newData[sectorKey].maps[mapIndex];
      mapObj.markers.splice(mIdx, 1);
      return newData;
    });
  };

  const handleUpdateMapField = (sectorKey, mapIndex, fieldPath, value) => {
    setAppData(prev => {
      const newData = JSON.parse(JSON.stringify(prev));
      let current = newData[sectorKey].maps[mapIndex];
      for (let i = 0; i < fieldPath.length - 1; i++) current = current[fieldPath[i]];
      current[fieldPath[fieldPath.length - 1]] = value;
      return newData;
    });
  };

  const handleGdpChange = (path, value) => {
    setAppData(prev => {
      const newData = JSON.parse(JSON.stringify(prev));
      if (!newData[activeView]) newData[activeView] = {};
      if (!newData[activeView].gdp) newData[activeView].gdp = {};
      let current = newData[activeView].gdp;
      for (let i = 0; i < path.length - 1; i++) {
        const key = path[i];
        if (current[key] === undefined) current[key] = {};
        current = current[key];
      }
      current[path[path.length - 1]] = value;
      return newData;
    });
  };

  const handlePrint = () => {
    setShowDownloadModal(false);
    window.print();
  };

  const handleDocxDownload = () => {
    setShowDownloadModal(false);
    const content = document.getElementById('page-content').innerHTML;
    const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' "+"xmlns:w='urn:schemas-microsoft-com:office:word' "+"xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Export HTML to Word Document</title></head><body>";
    const footer = "</body></html>";
    const sourceHTML = header+content+footer;
    
    const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
    const fileDownload = document.createElement("a");
    document.body.appendChild(fileDownload);
    fileDownload.href = source;
    fileDownload.download = 'analisis-sector-' + activeView + '.doc';
    document.body.removeChild(fileDownload);
  };

  const getChartOptions = (chart) => ({
    responsive: true,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    elements: {
      point: {
        radius: 5,
        hoverRadius: 10
      }
    },
    plugins: {
      legend: { position: 'top' },
      title: {
        display: true,
        text: 'Producción vs. Precios'
      },
      tooltip: {
        titleFont: {
          size: 18
        },
        bodyFont: {
          size: 16
        },
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 }).format(context.parsed.y);
            }
            return label;
          }
        }
      }
    },
    scales: {
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        title: {
            display: true,
            text: chart?.chartData?.datasets[0]?.label || ''
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        title: {
            display: true,
            text: chart?.chartData?.datasets[1]?.label || ''
        },
        grid: {
          drawOnChartArea: false,
        },
      },
    },
  });

  // --- RENDER LOGIC ---

  if (showHomePage) {
    return <HomePage
      onEnter={handleEnter}
      regions={regions}
      setRegions={setRegions}
      appData={appData}
      setAppData={setAppData}
    />;
  }

  if (!appData || !activeRegion) {
    return <div>Cargando datos...</div>; // Or a loading spinner
  }

    return (
      <ThemeContext.Provider value={theme}>
        <div className="App" style={{ '--title-color': theme.titleColor, '--paragraph-color': theme.paragraphColor, color: theme.fontColor, fontSize: `${theme.fontSize}px` }}>
          <Navbar bg="dark" variant="dark" expand="lg" sticky="top" className="no-print">
            <Container>
              <Button variant="outline-light" onClick={handleGoHome} className="me-2">
                Inicio
              </Button>
              <Navbar.Brand href="#home">Análisis de Sectores Estratégicos</Navbar.Brand>
              <Navbar.Toggle aria-controls="basic-navbar-nav" />
              <Navbar.Collapse id="basic-navbar-nav">
                <Nav className="me-auto">
                  <Nav className="me-auto">
                    {regions.map((regionName) => (
                      <Dropdown key={regionName} as={Nav.Item}>
                        <Dropdown.Toggle as={Nav.Link}>{regionName}</Dropdown.Toggle>
                        <Dropdown.Menu>
                          {appData && appData[regionName] && Object.keys(appData[regionName]).map((sectorKey) => (
                            <Dropdown.Item
                              key={sectorKey}
                              onClick={() => {
                                setActiveRegion(regionName);
                                handleSelectView(sectorKey);
                              }}
                              active={activeRegion === regionName && activeView === sectorKey}
                            >
                              <EditableText isEditMode={isEditMode} value={appData[regionName][sectorKey].name} onValueChange={(newValue) => handleDataChange([regionName, sectorKey, 'name'], newValue)} />
                            </Dropdown.Item>
                          ))}
                        </Dropdown.Menu>
                      </Dropdown>
                    ))}
                    <Nav.Link
                      key="mapas"
                      onClick={() => handleSelectView('mapas')}
                      active={activeView === 'mapas'}
                    >
                      Mapas
                    </Nav.Link>
                  </Nav>
                </Nav>
                <Dropdown>
                  <Dropdown.Toggle variant="outline-info" id="dropdown-theme-editor" className="me-2">
                    Editor de Tema
                  </Dropdown.Toggle>
                  <Dropdown.Menu>
                    <ThemeEditor theme={theme} setTheme={setTheme} />
                  </Dropdown.Menu>
                </Dropdown>
                <Button variant="outline-secondary" onClick={handleToggleEdit} className="me-2">
                  {isEditMode ? 'Salir Edición' : 'Modo Edición'}
                </Button>
                {isEditMode && (
                  <>
                    <Button variant="info" onClick={handleAddSector} className="me-2">
                      Añadir Sector
                    </Button>
                    <Button variant="danger" onClick={handleReset} className="me-2">
                      Restablecer
                    </Button>
                  </>
                )}
                <Button variant="outline-light" onClick={() => setShowDownloadModal(true)}>Descargar</Button>
              </Navbar.Collapse>
            </Container>
          </Navbar>
  
          <Modal show={showChartsModal} onHide={() => setShowChartsModal(false)} centered>
            <Modal.Header closeButton>
              <Modal.Title>Seleccionar Gráfica</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {data && data.charts && data.charts.length > 0 ? (
                <div className="d-flex flex-column">
                  {data.charts.map((chart, idx) => (
                    <Button
                      key={idx}
                      variant={idx === activeChartIndex ? 'primary' : 'light'}
                      className="mb-2 text-start"
                      onClick={() => {
                        setActiveChartIndex(idx);
                        setShowChartsModal(false);
                      }}
                    >
                      {chart.title}
                    </Button>
                  ))}
                </div>
              ) : (
                <p>No hay gráficas disponibles para este sector.</p>
              )}
            </Modal.Body>
          </Modal>
  
          <Container className="mt-4" id="page-content">
            {activeView !== 'mapas' && data ? (
              <>
                <header className="text-center mb-5">
                    <h1><EditableText isEditMode={isEditMode} value={data.pageTitle} onValueChange={(newValue) => handleDataChange([activeView, 'pageTitle'], newValue)} /></h1>
                    <p className="lead">
                        <EditableText isEditMode={isEditMode} useTextarea={true} value={(data && data.introduction) || 'Breve introducción sobre qué es este sector...'} onValueChange={(newValue) => handleDataChange([activeView, 'introduction'], newValue)} />
                    </p>
                </header>
  
                {activeChart && (
                  <Row className="mb-5">
                    <Col md={12}>
                      <Card className="chart-card">
                        <Card.Header as="h5" className="d-flex align-items-center">
                          {(data.charts || []).length > 0 && (
                            <Button variant="outline-secondary" size="sm" onClick={() => setShowChartsModal(true)} className="me-2 btn-graphs">Gráficas</Button>
                          )}
                          <EditableText
                            isEditMode={isEditMode}
                            value={activeChart.title}
                            onValueChange={(newValue) => handleDataChange([activeView, 'charts', activeChartIndex, 'title'], newValue)}
                          />
                        </Card.Header>
                        <Card.Body>
                          <Row>
                            <Col md={8}>
                               <Line data={activeChart.chartData} options={getChartOptions(activeChart)} />
                               <p className="text-muted text-center mt-2"><small>Nota: Los datos de precios son representaciones realistas del mercado y provienen directamente del DANE.</small></p>
                            </Col>
                            <Col md={4}>
                              <h5>Análisis del Comportamiento</h5>
                              <EditableText isEditMode={isEditMode} useTextarea={true} displayAs="p" value={activeChart.analysis.behavior} onValueChange={(newValue) => handleDataChange([activeView, 'charts', activeChartIndex, 'analysis', 'behavior'], newValue)} />
                              <h5 className="mt-3">Análisis del Crecimiento</h5>
                              <EditableText isEditMode={isEditMode} useTextarea={true} displayAs="p" value={activeChart.analysis.growth} onValueChange={(newValue) => handleDataChange([activeView, 'charts', activeChartIndex, 'analysis', 'growth'], newValue)} />
                            </Col>
                          </Row>
                          {isEditMode && (
                              <EditableChartData
                                  chartData={activeChart.chartData}
                                  onChartDataChange={(newChartData) => handleDataChange([activeView, 'charts', activeChartIndex, 'chartData'], newChartData)}
                              />
                          )}
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>
                )}
                {isEditMode && (
                  <div className="text-center mb-5">
                    <Button variant="primary" onClick={handleAddChart} className="me-2">
                      Añadir Gráfica
                    </Button>
                    <Button variant="danger" onClick={handleDeleteChart}>
                      Eliminar Gráfica
                    </Button>
                  </div>
                )}
  
                <div className="mb-5"></div>

                <Row className="mb-5">
                  <Col md={6}>
                    {data.representativeCompany && (
                      <Card>
                        <Card.Header as="h5">{data.representativeCompany.name}</Card.Header>
                        <Card.Body>
                          <CompanyInfoAccordion
                            data={data.representativeCompany.description}
                            isEditMode={isEditMode}
                            onDataChange={(newValue) => handleDataChange([activeView, 'representativeCompany', 'description'], newValue)}
                          />
                        </Card.Body>
                      </Card>
                    )}
                  </Col>
                  <Col md={6}>
                    <ImpactAnalysisCard
                      impact={data.impact}
                      isEditMode={isEditMode}
                      onDataChange={handleDataChange}
                    />
                  </Col>
                </Row>

                <Row className="mb-5">
                  <Col>
                    <GDPCard
                      data={data.gdp}
                      isEditMode={isEditMode}
                      onGdpChange={handleGdpChange}
                    />
                  </Col>
                </Row>
  
                <Row>
                  <Col>
                    <Card>
                      <Card.Header as="h5">Línea de Tiempo de Eventos Clave</Card.Header>
                      <Card.Body>
                        <div className="timeline">
                          {(data.timeline || []).map((item, index) => (
                            <div key={index} className={`timeline-item ${selectedEvent && selectedEvent.year === item.year ? 'selected' : ''}`}>
                              <span className="circle" />
                              <div
                                className="timeline-item-content"
                                onClick={() => handleTimelineClick(item)}
                              >
                                <span className="tag"><EditableText isEditMode={isEditMode} value={item.year} onValueChange={(newValue) => handleDataChange([activeView, 'timeline', index, 'year'], newValue)} /></span>
                                <EditableText isEditMode={isEditMode} useTextarea={true} displayAs="p" value={item.event} onValueChange={(newValue) => handleDataChange([activeView, 'timeline', index, 'event'], newValue)} />
                              </div>
                              {selectedEvent && selectedEvent.year === item.year && (
                                <div className="timeline-event-details">
                                  <h6>Detalles del Evento de <EditableText isEditMode={isEditMode} value={item.year} onValueChange={(newValue) => handleDataChange([activeView, 'timeline', index, 'year'], newValue)} /></h6>
                                  <EditableText isEditMode={isEditMode} useTextarea={true} displayAs="p" value={item.detailedEvent} onValueChange={(newValue) => handleDataChange([activeView, 'timeline', index, 'detailedEvent'], newValue)} />
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              </>
            ) : (
              <MapSection
                  appData={appData}
                  filteredMaps={filteredMaps}
                  mapFilterSector={mapFilterSector}
                  setMapFilterSector={setMapFilterSector}
                  mapFilterTag={mapFilterTag}
                  setMapFilterTag={setMapFilterTag}
                  mapUploadSector={mapUploadSector}
                  setMapUploadSector={setMapUploadSector}
                  onStartUploadMap={handleStartUploadMap}
                  mapFileInputRef={mapFileInputRef}
                  onMapFileChange={handleMapFileChange}
                  onOpenMapViewer={handleOpenMapViewer}
                  selectedMap={selectedMap}
                  showMapModal={showMapModal}
                  onCloseMapModal={handleCloseMapModal}
                  isEditMode={isEditMode}
                  leafletAvailable={leafletAvailable}
                  LeafletComponents={LeafletComponents}
                  mapZoom={mapZoom}
                  isAddingMarker={isAddingMarker}
                  onToggleAddMarker={() => setIsAddingMarker(v => !v)}
                  onZoomIn={() => setMapZoom(z => Math.min(3, z + 0.25))}
                  onZoomOut={() => setMapZoom(z => Math.max(0.5, z - 0.25))}
                  onUpdateField={handleUpdateMapField}
                  onImageClick={handleImageClickInModal}
                  markers={(selectedMap && appData[selectedMap.sectorKey].maps[selectedMap.mapIndex].markers) || []}
                  onDeleteMarker={handleDeleteMarker}
                  onAddMap={handleAddMap}
                  onCreateMap={handleCreateMapWithData}
                  onDeleteMap={handleDeleteMap}
                />
            )}
          </Container>
  
          <footer className="bg-dark text-white text-center p-3 mt-5 no-print">
            <p>&copy; 2025 - Presentación de Desarrollo Empresarial</p>
          </footer>
  
          <Modal show={showDownloadModal} onHide={() => setShowDownloadModal(false)} centered>
            <Modal.Header closeButton>
              <Modal.Title>Descargar Contenido</Modal.Title>
            </Modal.Header>
            <Modal.Body className="text-center">
              <p>Selecciona el formato en el que deseas descargar el análisis.</p>
              <Button variant="danger" className="me-2" onClick={handlePrint}>
                <i className="fas fa-file-pdf me-2"></i>Descargar como PDF
              </Button>
              <Button variant="primary" onClick={handleDocxDownload}>
                <i className="fas fa-file-word me-2"></i>Descargar como DOCX
              </Button>
            </Modal.Body>
          </Modal>
  
          <Modal show={showMapModal} onHide={handleCloseMapModal} size="xl" centered dialogClassName="map-modal-dialog">
            <Modal.Header closeButton>
              <Modal.Title>{selectedMap ? (appData[selectedMap.sectorKey].maps[selectedMap.mapIndex].title || 'Mapa') : 'Mapa'}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {selectedMap ? (
                (() => {
                  const mapObj = appData[selectedMap.sectorKey].maps[selectedMap.mapIndex];
                  return (
                    <div>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <div>
                          <Button variant="outline-secondary" size="sm" className="me-2" onClick={() => setMapZoom(z => Math.max(0.5, z - 0.25))}>-</Button>
                          <Button variant="outline-secondary" size="sm" className="me-2" onClick={() => setMapZoom(z => Math.min(3, z + 0.25))}>+</Button>
                          <Button variant={isAddingMarker ? 'warning' : 'secondary'} size="sm" onClick={() => setIsAddingMarker(v => !v)} className="ms-2">{isAddingMarker ? 'Cancelar marcador' : 'Agregar marcador'}</Button>
                        </div>
                        <div className="text-end">
                          <small className="text-muted">Fuente: </small>
                          <input type="text" className="form-control d-inline-block" style={{ width: 220 }} value={(mapObj.metadata && mapObj.metadata.source) || ''} onChange={(e) => handleUpdateMapField(selectedMap.sectorKey, selectedMap.mapIndex, ['metadata','source'], e.target.value)} placeholder="Fuente" />
                          <small className="text-muted ms-2">Fecha: </small>
                          <input type="date" className="form-control d-inline-block ms-1" style={{ width: 160 }} value={(mapObj.metadata && mapObj.metadata.date) || ''} onChange={(e) => handleUpdateMapField(selectedMap.sectorKey, selectedMap.mapIndex, ['metadata','date'], e.target.value)} />
                        </div>
                      </div>
  
                      <div className="map-viewer" style={{ textAlign: 'center' }}>
                        {(!leafletAvailable || !LeafletComponents) && (
                          <div style={{ display: 'inline-block', position: 'relative', transform: `scale(${mapZoom})`, transformOrigin: 'center top', border: '1px solid #ddd', background: '#fff' }}>
                            <img src={mapObj.image || '/imagenes/minerales.png'} alt={mapObj.title} style={{ maxWidth: '100%', display: 'block', cursor: isAddingMarker ? 'crosshair' : 'auto' }} onClick={handleImageClickInModal} />
                            {(mapObj.markers || []).map((mk, mi) => (
                              <div key={mi} style={{ position: 'absolute', left: `${mk.x}%`, top: `${mk.y}%`, transform: 'translate(-50%, -100%)', zIndex: 10 }}>
                                <div className="map-marker" title={mk.title} onClick={(e) => { e.stopPropagation(); if (!isEditMode) alert(`${mk.title}\n\n${mk.note || ''}`); }}>
                                  <span style={{ background: 'red', color: '#fff', padding: '4px 6px', borderRadius: 6, fontSize: 12 }}>{mk.title || 'M'}</span>
                                </div>
                                {isEditMode && (
                                  <div className="text-center mt-1">
                                    <Button variant="danger" size="sm" onClick={() => handleDeleteMarker(mi)}>Eliminar</Button>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
  
                      <div className="mt-3">
                        <h5>Descripción</h5>
                        <EditableText isEditMode={isEditMode} useTextarea={true} displayAs="p" value={mapObj.description || ''} onValueChange={(newValue) => handleUpdateMapField(selectedMap.sectorKey, selectedMap.mapIndex, ['description'], newValue)} />
                        <h6 className="mt-2">Etiquetas</h6>
                        <input type="text" className="form-control" placeholder="Separar etiquetas por comas" value={(mapObj.tags || []).join(', ')} onChange={(e) => handleUpdateMapField(selectedMap.sectorKey, selectedMap.mapIndex, ['tags'], e.target.value.split(',').map(t => t.trim()).filter(Boolean))} />
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div>No hay mapa seleccionado.</div>
              )}
            </Modal.Body>
          </Modal>
  
          <Modal show={showAddMarkerModal} onHide={() => setShowAddMarkerModal(false)} centered>
            <Modal.Header closeButton>
              <Modal.Title>Nuevo Marcador</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div className="mb-2">
                <label className="form-label">T&iacute;tulo</label>
                <input className="form-control" value={newMarkerTitle} onChange={(e) => setNewMarkerTitle(e.target.value)} />
              </div>
              <div className="mb-2">
                <label className="form-label">Nota</label>
                <textarea className="form-control" rows={3} value={newMarkerNote} onChange={(e) => setNewMarkerNote(e.target.value)} />
              </div>
              <div className="text-muted">Posición aproximada X: {newMarkerCoords ? newMarkerCoords.xPercent.toFixed(1) : '-'}%, Y: {newMarkerCoords ? newMarkerCoords.yPercent.toFixed(1) : '-'}%</div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => { setShowAddMarkerModal(false); setIsAddingMarker(false); }}>Cancelar</Button>
              <Button variant="primary" onClick={handleConfirmAddMarker}>Agregar Marcador</Button>
            </Modal.Footer>
          </Modal>
  
          <Modal show={showSaveModal} onHide={handleCancelSaveModal} centered>
            <Modal.Header closeButton>
              <Modal.Title>Guardar cambios</Modal.Title>
            </Modal.Header>
            <Modal.Body className="text-center">
              <p>Has realizado cambios en el modo edición. ¿Deseas guardar los cambios o descartarlos?</p>
              <div className="d-flex justify-content-center">
                <Button variant="primary" className="me-2" onClick={handleSaveEdits}>Guardar</Button>
                <Button variant="danger" className="me-2" onClick={handleDiscardEdits}>Descartar</Button>
                <Button variant="secondary" onClick={handleCancelSaveModal}>Cancelar</Button>
              </div>
            </Modal.Body>
          </Modal>
  
          {activeView !== 'mapas' && (
            <Modal show={showCompanySelectModal} onHide={() => setShowCompanySelectModal(false)} centered>
              <Modal.Header closeButton>
                <Modal.Title>Mostrar Empresa</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <p>Selecciona cuál de las empresas de este sector quieres mostrar:</p>
                <div className="d-flex flex-column">
                  {(data.representativeCompanies || []).map((c, i) => (
                    <Button key={i} variant="light" className="mb-2 text-start" onClick={() => handleChooseCompanyToShow(i)}>
                      {c.name} {i === (data.activeCompanyIndex || 0) ? <small className="text-muted">(Mostrando)</small> : null}
                    </Button>
                  ))}
                </div>
              </Modal.Body>
            </Modal>
          )}
  
          <Modal show={showCompanyProfileModal} onHide={handleCloseCompanyProfile} size="lg" centered>
            <Modal.Header closeButton>
              <Modal.Title>{profileCompany ? profileCompany.name : 'Empresa'}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div className="text-center">
                <Image src={(profileCompany && profileCompany.logo) || '/logo192.png'} alt={(profileCompany && profileCompany.name) || 'Empresa'} fluid style={{ maxHeight: 120 }} className="mb-3" />
                <div style={{ backgroundImage: `url(${(profileCompany && profileCompany.backgroundImage) || ''})`, backgroundSize: 'cover', backgroundPosition: 'center', padding: 20, borderRadius: 8 }}>
                  <CompanyInfoAccordion data={(profileCompany && profileCompany.description) || []} isEditMode={false} onDataChange={() => {}} />
                </div>
              </div>
            </Modal.Body>
          </Modal>
  
        </div>
      </ThemeContext.Provider>
    );
  }
  export default App;
