import { NextResponse } from "next/server";

export function withLogging(handler: (req: Request, ...args: any[]) => Promise<Response>) {
  return async (req: Request, ...args: any[]) => {
    const start = Date.now();
    const { method, url } = req;
    const pathname = new URL(url).pathname;
    
    try {
      const response = await handler(req, ...args);
      const duration = Date.now() - start;
      console.log(`[API ResponseTime] ${method} ${pathname} took ${duration}ms - Status: ${response.status}`);
      return response;
    } catch (error) {
      const duration = Date.now() - start;
      console.error(`[API Error] ${method} ${pathname} failed after ${duration}ms:`, error);
      throw error;
    }
  };
}
