import React, { useState } from 'react';

const PersonalInfo = ({ formData, onChange, onNext, onBack }) => {
  const [errors, setErrors] = useState({});
  const [phoneValid, setPhoneValid] = useState(false);

  const validatePhone = (phone) => {
    const phoneRegex = /^\+251[1-9]\d{8}$/;
    return phoneRegex.test(phone);
  };

  const handlePhoneChange = (e) => {
    let phone = e.target.value;
    
    // Always maintain +251 format - don't allow removal of country code
    if (!phone.startsWith('+251')) {
      // If user tries to delete +251, restore it
      if (phone.length < 4) {
        phone = '+251';
      } else {
        // If user pastes or types something else, format it properly
        phone = '+251' + phone.replace(/\D/g, '').substring(3);
      }
    }
    
    // Remove any non-digit characters after +251
    const countryCode = '+251';
    let numbers = phone.substring(4).replace(/\D/g, '');
    
    // Limit to 9 digits after +251
    if (numbers.length > 9) {
      numbers = numbers.substring(0, 9);
    }
    
    phone = countryCode + numbers;
    
    onChange('phone', phone);
    
    // Validate when we have complete number
    if (phone.length === 13) {
      const isValid = validatePhone(phone);
      setPhoneValid(isValid);
      
      if (!isValid) {
        setErrors(prev => ({ 
          ...prev, 
          phone: 'Please enter a valid Ethiopian phone number. Format: +251 followed by 9 digits' 
        }));
      } else {
        setErrors(prev => ({ ...prev, phone: '' }));
        
        // Check if phone is already registered (simulation)
        if (phone === '+251912345678') {
          setErrors(prev => ({ ...prev, phone: 'Driver already registered with this phone number' }));
          setPhoneValid(false);
        }
      }
    } else if (phone.length > 4 && phone.length < 13) {
      setErrors(prev => ({ 
        ...prev, 
        phone: 'Phone number incomplete - need 9 digits after +251' 
      }));
      setPhoneValid(false);
    } else {
      setErrors(prev => ({ ...prev, phone: '' }));
      setPhoneValid(false);
    }
  };

  const handlePhoneKeyDown = (e) => {
    // Prevent backspace from deleting +251
    if (e.key === 'Backspace' && formData.phone.length <= 4) {
      e.preventDefault();
    }
    
    // Prevent deletion of +251 using delete key
    if (e.key === 'Delete' && e.target.selectionStart <= 4) {
      e.preventDefault();
    }
  };

  const handlePhoneFocus = (e) => {
    // Always move cursor to after +251 when focusing
    if (formData.phone.length <= 4) {
      setTimeout(() => {
        e.target.setSelectionRange(4, 4);
      }, 0);
    }
  };

  const handlePhonePaste = (e) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData('text');
    
    // Extract only numbers from pasted text
    const numbers = pastedText.replace(/\D/g, '');
    
    let newPhone = '+251';
    
    // Handle different formats user might paste
    if (numbers.startsWith('251') && numbers.length >= 10) {
      // User pasted 251XXXXXXXXX
      newPhone = '+251' + numbers.substring(3, 12);
    } else if (numbers.startsWith('0') && numbers.length >= 10) {
      // User pasted 09XXXXXXXX
      newPhone = '+251' + numbers.substring(1, 10);
    } else if (numbers.length >= 9) {
      // User pasted 9XXXXXXXX
      newPhone = '+251' + numbers.substring(0, 9);
    } else {
      // User pasted incomplete number
      newPhone = '+251' + numbers;
    }
    
    onChange('phone', newPhone);
    
    // Trigger validation
    if (newPhone.length === 13) {
      const isValid = validatePhone(newPhone);
      setPhoneValid(isValid);
      if (!isValid) {
        setErrors(prev => ({ ...prev, phone: 'Invalid phone number format' }));
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!validatePhone(formData.phone)) {
      newErrors.phone = 'Please enter a valid Ethiopian phone number starting with +251 followed by 9 digits';
    }

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    // Check if phone is already registered (simulation)
    if (formData.phone === '+251912345678') {
      newErrors.phone = 'Driver already registered with this phone number';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onNext();
  };

  return (
    <section className="form-container fade-in">
      <div className="container">
        <div className="progress-bar">
          <div className="progress-step active">1</div>
          <div className="progress-step">2</div>
          <div className="progress-step">3</div>
          <div className="progress-step">4</div>
        </div>

        <div className="form-header">
          <h2>Personal Information</h2>
          <p>Enter your personal details to get started</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Phone Number *</label>
            <input
              type="tel"
              className={`form-input ${errors.phone ? 'error' : phoneValid ? 'success' : ''}`}
              placeholder="+251912345678"
              value={formData.phone}
              onChange={handlePhoneChange}
              onKeyDown={handlePhoneKeyDown}
              onFocus={handlePhoneFocus}
              onPaste={handlePhonePaste}
              maxLength={13}
              required
            />
            {errors.phone && <div className="error-message show">{errors.phone}</div>}
            {phoneValid && !errors.phone && (
              <div className="success-message">✓ Valid Ethiopian phone number</div>
            )}
            <div className="form-hint">
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">First Name *</label>
              <input
                type="text"
                className={`form-input ${errors.firstName ? 'error' : formData.firstName ? 'success' : ''}`}
                value={formData.firstName}
                onChange={(e) => {
                  onChange('firstName', e.target.value);
                  if (e.target.value.trim()) {
                    setErrors(prev => ({ ...prev, firstName: '' }));
                  }
                }}
                required
              />
              {errors.firstName && <div className="error-message show">{errors.firstName}</div>}
              {formData.firstName && !errors.firstName && (
                <div className="success-message">✓ Valid first name</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Last Name *</label>
              <input
                type="text"
                className={`form-input ${errors.lastName ? 'error' : formData.lastName ? 'success' : ''}`}
                value={formData.lastName}
                onChange={(e) => {
                  onChange('lastName', e.target.value);
                  if (e.target.value.trim()) {
                    setErrors(prev => ({ ...prev, lastName: '' }));
                  }
                }}
                required
              />
              {errors.lastName && <div className="error-message show">{errors.lastName}</div>}
              {formData.lastName && !errors.lastName && (
                <div className="success-message">✓ Valid last name</div>
              )}
            </div>
          </div>

          <div className="button-group">
            <button type="button" className="btn btn-outline" onClick={onBack}>
              Back
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={!formData.phone || !formData.firstName || !formData.lastName || errors.phone || !phoneValid}
            >
              Continue
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};

export default PersonalInfo;