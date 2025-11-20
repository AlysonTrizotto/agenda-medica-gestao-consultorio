import { AxiosInstance } from 'axios';

declare global {
    interface Window {
        axios: AxiosInstance;
    }
    
    // Ziggy route function
    function route(name: string, params?: any): string;

    interface ImportMetaEnv {
        readonly VITE_APP_NAME: string;
        readonly VITE_APP_URL: string;
        readonly VITE_TURN_SERVER_URL?: string;
        readonly VITE_TURN_USERNAME?: string;
        readonly VITE_TURN_PASSWORD?: string;
    }

    interface ImportMeta {
        readonly env: ImportMetaEnv;
        readonly glob: (pattern: string) => Record<string, () => Promise<unknown>>;
    }
}

declare module '*.tsx' {
    const content: any;
    export default content;
}

export {};
