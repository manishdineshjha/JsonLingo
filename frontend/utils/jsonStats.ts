
export function countStrings(
  obj: any,
): number {
  let count = 0;

  function walk(
    value: any,
  ) {
    if (
      typeof value ===
      'string'
    ) {
      count++;
      return;
    }

    if (
      Array.isArray(value)
    ) {
      value.forEach(walk);
      return;
    }

    if (
      value &&
      typeof value ===
        'object'
    ) {
      Object.values(
        value,
      ).forEach(walk);
    }
  }

  walk(obj);

  return count;
}