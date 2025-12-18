import app from "../../hubspot-mock/app";

/**
 * Utilitaire pour contrôler et lire le mock HubSpot depuis les tests E2E
 * Usage:
 *   const mockControl = new MockControl('http://127.0.0.1:4000');
 *   await mockControl.enableError('validation', 'INVALID_EMAIL', 'Invalid email format', 'email');
 *   await mockControl.disableError();
 *   await mockControl.reset();
 */

export default class MockControl {
  private baseUrl: string;
  public httpServer: any; //FIXME : should be trough a Get
  public app: any; //FIXME : should be trough a Get
  private activeSockets: Set<any> = new Set();
  
  constructor(baseUrl = "http://127.0.0.1:4000", startServer = false) {
    this.baseUrl = baseUrl;
    this.app = app;
    if (startServer) this.start();
  }

  async start(port = 4000) {
    if (this.httpServer) return;
    // Start server and wait for it to become healthy
    this.httpServer = await (app as any).listen(port, () => console.log("Hubspot mock running"));
    if (!this.httpServer) throw new Error("Failed to launch mock server");

    // Track all active connections for forceful cleanup in stop()
    this.httpServer.on('connection', (socket: any) => {
      this.activeSockets.add(socket);
      socket.on('close', () => {
        this.activeSockets.delete(socket);
      });
    });

    // Poll the status endpoint until it's responsive or timeout (5s)
    const maxAttempts = 50;
    const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
    let lastErr: any = null;
    for (let i = 0; i < maxAttempts; i++) {
      try {
        const res = await fetch(`${this.baseUrl}/__mock-control/status`);
        if (res.ok) return;
        lastErr = new Error(`Status returned ${res.status}`);
      } catch (e) {
        lastErr = e;
      }
      await delay(100);
    }
    // If we reach here, server didn't respond in time -> stop and throw
    try {
      this.httpServer.close();
    } catch (_) {
      /* ignore */
    }
    this.httpServer = null;
    throw lastErr || new Error('Mock server did not become healthy in time');
  }

  async stop() {
    if (!this.httpServer) return;
    
    // close may be sync or async depending on server, wrap in Promise
    await new Promise<void>((resolve) => {
      try {
        this.httpServer.close(() => {
          resolve();
        });
      } catch (_e) {
        resolve();
      }
    });
    
    // After server is closed, wait a bit for pending connections to error out gracefully
    await new Promise(r => setTimeout(r, 200));
    
    // Now destroy remaining sockets
    for (const socket of this.activeSockets) {
      if (!socket.destroyed) {
        socket.destroy();
      }
    }
    this.activeSockets.clear();
    this.httpServer = null;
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
      method: "POST",
      headers: { "Content-Type": "application/json" },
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
   * Enable timeout mode
   */
  async enableTimeout() {
    const response = await fetch(`${this.baseUrl}/__mock-control/timeout/enable`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `Failed to enable timeout mode: ${response.statusText}`);
    }
  }

  /**
   * Disable timeout mode
   */
  async diableTimeout() {
    const response = await fetch(`${this.baseUrl}/__mock-control/timeout/disable`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `Failed to disable timeout mode: ${response.statusText}`);
    }
  }

  /**
   * Disable error mode and return to normal operation
   */
  async disableError() {
    const response = await fetch(`${this.baseUrl}/__mock-control/error/disable`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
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
    try {
      const response = await fetch(`${this.baseUrl}/__mock-control/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Failed to reset mock: ${response.statusText}`);
      }

      return response.json();
    } catch (error) {
      throw error instanceof Error ? error : new Error(String(error));
    }
  }

  async getProspects(): Promise<any[]> {
    const response = await fetch(`${this.baseUrl}/__mock-control/prospects`);
    if (!response.ok) {
      throw new Error(`Failed to get prospects: ${response.statusText}`);
    }
    return response.json();
  }
}
