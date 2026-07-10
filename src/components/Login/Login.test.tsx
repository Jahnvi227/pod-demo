import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { Login } from './Login';
import { login } from '../../services/authService';

jest.mock('../../services/authService');
const mockLogin = login as jest.MockedFunction<typeof login>;

describe('Login Component', () => {
  beforeEach(() => {
    mockLogin.mockReset();
  });

  it('renders login form with email and password inputs', () => {
    render(<Login />);
    expect(screen.getByTestId('email-input')).toBeInTheDocument();
    expect(screen.getByTestId('password-input')).toBeInTheDocument();
    expect(screen.getByTestId('submit-button')).toBeInTheDocument();
  });

  it('displays error when fields are empty', async () => {
    render(<Login />);
    const user = userEvent.setup();
    const submitButton = screen.getByTestId('submit-button');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByTestId('error-message')).toHaveTextContent(
        'Email and password are required'
      );
    });
  });

  it('submits form with valid credentials', async () => {
    mockLogin.mockResolvedValue({ success: true, message: 'Login successful' });

    render(<Login />);
    const user = userEvent.setup();

    await user.type(screen.getByTestId('email-input'), 'test@example.com');
    await user.type(screen.getByTestId('password-input'), 'password123');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({ email: 'test@example.com', password: 'password123' });
    });
  });

  it('displays error when login fails', async () => {
    mockLogin.mockResolvedValue({ success: false, message: 'Invalid credentials' });

    render(<Login />);
    const user = userEvent.setup();

    await user.type(screen.getByTestId('email-input'), 'test@example.com');
    await user.type(screen.getByTestId('password-input'), 'wrongpassword');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.getByTestId('error-message')).toHaveTextContent('Invalid credentials');
    });
  });

  it('disables submit button while loading', async () => {
    mockLogin.mockImplementation(() => new Promise(() => {}));

    render(<Login />);
    const user = userEvent.setup();

    await user.type(screen.getByTestId('email-input'), 'test@example.com');
    await user.type(screen.getByTestId('password-input'), 'password123');
    await user.click(screen.getByTestId('submit-button'));

    const submitButton = screen.getByTestId('submit-button') as HTMLButtonElement;
    expect(submitButton.disabled).toBe(true);
  });

  it('handles network errors gracefully', async () => {
    mockLogin.mockRejectedValue(new Error('Network error'));

    render(<Login />);
    const user = userEvent.setup();

    await user.type(screen.getByTestId('email-input'), 'test@example.com');
    await user.type(screen.getByTestId('password-input'), 'password123');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.getByTestId('error-message')).toHaveTextContent(
        'An error occurred. Please try again.'
      );
    });
  });

  it('clears error message when user corrects credentials', async () => {
    mockLogin
      .mockResolvedValueOnce({ success: false, message: 'Invalid credentials' })
      .mockResolvedValueOnce({ success: true, message: 'Login successful' });

    render(<Login />);
    const user = userEvent.setup();

    await user.type(screen.getByTestId('email-input'), 'test@example.com');
    await user.type(screen.getByTestId('password-input'), 'wrong');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.getByTestId('error-message')).toBeInTheDocument();
    });

    const emailInput = screen.getByTestId('email-input') as HTMLInputElement;
    await user.clear(emailInput);
    await user.type(screen.getByTestId('email-input'), 'correct@example.com');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(screen.queryByTestId('error-message')).not.toBeInTheDocument();
    });
  });
});
