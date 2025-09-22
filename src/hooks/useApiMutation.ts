import { useMutation, UseMutationOptions, UseMutationResult, useQueryClient, QueryKey } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';

type ApiMutationOptions<TData, TError, TVariables> = Omit<UseMutationOptions<TData, TError, TVariables>, 'mutationFn'> & {
  mutationFn: UseMutationOptions<TData, TError, TVariables>['mutationFn'];
  successMessage?: string;
  errorMessage?: string | ((error: TError) => string);
  invalidateQueries?: QueryKey[];
};

export function useApiMutation<TData = unknown, TError = unknown, TVariables = void>(
  options: ApiMutationOptions<TData, TError, TVariables>
): UseMutationResult<TData, TError, TVariables> {
  const queryClient = useQueryClient();
  const { successMessage, errorMessage, invalidateQueries, ...restOptions } = options;

  return useMutation({
    ...restOptions,
    onSuccess: (data, variables, context) => {
      if (successMessage) {
        toast.success(successMessage);
      }
      if (invalidateQueries) {
        invalidateQueries.forEach(queryKey => {
          queryClient.invalidateQueries(queryKey);
        });
      }
      if (options.onSuccess) {
        options.onSuccess(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      let message = 'An unexpected error occurred.';
      
      // Better error handling for common HTTP errors
      if (error && typeof error === 'object' && 'message' in error) {
        message = (error as any).message;
      }
      
      if (typeof errorMessage === 'function') {
        message = (errorMessage as (error: TError) => string)(error);
      } else if (typeof errorMessage === 'string') {
        message = errorMessage;
      }
      
      // Parse JSON error messages if available
      try {
        const parsedError = JSON.parse(message);
        if (parsedError.message) {
          message = parsedError.message;
        }
      } catch {
        // Keep original message if not JSON
      }
      
      toast.error(message);

      if (options.onError) {
        options.onError(error, variables, context);
      }
    },
  });
}
