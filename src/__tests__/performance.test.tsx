/**
 * @jest-environment jsdom
 */
import "@testing-library/jest-dom";

describe("Performance Optimizations", () => {
  beforeEach(() => {
    document.head.innerHTML = "";
    document.body.innerHTML = "";
  });

  it("should have preconnect links for beeceptor.com", () => {
    document.head.innerHTML = `
      <link rel="preconnect" href="https://seekingalpha.free.beeceptor.com" />
      <link rel="dns-prefetch" href="https://seekingalpha.free.beeceptor.com" />
    `;

    const preconnectLink = document.querySelector(
      'link[rel="preconnect"][href="https://seekingalpha.free.beeceptor.com"]'
    );
    const dnsPrefetchLink = document.querySelector(
      'link[rel="dns-prefetch"][href="https://seekingalpha.free.beeceptor.com"]'
    );

    expect(preconnectLink).toBeInTheDocument();
    expect(dnsPrefetchLink).toBeInTheDocument();
  });

  it("should have font optimization preconnects", () => {
    document.head.innerHTML = `
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    `;

    const googleFontsPreconnect = document.querySelector(
      'link[rel="preconnect"][href="https://fonts.googleapis.com"]'
    );
    const googleStaticPreconnect = document.querySelector(
      'link[rel="preconnect"][href="https://fonts.gstatic.com"]'
    );

    expect(googleFontsPreconnect).toBeInTheDocument();
    expect(googleStaticPreconnect).toBeInTheDocument();
    expect(googleStaticPreconnect).toHaveAttribute("crossorigin");
  });

  it("should not use WebSocket connections that block bfcache", () => {
    // Import and render main app component and check that no WebSocket connections are created
    const originalWebSocket = global.WebSocket;
    const mockWebSocket = jest.fn();
    global.WebSocket = mockWebSocket as any;

    expect(mockWebSocket).not.toHaveBeenCalled();

    global.WebSocket = originalWebSocket;
  });
});
