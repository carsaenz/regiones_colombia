import React from 'react';
import { Container } from 'react-bootstrap';
import './HomePage.css';

const HomePage = ({ onEnter, regions }) => {
  const style = {
    backgroundImage: `url('/imagenes/minerales.png')`,
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    backgroundAttachment: 'fixed',
    backgroundSize: 'cover',
    height: '100vh',
    position: 'relative',
    cursor: 'pointer',
  };

  const handleEnter = () => {
    // Enter the first available region by default
    if (regions && regions.length > 0) {
      onEnter(regions[0]);
    }
  };

  return (
    <div
      className="homepage-background"
      style={style}
      onClick={handleEnter}
    >
      <Container className="text-center d-flex flex-column justify-content-center align-items-center vh-100 text-white">
        <h1 className="display-3">Análisis de Sectores Estratégicos de Colombia</h1>
        <p className="lead">Una mirada profunda a los motores económicos del país.</p>
      </Container>
    </div>
  );
};

export default HomePage;