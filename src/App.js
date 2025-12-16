import React, { useState } from 'react';
import './App.css';
import { validateField, validateAllApplicants } from './utils/validation';

const App = () => {
  const [applicants, setApplicants] = useState([
    {
      id: 1,
      firstName: '',
      lastName: '',
      mobile: '',
      email: '',
      isPrimary: true
    }
  ]);

  const [errors, setErrors] = useState({});

  const handleFieldValidation = (field, value, applicantId) => {
    const key = `${applicantId}-${field}`;
    const validation = validateField(field, value);

    setErrors(prev => ({
      ...prev,
      [key]: validation.error
    }));

    return validation.isValid;
  };

  const handleInputChange = (applicantId, field, value) => {
    setApplicants(prevApplicants =>
      prevApplicants.map(applicant =>
        applicant.id === applicantId
          ? { ...applicant, [field]: value }
          : applicant
      )
    );

    const key = `${applicantId}-${field}`;
    if (errors[key]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[key];
        return newErrors;
      });
    }
  };

  const handlePrimaryChange = (applicantId) => {
    setApplicants(prevApplicants =>
      prevApplicants.map(applicant => ({
        ...applicant,
        isPrimary: applicant.id === applicantId
      }))
    );
  };

  const handleAddApplicant = () => {
    const newId = Math.max(...applicants.map(a => a.id), 0) + 1;
    setApplicants(prevApplicants => [
      ...prevApplicants,
      {
        id: newId,
        firstName: '',
        lastName: '',
        mobile: '',
        email: '',
        isPrimary: false
      }
    ]);
  };

  const handleRemoveApplicant = (applicantId) => {
    if (applicants.length <= 1) {
      return; 
    }

    const applicantToRemove = applicants.find(a => a.id === applicantId);
    const willRemovePrimary = applicantToRemove?.isPrimary;

    setApplicants(prevApplicants => {
      const filtered = prevApplicants.filter(a => a.id !== applicantId);
      
      if (willRemovePrimary && filtered.length > 0) {
        filtered[0].isPrimary = true;
      }
      
      return filtered;
    });

    setErrors(prev => {
      const newErrors = { ...prev };
      Object.keys(newErrors).forEach(key => {
        if (key.startsWith(`${applicantId}-`)) {
          delete newErrors[key];
        }
      });
      return newErrors;
    });
  };

  const handleBlur = (applicantId, field, value) => {
    handleFieldValidation(field, value, applicantId);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const validation = validateAllApplicants(applicants);
    
    setErrors(validation.errors);

    if (validation.isValid) {
      // eslint-disable-next-line no-console
      console.log('Form submitted with applicants:', applicants);
      alert('Form submitted successfully! Check the console for the data.');
    } else {
      alert('Please fix the errors before submitting.');
    }
  };

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>Applicant Form</h1>
          <p className="subtitle">Add one or more applicants to the form</p>
        </header>

        <form onSubmit={handleSubmit} className="form">
          {applicants.map((applicant, index) => (
            <div key={applicant.id} className="applicant-card">
              <div className="applicant-header">
                <h2>Applicant {index + 1}</h2>
                {applicants.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveApplicant(applicant.id)}
                    className="remove-button"
                    aria-label={`Remove applicant ${index + 1}`}
                  >
                    ×
                  </button>
                )}
              </div>

              <div className="primary-checkbox-container">
                <label className="primary-checkbox-label">
                  <input
                    type="checkbox"
                    checked={applicant.isPrimary}
                    onChange={() => handlePrimaryChange(applicant.id)}
                    className="primary-checkbox"
                  />
                  <span className="primary-checkbox-text">Primary Applicant</span>
                </label>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor={`firstName-${applicant.id}`}>
                    First Name <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    id={`firstName-${applicant.id}`}
                    value={applicant.firstName}
                    onChange={(e) => handleInputChange(applicant.id, 'firstName', e.target.value)}
                    onBlur={(e) => handleBlur(applicant.id, 'firstName', e.target.value)}
                    className={errors[`${applicant.id}-firstName`] ? 'error' : ''}
                    placeholder="Enter first name"
                  />
                  {errors[`${applicant.id}-firstName`] && (
                    <span className="error-message">{errors[`${applicant.id}-firstName`]}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor={`lastName-${applicant.id}`}>
                    Last Name <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    id={`lastName-${applicant.id}`}
                    value={applicant.lastName}
                    onChange={(e) => handleInputChange(applicant.id, 'lastName', e.target.value)}
                    onBlur={(e) => handleBlur(applicant.id, 'lastName', e.target.value)}
                    className={errors[`${applicant.id}-lastName`] ? 'error' : ''}
                    placeholder="Enter last name"
                  />
                  {errors[`${applicant.id}-lastName`] && (
                    <span className="error-message">{errors[`${applicant.id}-lastName`]}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor={`mobile-${applicant.id}`}>
                    Mobile Number <span className="required">*</span>
                  </label>
                  <input
                    type="tel"
                    id={`mobile-${applicant.id}`}
                    value={applicant.mobile}
                    onChange={(e) => handleInputChange(applicant.id, 'mobile', e.target.value)}
                    onBlur={(e) => handleBlur(applicant.id, 'mobile', e.target.value)}
                    className={errors[`${applicant.id}-mobile`] ? 'error' : ''}
                    placeholder="Enter mobile number"
                  />
                  {errors[`${applicant.id}-mobile`] && (
                    <span className="error-message">{errors[`${applicant.id}-mobile`]}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor={`email-${applicant.id}`}>
                    Email <span className="required">*</span>
                  </label>
                  <input
                    type="email"
                    id={`email-${applicant.id}`}
                    value={applicant.email}
                    onChange={(e) => handleInputChange(applicant.id, 'email', e.target.value)}
                    onBlur={(e) => handleBlur(applicant.id, 'email', e.target.value)}
                    className={errors[`${applicant.id}-email`] ? 'error' : ''}
                    placeholder="Enter email address"
                  />
                  {errors[`${applicant.id}-email`] && (
                    <span className="error-message">{errors[`${applicant.id}-email`]}</span>
                  )}
                </div>
              </div>
            </div>
          ))}

          <div className="form-actions">
            <button
              type="button"
              onClick={handleAddApplicant}
              className="add-button"
            >
              + Add Another Applicant
            </button>

            <button type="submit" className="submit-button">
              Submit Application
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default App;

