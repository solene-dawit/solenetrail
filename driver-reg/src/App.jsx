import React, { useState } from 'react';
import './styles/App.css';
import './styles/components.css';
import ServiceSelection from './components/ServiceSelection';
import PersonalInfo from './components/PersonalInfo';
import VehicleDetails from './components/VehicleDetails';
import LicenseDetails from './components/LicenseDetails';
import Success from './components/Success';
import logo1 from './assets/images/photo_2024-08-09_20-36-48-removebg-preview.png'

function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedService, setSelectedService] = useState('');
  const [formData, setFormData] = useState({
    phone: '',
    firstName: '',
    lastName: '',
    licensePlate: '',
    vehicleMake: '',
    vehicleModel: '',
    vehicleColor: '',
    productionYear: new Date().getFullYear(),
    capacity: '',
    vehiclePhoto: null,
    licenseNumber: '',
    issueDate: '',
    expireDate: '',
    licensePhoto: null
  });

  const handleServiceSelect = (service) => {
    setSelectedService(service);
    setCurrentStep(2);
  };

  const handleFormChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const nextStep = () => {
    setCurrentStep(prev => prev + 1);
  };

  const prevStep = () => {
    setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    try {
      // In real application, you would send data to your backend here
      console.log('Submitting registration data:', {
        ...formData,
        serviceType: selectedService
      });
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Always show success for demo purposes
      // In real app, you would check response.ok
      setCurrentStep(5);
      
    } catch (error) {
      alert('Registration failed. Please try again.');
      console.error('Registration error:', error);
    }
  };

  const handleNewRegistration = () => {
    setCurrentStep(1);
    setSelectedService('');
    setFormData({
      phone: '',
      firstName: '',
      lastName: '',
      licensePlate: '',
      vehicleMake: '',
      vehicleModel: '',
      vehicleColor: '',
      productionYear: new Date().getFullYear(),
      capacity: '',
      vehiclePhoto: null,
      licenseNumber: '',
      issueDate: '',
      expireDate: '',
      licensePhoto: null
    });
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <ServiceSelection
            selectedService={selectedService}
            onServiceSelect={handleServiceSelect}
          />
        );
      case 2:
        return (
          <PersonalInfo
            formData={formData}
            onChange={handleFormChange}
            onNext={nextStep}
            onBack={() => setCurrentStep(1)}
          />
        );
      case 3:
        return (
          <VehicleDetails
            formData={formData}
            serviceType={selectedService}
            onChange={handleFormChange}
            onNext={nextStep}
            onBack={prevStep}
          />
        );
      case 4:
        return (
          <LicenseDetails
            formData={formData}
            onChange={handleFormChange}
            onSubmit={handleSubmit}
            onBack={prevStep}
          />
        );
      case 5:
        return (
          <Success 
            onNewRegistration={handleNewRegistration}
            formData={formData}
            serviceType={selectedService}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="App">
      <header className="header">
        <div className="container">
          <div className="header-content">
            <div className="logo-container">
             <div className="logo-container">
  <img 
    src={logo1} 
    alt="Little Logo" 
    style={{ 
      height: '30px', 
      width: 'auto' 
    }} 
  />
  <div className="logo-text">
    <div className="logo" style={{ fontSize: '18px' }}>Little</div>
    <div className="motto" style={{ fontSize: '10px' }}>ride a little better</div>
  </div>
</div>
             
            </div>
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="container">
          <h1>Driver Registration Portal</h1>
          <p>Join our network of professional drivers and start earning with Little today</p>
        </div>
      </section>

      {renderStep()}
    </div>
  );
}

export default App;