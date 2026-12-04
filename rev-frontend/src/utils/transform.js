export function getTransformPairs(transform) {
  if (!Array.isArray(transform) || transform.length === 0) {
    return [];
  }

  if (transform.every((value) => typeof value === 'string')) {
    const [from, to] = transform;
    return [{ from: from || '', to: to || from || '' }];
  }

  return transform
    .filter((pair) => pair && typeof pair === 'object' && !Array.isArray(pair))
    .map((pair) => {
      const from = pair.from ?? pair.From;
      const to = pair.to ?? pair.To;
      return {
        from: typeof from === 'string' ? from : '',
        to: typeof to === 'string' ? to : '',
      };
    });
}

export function formatTransformPair(pair) {
  const capitalize = (value) => {
    const label = value || 'string';
    return label.charAt(0).toUpperCase() + label.slice(1);
  };

  return `${capitalize(pair.from)} → ${capitalize(pair.to || pair.from)}`;
}
