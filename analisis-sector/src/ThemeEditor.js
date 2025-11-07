import React from 'react';

const ThemeEditor = ({ theme, setTheme }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setTheme(prevTheme => ({
      ...prevTheme,
      [name]: value
    }));
  };

  return (
    <div className="p-2" style={{ minWidth: '250px' }}>
      <h5>Editor de Tema</h5>
      <hr/>
      <div>
        <label>Color de Títulos: </label>
        <input type="color" name="titleColor" value={theme.titleColor || '#000000'} onChange={handleChange} className="form-control form-control-color" />
      </div>
      <div className="mt-2">
        <label>Color de Párrafos: </label>
        <input type="color" name="paragraphColor" value={theme.paragraphColor || '#000000'} onChange={handleChange} className="form-control form-control-color" />
      </div>
      <div className="mt-2">
        <label>Color de Fuente (General): </label>
        <input type="color" name="fontColor" value={theme.fontColor} onChange={handleChange} className="form-control form-control-color" />
      </div>
      <div className="mt-2">
        <label>Tamaño de Fuente (px): </label>
        <input type="number" name="fontSize" value={theme.fontSize} onChange={handleChange} className="form-control" />
      </div>
    </div>
  );
};

export default ThemeEditor;