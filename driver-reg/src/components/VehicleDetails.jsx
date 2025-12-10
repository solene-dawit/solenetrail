import React, { useState, useEffect, useRef } from 'react';

const VehicleDetails = ({ formData, serviceType, onChange, onNext, onBack }) => {
  const [makes, setMakes] = useState([]);
  const [models, setModels] = useState([]);
  const [plateError, setPlateError] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);
  const cameraRef = useRef(null);
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState(null);

  // Vehicle data based on service type
  const vehicleData = {
    cargo: {
      makes: ['Isuzu', 'Toyota', 'Mitsubishi', 'Nissan', 'Ford'],
      capacities: ['1 Ton', '2 Ton', '3 Ton', '5 Ton', '10 Ton', '15 Ton'],
      models: {
        'Isuzu': ['NPR', 'FVR', 'FTR', 'GIGA'],
        'Toyota': ['Hiace', 'Dyna', 'Hilux', 'Land Cruiser'],
        'Mitsubishi': ['Canter', 'Fuso'],
        'Nissan': ['Cabstar', 'Atlas'],
        'Ford': ['Transit', 'Ranger']
      }
    },
    ride: {
      makes: ['Toyota', 'Honda', 'Hyundai', 'Kia', 'Nissan'],
      capacities: ['4 Seater', '5 Seater', '6 Seater', '7 Seater'],
      models: {
        'Toyota': ['Corolla', 'Camry', 'Prius', 'RAV4'],
        'Honda': ['Civic', 'Accord', 'CR-V', 'Fit'],
        'Hyundai': ['Elantra', 'Sonata', 'Tucson', 'Accent'],
        'Kia': ['Rio', 'Forte', 'Seltos', 'Sportage'],
        'Nissan': ['Sunny', 'Altima', 'Sentra', 'Qashqai']
      }
    },
    motorcycle: {
      makes: ['Bajaj', 'Honda', 'Suzuki', 'Yamaha', 'TVS'],
      capacities: ['100cc', '125cc', '150cc', '200cc', '250cc'],
      models: {
        'Bajaj': ['Boxer', 'Pulsar', 'Discover', 'Avenger'],
        'Honda': ['CG125', 'Wave', 'XR', 'CBR'],
        'Suzuki': ['AX100', 'GD110', 'GS150', 'Hayate'],
        'Yamaha': ['YZF-R15', 'FZ', 'Crux', 'Enticer'],
        'TVS': ['Apache', 'Star City', 'Sport', 'Jupiter']
      }
    }
  };

  useEffect(() => {
    if (serviceType && vehicleData[serviceType]) {
      setMakes(vehicleData[serviceType].makes);
      onChange('vehicleModel', '');
    }
  }, [serviceType]);

  useEffect(() => {
    if (formData.vehicleMake && serviceType) {
      const serviceModels = vehicleData[serviceType]?.models[formData.vehicleMake] || [];
      setModels(serviceModels);
      onChange('vehicleModel', '');
    }
  }, [formData.vehicleMake, serviceType]);

  // Clean up camera stream
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const validateEthiopianLicensePlate = (plate) => {
    if (!plate) return 'License plate is required';
    
    // Remove spaces and convert to uppercase for validation
    const cleanPlate = plate.replace(/\s/g, '').toUpperCase();
    
    // Ethiopian license plate pattern: 1-3 numbers, then A or B, then 5 numbers
    // Examples: 3A23456, 12B12345, 1A98765
    const ethiopianPlatePattern = /^[1-9][0-9]{0,2}[AB]\d{5}$/;

    if (!ethiopianPlatePattern.test(cleanPlate)) {
      return 'Invalid license plate format. Must be: 1-3 numbers + A/B + 5 numbers (e.g., 3A23456)';
    }

    return ''; // No error
  };

  const handlePlateChange = (e) => {
    let plate = e.target.value.toUpperCase();
    
    // Auto-format: Remove any non-alphanumeric characters except A/B
    plate = plate.replace(/[^0-9AB]/g, '');
    
    onChange('licensePlate', plate);
    
    // Validate when user has typed enough characters
    if (plate.length >= 4) {
      const error = validateEthiopianLicensePlate(plate);
      setPlateError(error);
    } else if (plate.length > 0 && plate.length < 4) {
      setPlateError('License plate too short');
    } else {
      setPlateError('');
    }
  };

  const getPlatePlaceholder = () => {
    return 'E.g., 3A23456 (1-3 numbers + A/B + 5 numbers)';
  };

  const getPlateExample = () => {
    return 'Examples: 1A12345, 12B67890, 3A45678';
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const processSelectedFile = (file) => {
    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('Please select a valid image file (JPEG, PNG, JPG, WEBP)');
      return;
    }
    
    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }
    
    onChange('vehiclePhoto', file);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target.result);
    };
    reader.onerror = () => {
      alert('Error reading file. Please try another image.');
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processSelectedFile(files[0]);
    }
  };

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      setStream(mediaStream);
      setShowCamera(true);
      if (cameraRef.current) {
        cameraRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      alert('Cannot access camera. Please check permissions or upload a photo instead.');
      console.error('Camera error:', error);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (cameraRef.current) {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.width = cameraRef.current.videoWidth;
      canvas.height = cameraRef.current.videoHeight;
      context.drawImage(cameraRef.current, 0, 0);
      
      canvas.toBlob((blob) => {
        const file = new File([blob], `vehicle-photo-${Date.now()}.jpg`, { 
          type: 'image/jpeg' 
        });
        onChange('vehiclePhoto', file);
        setImagePreview(URL.createObjectURL(blob));
        stopCamera();
      }, 'image/jpeg', 0.8);
    }
  };

  const removePhoto = () => {
    onChange('vehiclePhoto', null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Final validation before submission
    const finalError = validateEthiopianLicensePlate(formData.licensePlate);
    if (finalError) {
      setPlateError(finalError);
      return;
    }

    if (!formData.licensePlate || !formData.vehicleMake || !formData.vehicleModel || 
        !formData.vehicleColor || !formData.productionYear || !formData.capacity || 
        !formData.vehiclePhoto) {
      alert('Please fill all required fields including vehicle photo');
      return;
    }

    onNext();
  };

  const currentData = vehicleData[serviceType] || {};

  return (
    <section className="form-container fade-in">
      <div className="container">
        <div className="progress-bar">
          <div className="progress-step completed">1</div>
          <div className="progress-step completed">2</div>
          <div className="progress-step active">3</div>
          <div className="progress-step">4</div>
        </div>

        <div className="form-header">
          <h2>Vehicle Details</h2>
          <p>Enter your vehicle information</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">License Plate Number *</label>
            <input
              type="text"
              className={`form-input ${plateError ? 'error' : formData.licensePlate && !plateError ? 'success' : ''}`}
              placeholder={getPlatePlaceholder()}
              value={formData.licensePlate}
              onChange={handlePlateChange}
              maxLength={9}
              required
            />
            {plateError && <div className="error-message">{plateError}</div>}
            {!plateError && formData.licensePlate && (
              <div className="success-message">✓ Valid license plate format</div>
            )}
            <div className="form-hint">{getPlateExample()}</div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Vehicle Make *</label>
              <select
                className="form-select"
                value={formData.vehicleMake}
                onChange={(e) => onChange('vehicleMake', e.target.value)}
                required
              >
                <option value="">Select Make</option>
                {makes.map(make => (
                  <option key={make} value={make}>{make}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Vehicle Model *</label>
              <select
                className="form-select"
                value={formData.vehicleModel}
                onChange={(e) => onChange('vehicleModel', e.target.value)}
                disabled={!formData.vehicleMake}
                required
              >
                <option value="">Select Model</option>
                {models.map(model => (
                  <option key={model} value={model}>{model}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Vehicle Color *</label>
              <select
                className="form-select"
                value={formData.vehicleColor}
                onChange={(e) => onChange('vehicleColor', e.target.value)}
                required
              >
                <option value="">Select Color</option>
                <option value="White">White</option>
                <option value="Black">Black</option>
                <option value="Silver">Silver</option>
                <option value="Gray">Gray</option>
                <option value="Red">Red</option>
                <option value="Blue">Blue</option>
                <option value="Green">Green</option>
                <option value="Yellow">Yellow</option>
                <option value="Brown">Brown</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Production Year *</label>
              <select
                className="form-select"
                value={formData.productionYear}
                onChange={(e) => onChange('productionYear', e.target.value)}
                required
              >
                <option value="">Select Year</option>
                {Array.from({ length: 30 }, (_, i) => new Date().getFullYear() - i).map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              {serviceType === 'motorcycle' ? 'Engine Capacity' : 'Cargo Capacity'} *
            </label>
            <select
              className="form-select"
              value={formData.capacity}
              onChange={(e) => onChange('capacity', e.target.value)}
              required
            >
              <option value="">Select Capacity</option>
              {currentData.capacities?.map(capacity => (
                <option key={capacity} value={capacity}>{capacity}</option>
              ))}
            </select>
          </div>

          {/* Vehicle Photo Section */}
          <div className="form-group">
            <label className="form-label">Vehicle Photo *</label>
            
            {showCamera ? (
              <div className="camera-container">
                <video 
                  ref={cameraRef} 
                  autoPlay 
                  playsInline
                  className="camera-preview"
                />
                <div className="camera-controls">
                  <button type="button" className="btn btn-outline" onClick={stopCamera}>
                    Cancel
                  </button>
                  <button type="button" className="btn btn-primary" onClick={capturePhoto}>
                    📸 Capture Photo
                  </button>
                </div>
              </div>
            ) : (
              <div className="photo-upload-section">
                {imagePreview ? (
                  <div className="photo-preview">
                    <img src={imagePreview} alt="Vehicle preview" className="preview-image" />
                    <div className="photo-preview-info">
                      <p className="file-name">{formData.vehiclePhoto?.name || 'Vehicle Photo'}</p>
                      <p className="file-size">
                        {formData.vehiclePhoto ? `Size: ${(formData.vehiclePhoto.size / 1024 / 1024).toFixed(2)} MB` : ''}
                      </p>
                    </div>
                    <button 
                      type="button" 
                      className="btn-remove-photo"
                      onClick={removePhoto}
                    >
                      ✕ Remove Photo
                    </button>
                  </div>
                ) : (
                  <div className="upload-options">
                    {/* File Upload Option */}
                    <div 
                      className="file-upload-option"
                      onClick={triggerFileInput}
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="file-input-hidden"
                      />
                      <div className="upload-content">
                        <div className="upload-icon">📁</div>
                        <h4>Upload Photo</h4>
                        <span className="upload-subtext">
                        </span>
                      </div>
                    </div>
                    
                    {/* Camera Option */}
                    <div 
                      className="camera-option"
                      onClick={startCamera}
                    >
                      <div className="camera-content">
                        <div className="camera-icon">📷</div>
                        <h4>Take Photo</h4>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {!formData.vehiclePhoto && !showCamera && (
              <div className="error-message">Vehicle photo is required</div>
            )}
          </div>

          <div className="button-group">
            <button type="button" className="btn btn-outline" onClick={onBack}>
              Back
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={
                !formData.licensePlate || 
                !formData.vehicleMake || 
                !formData.vehicleModel || 
                !formData.vehicleColor ||
                !formData.productionYear ||
                !formData.capacity ||
                plateError || 
                !formData.vehiclePhoto
              }
            >
              Continue to License Details
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};

export default VehicleDetails;