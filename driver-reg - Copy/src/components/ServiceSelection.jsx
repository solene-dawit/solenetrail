import React from 'react';
import '../styles/components.css';

// Import local images
import cargoImage from '../assets/images/cargo-removebg-preview.png';
import rideImage from '../assets/images/taxi-removebg-preview.png';
import motorcycleImage from '../assets/images/motorcycle-removebg-preview.png';

const ServiceSelection = ({ selectedService, onServiceSelect }) => {
  const services = [
    {
      id: 'cargo',
      image: cargoImage,
      title: 'Cargo',
      description: 'Transport goods and packages efficiently across the city'
    },
    {
      id: 'ride',
      image: rideImage,
      title: 'Ride Hailing',
      description: 'Provide comfortable rides to passengers across the city'
    },
    {
      id: 'motorcycle',
      image: motorcycleImage,
      title: 'Motorcycles',
      description: 'Quick and nimble transportation for passengers and small packages'
    }
  ];

  return (
    <section className="services">
      <div className="container">
        <h2>Choose Your Service</h2>
        <div className="service-cards">
          {services.map(service => (
            <div
              key={service.id}
              className={`service-card ${selectedService === service.id ? 'selected' : ''}`}
              onClick={() => onServiceSelect(service.id)}
            >
              <img 
                src={service.image} 
                alt={service.title}
                className="service-img"
              />
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServiceSelection;