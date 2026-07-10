import { login } from './authService';

describe('authService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  it('calls /api/login with correct method, headers, and body', async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      json: async () => ({ success: true, message: 'Login successful' }),
    });
    global.fetch = mockFetch;

    await login({ email: 'test@example.com', password: 'password123' });

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/login',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'test@example.com', password: 'password123' }),
      })
    );
  });

  it('returns the parsed JSON response on success', async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      json: async () => ({ success: true, message: 'Login successful' }),
    });
    global.fetch = mockFetch;

    const result = await login({ email: 'test@example.com', password: 'password123' });

    expect(result).toEqual({ success: true, message: 'Login successful' });
  });

  it('returns the parsed JSON response on server-side failure', async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      json: async () => ({ success: false, message: 'Invalid credentials' }),
    });
    global.fetch = mockFetch;

    const result = await login({ email: 'test@example.com', password: 'wrong' });

    expect(result).toEqual({ success: false, message: 'Invalid credentials' });
  });

  it('rejects when fetch throws a network error', async () => {
    const mockFetch = jest.fn().mockRejectedValue(new Error('Network error'));
    global.fetch = mockFetch;

    await expect(login({ email: 'test@example.com', password: 'password123' })).rejects.toThrow(
      'Network error'
    );
  });
});
