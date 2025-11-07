import React, { useContext } from 'react';
import { ThemeContext } from './App';

const EditableText = ({ isEditMode, value, onValueChange, displayAs: Component = 'span', useTextarea = false, ...props }) => {
  const theme = useContext(ThemeContext);

  const styles = {
    color: theme ? theme.fontColor : '#000000',
    fontSize: theme ? `${theme.fontSize}px` : '16px',
  };

  if (isEditMode) {
    const handleChange = (e) => onValueChange(e.target.value);
    const stopPropagation = (e) => e.stopPropagation();

    if (useTextarea) {
      return <textarea value={value} onChange={handleChange} onClick={stopPropagation} style={{ ...styles, width: '100%', resize: 'vertical', minHeight: '80px' }} {...props} />;
    }
    return <input type="text" value={value} onChange={handleChange} onClick={stopPropagation} style={{ ...styles, width: '100%' }} {...props} />;
  }

  return <Component {...props} style={{ ...styles, whiteSpace: 'pre-wrap' }}>{value}</Component>;
};

export default EditableText;
