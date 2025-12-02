/**
 * Utilitaire pour contrôler le mock HubSpot depuis les tests E2E
 * Usage:
 *   const mockControl = new MockControl('http://localhost:4000');
 *   await mockControl.enableError('validation', 'INVALID_EMAIL', 'Invalid email format', 'email');
 *   await mockControl.disableError();
 *   await mockControl.reset();
 */

export class MockControl {
  private baseUrl:string;
  constructor(baseUrl = 'http://localhost:4000') {
    this.baseUrl = baseUrl;
  }

  /**
   * Get the current status of the mock
   */
  async getStatus() {
    const response = await fetch(`${this.baseUrl}/__mock-control/status`);
    if (!response.ok) {
      throw new Error(`Failed to get mock status: ${response.statusText}`);
    }
    return response.json();
  }

  /**
   * Enable error mode
   * @param {string} type - 'validation' | 'unauthorized' | 'server_error'
   * @param {string} code - Error code like 'INVALID_EMAIL', 'INVALID_INTEGER'
   * @param {string} message - Human readable error message
   * @param {string|string[]} propertyName - Name of the property causing error
   */
  async enableError(type: string, code = "", message = "", propertyName = "") {
    const response = await fetch(`${this.baseUrl}/__mock-control/error/enable`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type,
        code,
        message,
        propertyName,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `Failed to enable error mode: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Disable error mode and return to normal operation
   */
  async disableError() {
    const response = await fetch(`${this.baseUrl}/__mock-control/error/disable`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Failed to disable error mode: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Reset the mock to initial state
   */
  async reset() {
    const response = await fetch(`${this.baseUrl}/__mock-control/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Failed to reset mock: ${response.statusText}`);
    }

    return response.json();
  }
}

export default MockControl;
