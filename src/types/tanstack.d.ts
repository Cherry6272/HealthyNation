declare module '@tanstack/react-query' {
  export class QueryClient {
    constructor(config?: any);
    [key: string]: any;
  }
  export const QueryClientProvider: any;
  export function useQuery<T = any>(...args: any[]): any;
  export function useMutation<T = any>(...args: any[]): any;
  export function useQueryClient(): any;
}
