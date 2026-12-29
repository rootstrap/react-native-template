import type {
  GetNextPageParamFunction,
  GetPreviousPageParamFunction,
} from '@tanstack/react-query';

export type PaginateQuery<T> = {
  results: T[];
  count: number;
  next: string | null;
  previous: string | null;
};

type KeyParams = {
  [key: string]: unknown;
};
export const DEFAULT_LIMIT = 10;

export function getQueryKey<T extends KeyParams>(key: string, params?: T) {
  return [key, ...(params ? [params] : [])];
}

// for infinite query pages  to flatList data
export function normalizePages<T>(pages?: Array<PaginateQuery<T>>): Array<T> {
  return pages
    ? pages.reduce(
        (prev: Array<T>, current) => [...prev, ...current.results],
        [],
      )
    : [];
}

const URL_PARAMS_REGEX = /[?&]([^=#]+)=([^&#]*)/g;

// a function that accept a url and return params as an object
export function getUrlParameters(
  url: string | null,
): Record<string, string> | null {
  if (url === null) {
    return null;
  }
<<<<<<< HEAD:src/api/common/utils.tsx
  const urlObj = new URL(url);
  const params: { [key: string]: string } = {};
  urlObj.searchParams.forEach((value, key) => {
    params[key] = value;
  });
=======
  const params: Record<string, string> = {};
  // matchAll works on a copy of the regex, so the shared global regex keeps no state between calls
  for (const [, key, value] of url.matchAll(URL_PARAMS_REGEX)) {
    params[key] = value;
  }
>>>>>>> 004452d:src/lib/api/utils.tsx
  return params;
}

export const getPreviousPageParam: GetNextPageParamFunction<
  unknown,
  PaginateQuery<unknown>
> = page => getUrlParameters(page.previous)?.offset ?? null;

export const getNextPageParam: GetPreviousPageParamFunction<
  unknown,
  PaginateQuery<unknown>
> = page => getUrlParameters(page.next)?.offset ?? null;

type GenericObject = { [key: string]: unknown };

function isGenericObject(value: unknown): value is GenericObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function toCamelCase(obj: GenericObject): GenericObject {
  const newObj: GenericObject = {};
  for (const key in obj) {
    if (Object.hasOwn(obj, key)) {
      const newKey = key.replaceAll(/_([a-z])/g, g => g[1].toUpperCase());
      const value = obj[key];
      if (isGenericObject(value)) {
        newObj[newKey] = toCamelCase(value);
      }
      else {
        newObj[newKey] = value;
      }
    }
  }
  return newObj;
}

function camelToSnake(key: string): string {
  return key.replaceAll(/([a-z])([A-Z])/g, '$1_$2').toLowerCase();
}

export function toSnakeCase(obj: GenericObject): GenericObject {
  const newObj: GenericObject = {};

  for (const [key, value] of Object.entries(obj)) {
    const newKey = camelToSnake(key);
    newObj[newKey]
      = isGenericObject(value) && value !== null ? toSnakeCase(value) : value;
  }
  return newObj;
}
