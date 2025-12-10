import React from 'react';

const Success = ({ onNewRegistration, formData, serviceType }) => {
  const getServiceName = (type) => {
    switch(type) {
      case 'cargo': return 'Cargo Service';
      case 'ride': return 'Ride Hailing';
      case 'motorcycle': return 'Motorcycle Service';
      default: return 'Service';
    }
  };

  return (
    <section className="success-container fade-in">
      <div className="container">
        <div className="success-content">
          <div className="success-icon">
            <div className="checkmark">✓</div>
          </div>
          
          <h1 className="success-title">Registration Successful!</h1>
          
          <div className="success-card">
            <div className="success-header">
              <h2>Welcome to Little!</h2>
              <p>Your driver registration has been submitted successfully</p>
            </div>

            <div className="registration-details">
              <h3>Registration Details</h3>
              
              <div className="detail-grid">
                <div className="detail-item">
                  <span className="detail-label">Service Type:</span>
                  <span className="detail-value">{getServiceName(serviceType)}</span>
                </div>
                
                <div className="detail-item">
                  <span className="detail-label">Driver Name:</span>
                  <span className="detail-value">{formData.firstName} {formData.lastName}</span>
                </div>
                
                <div className="detail-item">
                  <span className="detail-label">Phone Number:</span>
                  <span className="detail-value">{formData.phone}</span>
                </div>
                
                <div className="detail-item">
                  <span className="detail-label">Vehicle Plate:</span>
                  <span className="detail-value">{formData.licensePlate}</span>
                </div>
                
                <div className="detail-item">
                  <span className="detail-label">Vehicle:</span>
                  <span className="detail-value">{formData.vehicleMake} {formData.vehicleModel}</span>
                </div>
                
                <div className="detail-item">
                  <span className="detail-label">License Number:</span>
                  <span className="detail-value">{formData.licenseNumber}</span>
                </div>
              </div>
            </div>

            <div className="next-steps">
              <h3>What Happens Next?</h3>
              <div className="steps-timeline">
                <div className="step">
                  <div className="step-number">1</div>
                  <div className="step-content">
                    <h4>Application Review</h4>
                    <p>Our team will verify your documents and information within 24-48 hours</p>
                  </div>
                </div>
                
                <div className="step">
                  <div className="step-number">2</div>
                  <div className="step-content">
                    <h4>Background Check</h4>
                    <p>We'll conduct a quick background verification</p>
                  </div>
                </div>
                
                <div className="step">
                  <div className="step-number">3</div>
                  <div className="step-content">
                    <h4>Approval & Onboarding</h4>
                    <p>You'll receive an SMS with approval and next steps</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="contact-info">
              <h3>Need Help?</h3>
              <div className="contact-details">
                <div className="contact-item">
                  <span className="contact-icon">📞</span>
                  <span>Customer Support: +251 911 234 567</span>
                </div>
                <div className="contact-item">
                  <span className="contact-icon">✉️</span>
                  <span>Email: support@little.et</span>
                </div>
                <div className="contact-item">
                  <span className="contact-icon">🕒</span>
                  <span>Support Hours: 8:00 AM - 6:00 PM (Mon-Sat)</span>
                </div>
              </div>
            </div>

            <div className="success-actions">
              <button 
                className="btn btn-primary btn-large"
                onClick={onNewRegistration}
              >
                Register Another Driver
              </button>
              
              <button 
                className="btn btn-outline"
                onClick={() => window.print()}
              >
                Print Confirmation
              </button>
            </div>

            <div className="success-footer">
              <p>
                <strong>Note:</strong> Keep your phone nearby. We'll contact you via SMS and phone call 
                for any additional information needed.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Success;