/* Le quattro forme delle risposte, nell'ordine in cui compaiono su TV e telefoni. */

const svg = dentro => `<svg class="forma" viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor">${dentro}</g></svg>`;

export const FORME = [
  { nome: "Triangolo", svg: svg('<path d="M12 2.5 22.5 21h-21z"/>') },
  { nome: "Rombo", svg: svg('<path d="M12 1.2 22.8 12 12 22.8 1.2 12z"/>') },
  { nome: "Cerchio", svg: svg('<circle cx="12" cy="12" r="10"/>') },
  { nome: "Quadrato", svg: svg('<path d="M2.8 2.8h18.4v18.4H2.8z"/>') },
];
