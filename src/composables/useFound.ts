import { ref, Ref } from 'vue';

export type Discovery = 'ideas' | 'rants';

const storageKey = (name: Discovery) => `electrolula-${name}-found`;

// Module-level so the spot where a page is found and the header share one flag per page
const flags: Record<Discovery, Ref<boolean>> = {
  ideas: ref(localStorage.getItem(storageKey('ideas')) === 'true'),
  rants: ref(localStorage.getItem(storageKey('rants')) === 'true'),
};

// Set the first time a hidden link to the page is clicked; the header then shows its icon
export function useFound(name: Discovery) {
  const found = flags[name];

  const markFound = () => {
    found.value = true;
    localStorage.setItem(storageKey(name), 'true');
  };

  return { found, markFound };
}
