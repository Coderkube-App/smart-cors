import { RequestHandler } from 'express';

export interface SmartCorsOptions {
    /**
     * Environment mode. 'auto' reads NODE_ENV, or pass 'development' / 'production' explicitly.
     * @default 'auto'
     */
    environment?: 'auto' | 'development' | 'production';

    /**
     * Allowed origins for all environments. Supports exact URLs and wildcard subdomain
     * patterns like '*.example.com'.
     * @default []
     */
    origins?: string[];

    /**
     * Origins allowed only in development mode.
     * @default []
     */
    devOrigins?: string[];

    /**
     * Origins allowed only in production mode.
     * @default []
     */
    productionOrigins?: string[];

    /**
     * Allow cookies and Authorization headers to be sent cross-origin.
     * Cannot be combined with origins: ['*'].
     * @default false
     */
    credentials?: boolean;

    /**
     * Allowed HTTP methods.
     * @default ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD']
     */
    methods?: string[];

    /**
     * Allowed request headers. Empty array reflects the requested headers back.
     * @default []
     */
    headers?: string[];

    /**
     * Response headers exposed to client-side JavaScript.
     * @default []
     */
    exposedHeaders?: string[];

    /**
     * Preflight OPTIONS cache duration in seconds.
     * @default 86400
     */
    maxAge?: number;

    /**
     * Automatically intercept and respond to OPTIONS preflight requests.
     * @default true
     */
    autoPreflight?: boolean;

    /**
     * In development mode, automatically allow all localhost origins on any port
     * (localhost, 127.0.0.1, [::1]).
     * @default true
     */
    allowAllInDev?: boolean;

    /**
     * Print detailed diagnostic boxes to the terminal for every request.
     * @default false
     */
    debug?: boolean;

    /**
     * Print copy-pasteable config fix suggestions for blocked requests.
     * @default true
     */
    suggestFixes?: boolean;

    /**
     * Run startup security audits and print warnings for dangerous configurations.
     * @default true
     */
    securityChecks?: boolean;

    /**
     * Enable live metric collection for the CLI monitor dashboard.
     * @default false
     */
    analytics?: boolean;

    /**
     * Custom file path for the analytics IPC JSON file.
     * Defaults to '.node-smart-cors-analytics.json' in process.cwd().
     * @default null
     */
    analyticsFile?: string | null;
}

/**
 * Creates a node-smart-cors Express middleware instance.
 *
 * @example
 * import smartCors from 'node-smart-cors';
 * app.use(smartCors({ origins: ['https://myapp.com'] }));
 */
declare function smartCors(options?: SmartCorsOptions): RequestHandler;

export default smartCors;
export = smartCors;