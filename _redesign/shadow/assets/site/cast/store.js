// Every piece of leather is cut once, however many puppets wear it.
const store = new Map();
export const once = (key, cut) => {
  if (!store.has(key)) store.set(key, cut());
  return store.get(key);
};
