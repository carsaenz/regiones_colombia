import React, { useState, useEffect, useRef } from 'react';
import { Accordion, Dropdown, Button } from 'react-bootstrap';
import EditableText from './EditableText';

export default function CompanyInfoAccordion({ data, isEditMode, onDataChange }) {
  const [companies, setCompanies] = useState([]);
  const [selectedCompanyIndex, setSelectedCompanyIndex] = useState(0);
  const prevCompaniesRef = useRef(); // To store previous companies state
  const prevDataRef = useRef(); // To store previous data prop

  useEffect(() => {
    // Deep compare data to prevent unnecessary updates
    if (JSON.stringify(data) === JSON.stringify(prevDataRef.current)) {
      return; // No change in data, so no need to update companies
    }

    let newCompaniesState = [];
    if (Array.isArray(data) && data.length > 0 && typeof data[0] === 'object' && 'accordionItems' in data[0]) {
      newCompaniesState = data;
    } else if (Array.isArray(data) && data.length > 0) {
      const introduction = data[0];
      const accordionItems = data.slice(1);
      newCompaniesState = [{
        title: introduction.title,
        content: introduction.content,
        logoUrl: '',
        imageUrl: '',
        accordionItems: accordionItems
      }];
    }

    // Ensure there's always at least one company
    if (newCompaniesState.length === 0) {
      newCompaniesState = [{
        title: 'Nueva Empresa',
        content: 'Descripción de la nueva empresa.',
        logoUrl: '',
        imageUrl: '',
        accordionItems: []
      }];
    }

    setCompanies(newCompaniesState);
    setSelectedCompanyIndex(0); // Reset selected index when companies data changes from prop

    prevDataRef.current = data; // Update ref with current data
  }, [data]);

  useEffect(() => {
    // Deep compare to prevent infinite loops if parent's onDataChange causes a re-render with same data.
    // Only call onDataChange if the content of 'companies' has actually changed.
    // Ensure prevCompaniesRef.current is not null before stringifying.
    if (prevCompaniesRef.current && JSON.stringify(companies) !== JSON.stringify(prevCompaniesRef.current)) {
      onDataChange(companies);
    }
    // Always update the ref with the current companies state after the effect runs
    prevCompaniesRef.current = companies;
  }, [companies, onDataChange]);

  const handleCompanyInfoChange = (companyIndex, field, value) => {
    const updatedCompanies = [...companies];
    updatedCompanies[companyIndex] = {
      ...updatedCompanies[companyIndex],
      [field]: value
    };
    setCompanies(updatedCompanies);
  };

  const handleAccordionItemChange = (index, field, value) => {
    const updatedCompanies = [...companies];
    const updatedAccordionItems = [...updatedCompanies[selectedCompanyIndex].accordionItems];
    updatedAccordionItems[index] = { ...updatedAccordionItems[index], [field]: value };
    updatedCompanies[selectedCompanyIndex].accordionItems = updatedAccordionItems;
    setCompanies(updatedCompanies);
  };

  const handleAddCompany = () => {
    const baseCompany = companies[selectedCompanyIndex] || {
      title: 'Nueva Empresa',
      content: 'Descripción de la nueva empresa.',
      logoUrl: '',
      imageUrl: '',
      accordionItems: []
    };

    const newCompany = {
      ...baseCompany,
      title: `${baseCompany.title} (Copia)`,
      // Deep copy accordionItems to avoid shared references
      accordionItems: baseCompany.accordionItems.map(item => ({ ...item }))
    };
    setCompanies([...companies, newCompany]);
    setSelectedCompanyIndex(companies.length); // Select the newly added company
  };

  const handleDeleteCompany = (companyIndexToDelete) => {
    if (companies.length <= 1) {
      alert("No puedes eliminar la única empresa.");
      return;
    }
    if (!window.confirm("¿Estás seguro de que quieres eliminar esta empresa?")) {
      return;
    }
    const updatedCompanies = companies.filter((_, idx) => idx !== companyIndexToDelete);
    setCompanies(updatedCompanies);
    setSelectedCompanyIndex(0); // Reset to the first company
  };

  const handleSelectCompany = (index) => {
    setSelectedCompanyIndex(index);
  };

  const handleAddItem = () => {
    const updatedCompanies = [...companies];
    const currentCompany = { ...updatedCompanies[selectedCompanyIndex] };
    if (!currentCompany.accordionItems) {
      currentCompany.accordionItems = [];
    }
    currentCompany.accordionItems.push({ title: 'Nuevo Título', content: 'Nuevo Contenido' });
    updatedCompanies[selectedCompanyIndex] = currentCompany;
    setCompanies(updatedCompanies);
  };

  const handleDeleteItem = (itemIndex) => {
    const updatedCompanies = [...companies];
    const currentCompany = { ...updatedCompanies[selectedCompanyIndex] };
    if (!currentCompany.accordionItems || currentCompany.accordionItems.length === 0) {
      return;
    }
    currentCompany.accordionItems.splice(itemIndex, 1);
    updatedCompanies[selectedCompanyIndex] = currentCompany;
    setCompanies(updatedCompanies);
  };

  return (
    <div style={{ textAlign: 'left' }}>
      {isEditMode && (
        <div className="mb-3 d-flex justify-content-between align-items-center">
          <Dropdown>
            <Dropdown.Toggle variant="secondary" id="dropdown-basic">
              {companies[selectedCompanyIndex]?.title || 'Ninguna'}
            </Dropdown.Toggle>

            <Dropdown.Menu>
              {companies.map((company, idx) => (
                <Dropdown.Item key={idx} onClick={() => handleSelectCompany(idx)}>
                  {isEditMode ? (
                    <EditableText
                      isEditMode={isEditMode}
                      value={company.title}
                      onValueChange={(newValue) => handleCompanyInfoChange(idx, 'title', newValue)}
                      displayAs="span"
                    />
                  ) : (
                    company.title
                  )}
                </Dropdown.Item>
              ))}
            </Dropdown.Menu>
          </Dropdown>
          <div>
            <Button variant="success" onClick={handleAddCompany} className="me-2">Añadir Empresa</Button>
            {companies.length > 0 && (
              <Button variant="danger" onClick={() => handleDeleteCompany(selectedCompanyIndex)}>Eliminar Empresa</Button>
            )}
          </div>
        </div>
      )}
      {companies.length > 0 ? (
        <>
          <EditableText
            isEditMode={isEditMode}
            value={companies[selectedCompanyIndex]?.title || ''}
            onValueChange={(newValue) => handleCompanyInfoChange(selectedCompanyIndex, 'title', newValue)}
            displayAs="h4"
          />
          <EditableText
            isEditMode={isEditMode}
            value={companies[selectedCompanyIndex]?.content || ''}
            onValueChange={(newValue) => handleCompanyInfoChange('content', newValue)}
            useTextarea={true}
          />

          <Accordion activeKey={isEditMode ? '0' : undefined} alwaysOpen={isEditMode}>
            {(companies[selectedCompanyIndex]?.accordionItems || []).map((item, index) => (
              <Accordion.Item eventKey={String(index)} key={index}>
                <Accordion.Header>
                  <EditableText
                    isEditMode={isEditMode}
                    value={item.title}
                    onValueChange={(newValue) => handleAccordionItemChange(index, 'title', newValue)}
                    displayAs="span"
                  />
                </Accordion.Header>
                {isEditMode && (
                  <Button variant="danger" size="sm" onClick={(e) => { e.stopPropagation(); handleDeleteItem(index); }} className="ms-2">
                    Eliminar
                  </Button>
                )}
                <Accordion.Body>
                  <EditableText
                    isEditMode={isEditMode}
                    value={item.content}
                    onValueChange={(newValue) => handleAccordionItemChange(index, 'content', newValue)}
                    useTextarea={true}
                  />
                </Accordion.Body>
              </Accordion.Item>
            ))}
          </Accordion>

          {isEditMode && (
            <Button variant="primary" onClick={handleAddItem} className="mt-3">Añadir Ítem</Button>
          )}
        </>
      ) : (
        <div>No hay empresas para mostrar.</div>
      )}
    </div>
  );
};