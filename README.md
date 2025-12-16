# Applicant Form

A React application for capturing information about one or more applicants with primary applicant selection.

## Features

- Add and remove multiple applicants (minimum of one required)
- Each applicant has fields for:
  - First name (required)
  - Last name (required)
  - Mobile number (required, validated)
  - Email (required, validated)
- Primary applicant selection (exactly one must be selected)
- Form validation with error messages
- Modern, responsive UI design

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

The application will open in your browser at `http://localhost:3000`.

## Assumptions Made

1. **Mobile number validation**: Accepts various formats (with spaces, dashes, parentheses, plus signs) and requires at least 8 digits
2. **Email validation**: Standard email format validation
3. **Primary applicant**: When removing the primary applicant, the first remaining applicant automatically becomes primary
4. **Form submission**: Currently logs to console and shows an alert (in a real application, this would submit to an API)
5. **Styling**: Used CSS for styling to keep dependencies minimal
6. **Accessibility**: Added proper labels and ARIA attributes where appropriate

## Project Structure

```
├── public/
│   └── index.html          # HTML template
├── src/
│   ├── App.js              # Main application component
│   ├── App.css             # Application styles
│   ├── index.js            # React entry point
│   └── index.css           # Global styles
├── package.json            # Dependencies and scripts
└── README.md               # This file
```

## Available Scripts

- `npm start` - Runs the app in development mode
- `npm build` - Builds the app for production
- `npm test` - Launches the test runner in watch mode
- `npm test -- --coverage` - Runs tests with coverage report

## Testing

The project includes comprehensive test coverage:

- **Unit tests** for validation utilities (`src/utils/__tests__/validation.test.js`)
- **Component tests** for the main App component (`src/App.test.js`)

Tests cover:
- Form rendering and initial state
- Adding and removing applicants
- Primary applicant selection and validation
- Field validation (email, mobile, names)
- Form submission with valid/invalid data
- Error handling and display

Run tests with:
```bash
npm test
```

## Validation

Enhanced validation includes:

- **Email validation**: Format checking, length constraints, domain validation
- **Mobile validation**: 8-15 digits (ITU-T E.164 standard), format checking
- **Name validation**: Length constraints (2-50 characters), character restrictions
- **Primary applicant**: Ensures exactly one primary applicant at all times
- **Real-time validation**: Errors clear as user types, validate on blur

