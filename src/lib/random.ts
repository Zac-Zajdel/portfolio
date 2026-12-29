/** Any one of these, chosen at random. */
export const pick = <T>(items: ArrayLike<T>) =>
  items[Math.floor(Math.random() * items.length)]!;
