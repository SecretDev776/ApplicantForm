import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from './App';

// Mock window.alert
global.alert = jest.fn();
global.console.log = jest.fn();

describe('App Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders the form with initial applicant', () => {
    render(<App />);
    expect(screen.getByText('Applicant Form')).toBeInTheDocument();
    expect(screen.getByText('Applicant 1')).toBeInTheDocument();
    expect(screen.getByLabelText(/First Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Last Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Mobile Number/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
  });

  test('displays primary applicant checkbox', () => {
    render(<App />);
    const primaryCheckbox = screen.getByText('Primary Applicant').closest('label').querySelector('input[type="checkbox"]');
    expect(primaryCheckbox).toBeInTheDocument();
    expect(primaryCheckbox).toBeChecked();
  });

  test('allows adding a new applicant', () => {
    render(<App />);
    const addButton = screen.getByText('+ Add Another Applicant');
    
    fireEvent.click(addButton);
    
    expect(screen.getByText('Applicant 1')).toBeInTheDocument();
    expect(screen.getByText('Applicant 2')).toBeInTheDocument();
    
    // Should have two sets of form fields
    const firstNameInputs = screen.getAllByLabelText(/First Name/i);
    expect(firstNameInputs).toHaveLength(2);
  });

  test('allows removing an applicant when more than one exists', () => {
    render(<App />);
    const addButton = screen.getByText('+ Add Another Applicant');
    
    // Add a second applicant
    fireEvent.click(addButton);
    expect(screen.getByText('Applicant 2')).toBeInTheDocument();
    
    // Remove the second applicant
    const removeButtons = screen.getAllByRole('button', { name: /Remove applicant/i });
    fireEvent.click(removeButtons[1]);
    
    expect(screen.queryByText('Applicant 2')).not.toBeInTheDocument();
    expect(screen.getByText('Applicant 1')).toBeInTheDocument();
  });

  test('does not show remove button when only one applicant exists', () => {
    render(<App />);
    const removeButtons = screen.queryAllByRole('button', { name: /Remove applicant/i });
    expect(removeButtons).toHaveLength(0);
  });

  test('prevents removing the last applicant', () => {
    render(<App />);
    const addButton = screen.getByText('+ Add Another Applicant');
    fireEvent.click(addButton);
    
    // Remove second applicant
    const removeButtons = screen.getAllByRole('button', { name: /Remove applicant/i });
    fireEvent.click(removeButtons[1]);
    
    // Should still have one applicant
    expect(screen.getByText('Applicant 1')).toBeInTheDocument();
    expect(screen.queryByText('Applicant 2')).not.toBeInTheDocument();
  });

  test('allows changing primary applicant', () => {
    render(<App />);
    const addButton = screen.getByText('+ Add Another Applicant');
    fireEvent.click(addButton);
    
    const checkboxes = screen.getAllByText('Primary Applicant').map(label => 
      label.closest('label').querySelector('input[type="checkbox"]')
    );
    
    // First applicant should be primary initially
    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).not.toBeChecked();
    
    // Click second applicant's primary checkbox
    fireEvent.click(checkboxes[1]);
    
    // Second applicant should now be primary
    expect(checkboxes[0]).not.toBeChecked();
    expect(checkboxes[1]).toBeChecked();
  });

  test('ensures exactly one primary applicant at all times', () => {
    render(<App />);
    const addButton = screen.getByText('+ Add Another Applicant');
    fireEvent.click(addButton);
    fireEvent.click(addButton);
    
    const checkboxes = screen.getAllByText('Primary Applicant').map(label => 
      label.closest('label').querySelector('input[type="checkbox"]')
    );
    
    // Initially first is primary
    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).not.toBeChecked();
    expect(checkboxes[2]).not.toBeChecked();
    
    // Make second primary
    fireEvent.click(checkboxes[1]);
    expect(checkboxes[0]).not.toBeChecked();
    expect(checkboxes[1]).toBeChecked();
    expect(checkboxes[2]).not.toBeChecked();
    
    // Make third primary
    fireEvent.click(checkboxes[2]);
    expect(checkboxes[0]).not.toBeChecked();
    expect(checkboxes[1]).not.toBeChecked();
    expect(checkboxes[2]).toBeChecked();
  });

  test('automatically makes first remaining applicant primary when primary is removed', () => {
    render(<App />);
    const addButton = screen.getByText('+ Add Another Applicant');
    fireEvent.click(addButton);
    
    // Make second applicant primary
    const checkboxes = screen.getAllByText('Primary Applicant').map(label => 
      label.closest('label').querySelector('input[type="checkbox"]')
    );
    fireEvent.click(checkboxes[1]);
    
    // Remove second applicant (the primary one)
    const removeButtons = screen.getAllByRole('button', { name: /Remove applicant/i });
    fireEvent.click(removeButtons[1]);
    
    // First applicant should now be primary
    const remainingCheckbox = screen.getByText('Primary Applicant').closest('label').querySelector('input[type="checkbox"]');
    expect(remainingCheckbox).toBeChecked();
  });

  test('validates required fields on blur', async () => {
    render(<App />);
    const firstNameInput = screen.getByLabelText(/First Name/i);
    
    // Focus and blur without entering value
    fireEvent.focus(firstNameInput);
    fireEvent.blur(firstNameInput);
    
    await waitFor(() => {
      expect(screen.getByText(/First name is required/i)).toBeInTheDocument();
    });
  });

  test('validates email format', async () => {
    render(<App />);
    const emailInput = screen.getByLabelText(/Email/i);
    
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
    fireEvent.blur(emailInput);
    
    await waitFor(() => {
      expect(screen.getByText(/Please enter a valid email address/i)).toBeInTheDocument();
    });
  });

  test('validates mobile number format', async () => {
    render(<App />);
    const mobileInput = screen.getByLabelText(/Mobile Number/i);
    
    fireEvent.change(mobileInput, { target: { value: '123' } });
    fireEvent.blur(mobileInput);
    
    await waitFor(() => {
      expect(screen.getByText(/Please enter a valid mobile number/i)).toBeInTheDocument();
    });
  });

  test('clears error when user starts typing', async () => {
    render(<App />);
    const firstNameInput = screen.getByLabelText(/First Name/i);
    
    // Trigger validation error
    fireEvent.focus(firstNameInput);
    fireEvent.blur(firstNameInput);
    
    await waitFor(() => {
      expect(screen.getByText(/First name is required/i)).toBeInTheDocument();
    });
    
    // Start typing
    fireEvent.change(firstNameInput, { target: { value: 'J' } });
    
    await waitFor(() => {
      expect(screen.queryByText(/First name is required/i)).not.toBeInTheDocument();
    });
  });

  test('prevents form submission with invalid data', () => {
    render(<App />);
    const submitButton = screen.getByText('Submit Application');
    
    fireEvent.click(submitButton);
    
    expect(global.alert).toHaveBeenCalledWith('Please fix the errors before submitting.');
    expect(global.console.log).not.toHaveBeenCalled();
  });

  test('allows form submission with valid data', () => {
    render(<App />);
    
    // Fill in all required fields
    fireEvent.change(screen.getByLabelText(/First Name/i), { target: { value: 'John' } });
    fireEvent.change(screen.getByLabelText(/Last Name/i), { target: { value: 'Doe' } });
    fireEvent.change(screen.getByLabelText(/Mobile Number/i), { target: { value: '1234567890' } });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'john@example.com' } });
    
    const submitButton = screen.getByText('Submit Application');
    fireEvent.click(submitButton);
    
    expect(global.alert).toHaveBeenCalledWith('Form submitted successfully! Check the console for the data.');
    expect(global.console.log).toHaveBeenCalled();
  });

  test('validates all applicants before submission', () => {
    render(<App />);
    const addButton = screen.getByText('+ Add Another Applicant');
    fireEvent.click(addButton);
    
    // Fill first applicant
    const firstNameInputs = screen.getAllByLabelText(/First Name/i);
    const lastNameInputs = screen.getAllByLabelText(/Last Name/i);
    const emailInputs = screen.getAllByLabelText(/Email/i);
    const mobileInputs = screen.getAllByLabelText(/Mobile Number/i);
    
    fireEvent.change(firstNameInputs[0], { target: { value: 'John' } });
    fireEvent.change(lastNameInputs[0], { target: { value: 'Doe' } });
    fireEvent.change(emailInputs[0], { target: { value: 'john@example.com' } });
    fireEvent.change(mobileInputs[0], { target: { value: '1234567890' } });
    
    // Leave second applicant empty
    const submitButton = screen.getByText('Submit Application');
    fireEvent.click(submitButton);
    
    expect(global.alert).toHaveBeenCalledWith('Please fix the errors before submitting.');
  });

  test('handles input changes correctly', () => {
    render(<App />);
    const firstNameInput = screen.getByLabelText(/First Name/i);
    
    fireEvent.change(firstNameInput, { target: { value: 'John' } });
    expect(firstNameInput.value).toBe('John');
  });

  test('displays error messages for invalid fields', async () => {
    render(<App />);
    const emailInput = screen.getByLabelText(/Email/i);
    
    fireEvent.change(emailInput, { target: { value: 'not-an-email' } });
    fireEvent.blur(emailInput);
    
    await waitFor(() => {
      const errorMessage = screen.getByText(/Please enter a valid email address/i);
      expect(errorMessage).toBeInTheDocument();
      expect(emailInput).toHaveClass('error');
    });
  });
});

