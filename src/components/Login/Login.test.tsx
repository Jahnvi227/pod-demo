import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Login } from './Login';

describe('Login Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  it('renders login form with email and password inputs', () => {
    render(<Login />);
    expect(screen.getByTestId('email-input')).toBeInTheDocument();
    expect(screen.getByTestId('password-input')).toBeInTheDocument();
    expect(screen.getByTestId('submit-button')).toBeInTheDocument();
  });

  it('displays error when fields are empty', async () => {
    render(<Login />);
    const submitButton = screen.getByTestId('submit-button');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByTestId('error-message')).toHaveTextContent(
        'Email and password are required'
      );
    });
  });

  it('submits form with valid credentials', async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      json: async () => ({ success: true, message: 'Login successful' }),
    });
    global.fetch = mockFetch;

    render(<Login />);
    const user = userEvent.setup();

    await user.type(screen.getByTestId('email-input'), 'test@example.com');
    await user.type(screen.getByTestId('password-input'), 'password123');
    await user.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        '/api/login',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ email: 'test@example.com', password: 'password123' }),
        })
      );
    });
  });

  it('displays error when login fails', async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      json: async () => ({ success: false, message: 'Invalid credentials' }),
    });
    global.fetch = mockFetch;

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
    const mockFetch = jest.fn(() => new Promise(() => {}));
    global.fetch = mockFetch;

    render(<Login />);
    const user = userEvent.setup();

    await user.type(screen.getByTestId('email-input'), 'test@example.com');
    await user.type(screen.getByTestId('password-input'), 'password123');
    await user.click(screen.getByTestId('submit-button'));

    const submitButton = screen.getByTestId('submit-button') as HTMLButtonElement;
    expect(submitButton.disabled).toBe(true);
  });

  it('handles network errors gracefully', async () => {
    const mockFetch = jest.fn().mockRejectedValue(new Error('Network error'));
    global.fetch = mockFetch;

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
    const mockFetch = jest.fn()
      .mockResolvedValueOnce({
        json: async () => ({ success: false, message: 'Invalid credentials' }),
      })
      .mockResolvedValueOnce({
        json: async () => ({ success: true, message: 'Login successful' }),
      });
    global.fetch = mockFetch;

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
