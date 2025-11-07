import React, { useState, useEffect } from 'react';
import { Card, Button, Row, Col } from 'react-bootstrap';
import { Bar, Doughnut } from 'react-chartjs-2';

const EditableActivityName = ({ initialName, onRename }) => {
  const [name, setName] = useState(initialName);

  useEffect(() => {
    setName(initialName);
  }, [initialName]);

  const handleBlur = () => {
    onRename(name);
  };

  return (
    <input
      type="text"
      className="form-control form-control-sm"
      value={name}
      onChange={(e) => setName(e.target.value)}
      onBlur={handleBlur}
      onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
    />
  );
};

const GDPCard = ({ activeView, isEditMode, gdpData = {}, onGdpChange }) => {
  const [mode, setMode] = useState('nacional');


  const defaultGdp = {
    nacional: {
      labels: ['Pacífica', 'Andina', 'Caribe', 'Orinoquía', 'Amazonía'],
      values: [1200000, 3200000, 900000, 400000, 150000],
      colors: ['#4dc9f6', '#f67019', '#f53794', '#537bc4', '#acc236'],
      percentages: [20, 53.3, 15, 6.7, 2.5]
    },
    regional: {
      departments: [
        { name: 'Valle del Cauca', activities: { Agricultura: 120000, Industria: 300000, Servicios: 450000, Mineria: 80000 }, percentages: { Agricultura: 12.5, Industria: 31.3, Servicios: 46.9, Mineria: 8.3 } },
        { name: 'Cauca', activities: { Agricultura: 70000, Industria: 50000, Servicios: 90000, Mineria: 20000 }, percentages: { Agricultura: 30.4, Industria: 21.7, Servicios: 39.1, Mineria: 8.7 } },
        { name: 'Nariño', activities: { Agricultura: 90000, Industria: 60000, Servicios: 80000, Mineria: 25000 }, percentages: { Agricultura: 35.3, Industria: 23.5, Servicios: 31.4, Mineria: 9.8 } },
        { name: 'Chocó', activities: { Agricultura: 30000, Industria: 15000, Servicios: 25000, Mineria: 10000 }, percentages: { Agricultura: 37.5, Industria: 18.8, Servicios: 31.3, Mineria: 12.5 } },
      ],
      colors: { Agricultura: '#4dc9f6', Industria: '#f67019', Servicios: '#f53794', Mineria: '#537bc4' },
    }
  };

  const merged = JSON.parse(JSON.stringify(defaultGdp));
  if (gdpData && typeof gdpData === 'object') {
    if (gdpData.nacional) {
      merged.nacional.labels = gdpData.nacional.labels || merged.nacional.labels;
      merged.nacional.values = gdpData.nacional.values || merged.nacional.values;
      merged.nacional.colors = gdpData.nacional.colors || merged.nacional.colors;
      merged.nacional.percentages = gdpData.nacional.percentages || merged.nacional.percentages;
    }
    if (gdpData.regional) {
        if (Array.isArray(gdpData.regional.departments)) {
            merged.regional.departments = gdpData.regional.departments.map(dept => ({
                ...defaultGdp.regional.departments[0], // provide defaults
                ...dept,
            }));
        }
        merged.regional.colors = gdpData.regional.colors || merged.regional.colors;
    }
  }

  const nacionalData = { ...merged.nacional };
  const nacionalChart = { labels: nacionalData.labels, datasets: [{ label: 'Aporte (miles de millones COP)', data: nacionalData.values, backgroundColor: nacionalData.colors }] };
  const nacionalDoughnut = { labels: nacionalData.labels, datasets: [{ data: nacionalData.percentages, backgroundColor: nacionalData.colors }] };

  const pacificaDepartments = merged.regional.departments;

  const formatNumber = (v) => new Intl.NumberFormat('es-CO').format(v);

  const handleNacionalValueChange = (idx, rawVal) => {
    const val = Number(String(rawVal).replace(/[^0-9.-]/g, '')) || 0;
    const next = JSON.parse(JSON.stringify(nacionalData.values));
    next[idx] = val;
    if (onGdpChange) onGdpChange(['nacional','values'], next);
  };

  const handleNacionalLabelChange = (idx, text) => {
    const next = JSON.parse(JSON.stringify(nacionalData.labels));
    next[idx] = text;
    if (onGdpChange) onGdpChange(['nacional','labels'], next);
  };

  const handleNacionalColorChange = (idx, color) => {
    const next = JSON.parse(JSON.stringify(nacionalData.colors));
    next[idx] = color;
    if (onGdpChange) onGdpChange(['nacional', 'colors'], next);
  };

  const handleNacionalPercentageChange = (idx, rawVal) => {
    const val = Number(String(rawVal).replace(/[^0-9.-]/g, '')) || 0;
    const next = [...nacionalData.percentages];
    next[idx] = val;
    if (onGdpChange) onGdpChange(['nacional', 'percentages'], next);
  };

  const handleRegionalDeptNameChange = (deptIdx, text) => {
    const next = JSON.parse(JSON.stringify(pacificaDepartments));
    next[deptIdx].name = text;
    if (onGdpChange) onGdpChange(['regional','departments'], next);
  };

  const handleRegionalActivityChange = (deptIdx, activityKey, rawVal) => {
    const val = Number(String(rawVal).replace(/[^0-9.-]/g, '')) || 0;
    const next = JSON.parse(JSON.stringify(pacificaDepartments));
    next[deptIdx].activities[activityKey] = val;
    if (onGdpChange) onGdpChange(['regional','departments'], next);
  };

  const handleRegionalPercentageChange = (deptIdx, activityKey, rawVal) => {
    const val = Number(String(rawVal).replace(/[^0-9.-]/g, '')) || 0;
    const next = JSON.parse(JSON.stringify(pacificaDepartments));
    next[deptIdx].percentages[activityKey] = val;
    if (onGdpChange) onGdpChange(['regional','departments'], next);
  };

  const handleRegionalColorChange = (activityKey, color) => {
    const next = { ...merged.regional.colors, [activityKey]: color };
    if (onGdpChange) onGdpChange(['regional', 'colors'], next);
  };

  const handleDeptTotalChange = (deptIdx, rawVal) => {
    const newTotal = Number(String(rawVal).replace(/[^0-9.-]/g, '')) || 0;
    const next = JSON.parse(JSON.stringify(pacificaDepartments));
    const activities = next[deptIdx].activities;
    const keys = Object.keys(activities);
    const oldTotal = keys.reduce((s,k) => s + (Number(activities[k]) || 0), 0);
    if (oldTotal === 0) {
      const equal = Math.floor(newTotal / keys.length);
      keys.forEach((k, i) => activities[k] = i === keys.length - 1 ? newTotal - equal * (keys.length - 1) : equal);
    } else {
      const factor = newTotal / oldTotal;
      keys.forEach(k => {
        activities[k] = Math.round((Number(activities[k]) || 0) * factor);
      });
      const adjustedTotal = keys.reduce((s,k) => s + (Number(activities[k]) || 0), 0);
      const diff = newTotal - adjustedTotal;
      if (diff !== 0) {
        let maxKey = keys[0];
        for (const k of keys) if ((Number(activities[k]) || 0) > (Number(activities[maxKey]) || 0)) maxKey = k;
        activities[maxKey] = (Number(activities[maxKey]) || 0) + diff;
      }
    }
    if (onGdpChange) onGdpChange(['regional','departments'], next);
  };

  const handleAddDepartment = () => {
    const next = JSON.parse(JSON.stringify(pacificaDepartments));
    next.push({ name: 'Nuevo Departamento', activities: { Agricultura: 0, Industria: 0, Servicios: 0, Mineria: 0 }, percentages: { Agricultura: 0, Industria: 0, Servicios: 0, Mineria: 0 } });
    if (onGdpChange) onGdpChange(['regional','departments'], next);
  };

  const handleRemoveDepartment = (deptIdx) => {
    if (!window.confirm('¿Eliminar este departamento?')) return;
    const next = JSON.parse(JSON.stringify(pacificaDepartments));
    next.splice(deptIdx, 1);
    if (onGdpChange) onGdpChange(['regional','departments'], next);
  };

  const handleAddActivity = (deptIdx) => {
    const next = JSON.parse(JSON.stringify(pacificaDepartments));
    const dept = next[deptIdx];
    const baseName = 'NuevaActividad';
    let name = baseName;
    let counter = 1;
    while (dept.activities[name]) { name = `${baseName}${counter++}`; }
    dept.activities[name] = 0;
    dept.percentages[name] = 0;
    if (onGdpChange) onGdpChange(['regional','departments'], next);
  };

  const handleRemoveActivity = (deptIdx, actKey) => {
    if (!window.confirm(`¿Eliminar la actividad ${actKey}?`)) return;
    const next = JSON.parse(JSON.stringify(pacificaDepartments));
    const dept = next[deptIdx];
    delete dept.activities[actKey];
    delete dept.percentages[actKey];
    if (onGdpChange) onGdpChange(['regional','departments'], next);
  };

  const handleRenameActivity = (deptIdx, oldKey, newKey) => {
    if (!newKey || newKey.trim() === '') return;
    const next = JSON.parse(JSON.stringify(pacificaDepartments));
    const dept = next[deptIdx];
    if (oldKey === newKey) return;
    if (dept.activities[newKey] !== undefined) {
      alert('Ya existe una actividad con ese nombre');
      return;
    }
    const newColors = { ...merged.regional.colors };
    if (newColors[oldKey]) {
        newColors[newKey] = newColors[oldKey];
        delete newColors[oldKey];
        if (onGdpChange) onGdpChange(['regional', 'colors'], newColors);
    }
    dept.activities[newKey] = dept.activities[oldKey];
    delete dept.activities[oldKey];
    dept.percentages[newKey] = dept.percentages[oldKey];
    delete dept.percentages[oldKey];
    if (onGdpChange) onGdpChange(['regional','departments'], next);
  };

  return (
    <Card className="mt-4">
      <Card.Header>
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <strong>PIB y Aportes</strong>
            <div className="text-muted small">Aporte en miles de millones COP</div>
          </div>
          <div>
            <Button variant={mode === 'nacional' ? 'primary' : 'outline-primary'} size="sm" className="me-2" onClick={() => setMode('nacional')}>PIB nacional</Button>
            <Button variant={mode === 'regional' ? 'primary' : 'outline-primary'} size="sm" onClick={() => setMode('regional')}>PIB regional</Button>
          </div>
        </div>
      </Card.Header>
      <Card.Body>
        {mode === 'nacional' ? (
          <>
            <h6>Aporte de la región Pacífica al PIB nacional</h6>
            <Row>
              <Col md={8}>
                <Bar
                  data={nacionalChart}
                  options={{
                    responsive: true,
                    plugins: {
                      legend: { display: false },
                      tooltip: { callbacks: { label: (ctx) => `${formatNumber(ctx.parsed.y)} miles de millones COP` } },
                      title: { display: false },
                    },
                    scales: {
                      y: { title: { display: true, text: 'Miles de millones COP' } },
                    },
                  }}
                />
              </Col>
              <Col md={4} className="d-flex flex-column align-items-center justify-content-center">
                <Doughnut
                  data={nacionalDoughnut}
                  options={{
                    plugins: {
                      legend: { position: 'bottom' },
                      tooltip: { callbacks: { label: (ctx) => `${ctx.label}: ${ctx.parsed.toFixed(1)}%` } }
                    }
                  }}
                />
                <div className="mt-2 text-muted small">Valores en miles de millones COP</div>
              </Col>
            </Row>

            {isEditMode && (
              <div className="mt-3">
                <div className="mt-2">
                    <h6>Editar valores y colores nacionales</h6>
                    {nacionalData.labels.map((lbl, i) => {
                      return (
                        <div key={i} className="d-flex align-items-center mb-2">
                          <input type="color" className="form-control form-control-color me-2" value={nacionalData.colors[i]} onChange={(e) => handleNacionalColorChange(i, e.target.value)} title="Cambiar color" />
                          <input className="form-control me-2" style={{ width: 180 }} value={lbl} onChange={(e) => handleNacionalLabelChange(i, e.target.value)} />
                          <input className="form-control" type="number" value={nacionalData.values[i]} onChange={(e) => handleNacionalValueChange(i, e.target.value)} />
                          <div className="input-group ms-2">
                            <input
                              className="form-control"
                              type="number"
                              step="0.01"
                              value={nacionalData.percentages[i].toFixed(2)}
                              onChange={(e) => handleNacionalPercentageChange(i, e.target.value)}
                            />
                            <span className="input-group-text">%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
              </div>
            )}
          </>
        ) : (
          <>
            <h6>PIB regional - Actividad económica por departamento (Región Pacífica)</h6>
            <div className="mt-3">
              {pacificaDepartments.map((d, deptIdx) => {
                const labels = Object.keys(d.activities);
                const values = Object.values(d.activities);
                const colors = labels.map(label => (merged.regional.colors && merged.regional.colors[label]) || '#cccccc');
                const total = values.reduce((a,b)=>a+b,0);
                const barData = { labels, datasets: [{ label: 'Miles de millones COP', data: values, backgroundColor: colors }] };
                const dough = { labels, datasets: [{ data: labels.map(l => d.percentages[l] || 0), backgroundColor: colors }] };
                return (
                  <Card key={d.name || deptIdx} className="mb-3">
                    <Card.Header className="d-flex justify-content-between align-items-center">
                      <div>
                        {isEditMode ? (
                          <input className="form-control" value={d.name} onChange={(e) => handleRegionalDeptNameChange(deptIdx, e.target.value)} />
                        ) : (
                          <strong>{d.name}</strong>
                        )}
                      </div>
                      <div className="text-muted small d-flex align-items-center">
                        <div>
                          Total: {isEditMode ? (
                            <input type="number" className="form-control d-inline-block" style={{ width: 140 }} value={total} onChange={(e) => handleDeptTotalChange(deptIdx, e.target.value)} />
                          ) : (
                            <span>{formatNumber(total)} miles de millones COP</span>
                          )}
                        </div>
                        {isEditMode && (
                          <Button variant="danger" size="sm" className="ms-2" onClick={() => handleRemoveDepartment(deptIdx)}>Eliminar</Button>
                        )}
                      </div>
                    </Card.Header>
                    <Card.Body>
                      <Row>
                        <Col md={8}>
                          <Bar data={barData} options={{ responsive: true, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (ctx) => `${formatNumber(ctx.parsed.y)} miles de millones COP` } } }, scales: { y: { title: { display: true, text: 'Miles de millones COP' } } } }} />
                        </Col>
                        <Col md={4} className="d-flex flex-column align-items-center justify-content-center">
                          <Doughnut data={dough} options={{ plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { label: (ctx) => `${ctx.label}: ${ctx.parsed.toFixed(1)}%` } } } }} />
                          <div className="mt-2 text-muted small">Porcentaje por actividad</div>
                        </Col>
                      </Row>

                      {isEditMode && (
                        <div className="mt-3">
                            <div className="mt-2">
                              <h6>Editar actividades y colores</h6>
                              {Object.keys(d.activities).map((actKey) => (
                                <div key={actKey} className="d-flex align-items-center mb-2">
                                   <input type="color" className="form-control form-control-color me-2" value={(merged.regional.colors && merged.regional.colors[actKey]) || '#cccccc'} onChange={(e) => handleRegionalColorChange(actKey, e.target.value)} title={`Cambiar color para ${actKey}`} />
                                  <div style={{ width: 160, display: 'flex', alignItems: 'center' }}>
                                    <EditableActivityName initialName={actKey} onRename={(newName) => handleRenameActivity(deptIdx, actKey, newName)} />
                                  </div>
                                  <input className="form-control" type="number" value={d.activities[actKey]} onChange={(e) => handleRegionalActivityChange(deptIdx, actKey, e.target.value)} />
                                  <div className="input-group ms-2">
                                    <input
                                      className="form-control"
                                      type="number"
                                      step="0.01"
                                      value={(d.percentages[actKey] || 0).toFixed(2)}
                                      onChange={(e) => handleRegionalPercentageChange(deptIdx, actKey, e.target.value)}
                                    />
                                    <span className="input-group-text">%</span>
                                  </div>
                                  <Button variant="link" size="sm" className="text-danger" onClick={() => handleRemoveActivity(deptIdx, actKey)}>Eliminar</Button>
                                </div>
                              ))}
                              {isEditMode && (
                                <div className="mt-2">
                                  <Button variant="secondary" size="sm" onClick={() => handleAddActivity(deptIdx)}>Agregar actividad</Button>
                                </div>
                              )}
                            </div>
                        </div>
                      )}
                    </Card.Body>
                  </Card>
                );
              })}
              {isEditMode && (
                <div className="text-center mt-3">
                  <Button variant="success" onClick={handleAddDepartment}>Agregar Departamento</Button>
                </div>
              )}
            </div>
          </>
        )}
      </Card.Body>
    </Card>
  );
};

export default GDPCard;