import React, { useState, useRef } from 'react';

const LicenseDetails = ({ formData, onChange, onSubmit, onBack }) => {
  const [errors, setErrors] = useState({});
  const [licenseValid, setLicenseValid] = useState(false);
  const [datesValid, setDatesValid] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);
  const cameraRef = useRef(null);
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState(null);

  // Clean up camera stream
  React.useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const validateDriverLicense = (license) => {
    if (!license) return false;
    // Exactly 6 digits only
    const licenseRegex = /^\d{6}$/;
    return licenseRegex.test(license);
  };

  const validateDates = (issueDate, expireDate) => {
    if (!issueDate || !expireDate) return false;
    const issue = new Date(issueDate);
    const expire = new Date(expireDate);
    const today = new Date();
    
    // Issue date must be at most 15 years ago
    const maxIssueDate = new Date();
    maxIssueDate.setFullYear(today.getFullYear() - 15);
    
    // Expire date must be in the future
    return issue <= maxIssueDate && expire > today && expire > issue;
  };

  const handleLicenseChange = (e) => {
    let license = e.target.value;
    
    // Only allow numbers
    license = license.replace(/\D/g, '');
    
    // Limit to 6 digits
    if (license.length > 6) {
      license = license.substring(0, 6);
    }
    
    onChange('licenseNumber', license);
    
    // Validate when user has typed enough characters
    if (license.length === 6) {
      const isValid = validateDriverLicense(license);
      setLicenseValid(isValid);
      
      if (!isValid) {
        setErrors(prev => ({ 
          ...prev, 
          licenseNumber: 'License number must be exactly 6 digits' 
        }));
      } else {
        setErrors(prev => ({ ...prev, licenseNumber: '' }));
      }
    } else if (license.length > 0 && license.length < 6) {
      setErrors(prev => ({ 
        ...prev, 
        licenseNumber: `License number must be 6 digits (${6 - license.length} remaining)` 
      }));
      setLicenseValid(false);
    } else {
      setErrors(prev => ({ ...prev, licenseNumber: '' }));
      setLicenseValid(false);
    }
  };

  const handleIssueDateChange = (e) => {
    const date = e.target.value;
    onChange('issueDate', date);
    
    if (date && formData.expireDate) {
      const isValid = validateDates(date, formData.expireDate);
      setDatesValid(isValid);
      updateDateErrors(date, formData.expireDate);
    } else if (date) {
      updateDateErrors(date, null);
    }
  };

  const handleExpireDateChange = (e) => {
    const date = e.target.value;
    onChange('expireDate', date);
    
    if (date && formData.issueDate) {
      const isValid = validateDates(formData.issueDate, date);
      setDatesValid(isValid);
      updateDateErrors(formData.issueDate, date);
    } else if (date) {
      updateDateErrors(null, date);
    }
  };

  const updateDateErrors = (issueDate, expireDate) => {
    const newErrors = { ...errors };
    
    if (issueDate) {
      const issue = new Date(issueDate);
      const maxIssueDate = new Date();
      maxIssueDate.setFullYear(maxIssueDate.getFullYear() - 15);
      
      if (issue > maxIssueDate) {
        newErrors.issueDate = 'Issue date must be at least 15 years ago';
      } else {
        delete newErrors.issueDate;
      }
    }
    
    if (expireDate) {
      const expire = new Date(expireDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (expire <= today) {
        newErrors.expireDate = 'Expire date must be in the future';
      } else if (issueDate && expire <= new Date(issueDate)) {
        newErrors.expireDate = 'Expire date must be after issue date';
      } else {
        delete newErrors.expireDate;
      }
    }
    
    setErrors(newErrors);
  };

  const getMinIssueDate = () => {
    const date = new Date();
    date.setFullYear(date.getFullYear() - 50); // Max 50 years back for issue date
    return date.toISOString().split('T')[0];
  };

  const getMaxIssueDate = () => {
    const date = new Date();
    date.setFullYear(date.getFullYear() - 15); // Must be at least 15 years ago
    return date.toISOString().split('T')[0];
  };

  const getMinExpireDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 1); // Tomorrow
    return date.toISOString().split('T')[0];
  };

  const getMaxExpireDate = () => {
    const date = new Date();
    date.setFullYear(date.getFullYear() + 10); // Max 10 years forward
    return date.toISOString().split('T')[0];
  };

  // Photo handling functions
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
    
    onChange('licensePhoto', file);
    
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
        const file = new File([blob], `license-photo-${Date.now()}.jpg`, { 
          type: 'image/jpeg' 
        });
        onChange('licensePhoto', file);
        setImagePreview(URL.createObjectURL(blob));
        stopCamera();
      }, 'image/jpeg', 0.8);
    }
  };

  const removePhoto = () => {
    onChange('licensePhoto', null);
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
    const newErrors = {};

    // Final validation
    if (!validateDriverLicense(formData.licenseNumber)) {
      newErrors.licenseNumber = 'License number must be exactly 6 digits';
    }

    if (!formData.issueDate) {
      newErrors.issueDate = 'Issue date is required';
    } else {
      const issue = new Date(formData.issueDate);
      const maxIssueDate = new Date();
      maxIssueDate.setFullYear(maxIssueDate.getFullYear() - 15);
      if (issue > maxIssueDate) {
        newErrors.issueDate = 'Issue date must be at least 15 years ago';
      }
    }

    if (!formData.expireDate) {
      newErrors.expireDate = 'Expire date is required';
    } else {
      const expire = new Date(formData.expireDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (expire <= today) {
        newErrors.expireDate = 'Expire date must be in the future';
      } else if (formData.issueDate && expire <= new Date(formData.issueDate)) {
        newErrors.expireDate = 'Expire date must be after issue date';
      }
    }

    if (!formData.licensePhoto) {
      newErrors.licensePhoto = 'License photo is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onSubmit();
  };

  // Check if all required fields are filled and valid
  const isFormValid = () => {
    return licenseValid && 
           formData.issueDate && 
           formData.expireDate && 
           validateDates(formData.issueDate, formData.expireDate) && 
           formData.licensePhoto &&
           !errors.licenseNumber && 
           !errors.issueDate && 
           !errors.expireDate;
  };

  return (
    <section className="form-container fade-in">
      <div className="container">
        <div className="progress-bar">
          <div className="progress-step completed">1</div>
          <div className="progress-step completed">2</div>
          <div className="progress-step completed">3</div>
          <div className="progress-step active">4</div>
        </div>

        <div className="form-header">
          <h2>Driver License Details</h2>
          <p>Enter your official driver license information</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Driver License Number *</label>
            <input
              type="text"
              className={`form-input ${errors.licenseNumber ? 'error' : licenseValid ? 'success' : ''}`}
              placeholder="e.g., 123456, 654321"
              value={formData.licenseNumber}
              onChange={handleLicenseChange}
              maxLength={6}
              required
            />
            {errors.licenseNumber && <div className="error-message">{errors.licenseNumber}</div>}
            {licenseValid && !errors.licenseNumber && (
              <div className="success-message">✓ Valid license number</div>
            )}
            <div className="form-hint">
              Format: Exactly 6 digits only (e.g., 123456, 987654)
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Issue Date *</label>
              <input
                type="date"
                className={`form-input ${errors.issueDate ? 'error' : formData.issueDate ? 'success' : ''}`}
                value={formData.issueDate}
                onChange={handleIssueDateChange}
                min={getMinIssueDate()}
                max={getMaxIssueDate()} // Must be at least 15 years ago
                required
              />
              {errors.issueDate && <div className="error-message">{errors.issueDate}</div>}
              {formData.issueDate && !errors.issueDate && (
                <div className="success-message">✓ Valid issue date</div>
              )}
              <div className="form-hint">Must be at least 15 years ago</div>
            </div>

            <div className="form-group">
              <label className="form-label">Expire Date *</label>
              <input
                type="date"
                className={`form-input ${errors.expireDate ? 'error' : (formData.expireDate && datesValid) ? 'success' : ''}`}
                value={formData.expireDate}
                onChange={handleExpireDateChange}
                min={getMinExpireDate()} // Must be in the future
                max={getMaxExpireDate()}
                required
              />
              {errors.expireDate && <div className="error-message">{errors.expireDate}</div>}
              {formData.expireDate && !errors.expireDate && validateDates(formData.issueDate, formData.expireDate) && (
                <div className="success-message">✓ Valid expiration date</div>
              )}
              <div className="form-hint">Must be in the future</div>
            </div>
          </div>

          {/* License Photo Section */}
          <div className="form-group">
            <label className="form-label">License Photo (Front) *</label>
            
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
                    <img src={imagePreview} alt="License preview" className="preview-image" />
                    <div className="photo-preview-info">
                      <p className="file-name">{formData.licensePhoto?.name || 'License Photo'}</p>
                      <p className="file-size">
                        {formData.licensePhoto ? `Size: ${(formData.licensePhoto.size / 1024 / 1024).toFixed(2)} MB` : ''}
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
                        <p>Select from your device</p>
                        <span className="upload-subtext">
                          Drag & drop or click to browse
                        </span>
                        <span className="file-types">JPG, PNG, JPEG, WEBP (Max 5MB)</span>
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
            
            {errors.licensePhoto && <div className="error-message">{errors.licensePhoto}</div>}
          </div>

          <div className="button-group">
            <button type="button" className="btn btn-outline" onClick={onBack}>
              Back
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={!isFormValid()}
            >
              Submit Registration
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};

export default LicenseDetails;