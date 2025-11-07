import React from 'react';
import { Table, Form } from 'react-bootstrap';

function rgbaToHex(rgba) {
    if (!rgba || !rgba.startsWith('rgba')) return '#000000';
    const parts = rgba.substring(rgba.indexOf('(') + 1, rgba.lastIndexOf(')')).split(/,\s*/);
    try {
        const r = parseInt(parts[0]).toString(16).padStart(2, '0');
        const g = parseInt(parts[1]).toString(16).padStart(2, '0');
        const b = parseInt(parts[2]).toString(16).padStart(2, '0');
        return `#${r}${g}${b}`;
    } catch (e) {
        return '#000000';
    }
}

const EditableChartData = ({ chartData, onChartDataChange }) => {

  const handleLabelChange = (index, value) => {
    const newLabels = [...chartData.labels];
    newLabels[index] = value;
    onChartDataChange({ ...chartData, labels: newLabels });
  };

  const handleDatasetLabelChange = (datasetIndex, value) => {
    const newDatasets = [...chartData.datasets];
    newDatasets[datasetIndex] = { ...newDatasets[datasetIndex], label: value };
    onChartDataChange({ ...chartData, datasets: newDatasets });
  };

  const handleDataPointChange = (datasetIndex, dataIndex, value) => {
    const newDatasets = [...chartData.datasets];
    const newData = [...newDatasets[datasetIndex].data];
    newData[dataIndex] = value;
    newDatasets[datasetIndex] = { ...newDatasets[datasetIndex], data: newData };
    onChartDataChange({ ...chartData, datasets: newDatasets });
  };

  const handleDatasetColorChange = (datasetIndex, hexColor) => {
    const newDatasets = [...chartData.datasets];
    const dataset = newDatasets[datasetIndex];

    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);

    dataset.borderColor = `rgba(${r}, ${g}, ${b}, 1)`;
    dataset.backgroundColor = `rgba(${r}, ${g}, ${b}, 0.2)`;

    onChartDataChange({ ...chartData, datasets: newDatasets });
  };

  const handleAddYear = () => {
    const newLabels = [...chartData.labels, `Año ${chartData.labels.length + 1}`];
    const newDatasets = chartData.datasets.map(ds => ({
      ...ds,
      data: [...ds.data, 0] 
    }));
    onChartDataChange({ ...chartData, labels: newLabels, datasets: newDatasets });
  };

  const handleRemoveYear = () => {
    if (chartData.labels.length === 0) return;
    const newLabels = chartData.labels.slice(0, -1);
    const newDatasets = chartData.datasets.map(ds => ({
      ...ds,
      data: ds.data.slice(0, -1)
    }));
    onChartDataChange({ ...chartData, labels: newLabels, datasets: newDatasets });
  };

  const handleAddDataset = () => {
    const newDataset = {
      label: `Nueva Serie ${chartData.datasets.length + 1}`,
      data: Array(chartData.labels.length).fill(0),
      borderColor: 'rgba(75, 192, 192, 1)',
      backgroundColor: 'rgba(75, 192, 192, 0.2)',
    };
    onChartDataChange({ ...chartData, datasets: [...chartData.datasets, newDataset] });
  };

  const handleRemoveDataset = () => {
    if (chartData.datasets.length === 0) return;
    const newDatasets = chartData.datasets.slice(0, -1);
    onChartDataChange({ ...chartData, datasets: newDatasets });
  };

  return (
    <div className="mt-4 p-3 border rounded bg-light">
      <h5 className="text-center mb-3">Editar Datos de la Gráfica</h5>
      <Table bordered striped responsive size="sm">
        <thead>
          <tr>
            <th>Año (Etiqueta)</th>
            {chartData.datasets.map((ds, dsIndex) => (
              <th key={dsIndex}>
                <Form.Control
                  type="text"
                  value={ds.label}
                  onChange={(e) => handleDatasetLabelChange(dsIndex, e.target.value)}
                  size="sm"
                />
                <Form.Control
                  type="color"
                  value={rgbaToHex(ds.borderColor)}
                  onChange={(e) => handleDatasetColorChange(dsIndex, e.target.value)}
                  className="mt-1"
                  title="Seleccionar color"
                />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {chartData.labels.map((label, labelIndex) => (
            <tr key={labelIndex}>
              <td>
                <Form.Control
                  type="text"
                  value={label}
                  onChange={(e) => handleLabelChange(labelIndex, e.target.value)}
                  size="sm"
                />
              </td>
              {chartData.datasets.map((ds, dsIndex) => (
                <td key={dsIndex}>
                  <Form.Control
                    type="number"
                    value={ds.data[labelIndex]}
                    onChange={(e) => handleDataPointChange(dsIndex, labelIndex, parseFloat(e.target.value) || 0)}
                    size="sm"
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </Table>
      <div className="d-flex justify-content-center gap-2 mt-3">
        <button className="btn btn-primary btn-sm" onClick={handleAddYear}>Añadir Año</button>
        <button className="btn btn-danger btn-sm" onClick={handleRemoveYear}>Eliminar Año</button>
        <button className="btn btn-primary btn-sm" onClick={handleAddDataset}>Añadir Serie</button>
        <button className="btn btn-danger btn-sm" onClick={handleRemoveDataset}>Eliminar Serie</button>
      </div>
    </div>
  );
};

export default EditableChartData;
