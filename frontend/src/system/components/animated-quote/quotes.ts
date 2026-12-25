export interface Quote {
  text: string;
  author: string;
}

export const quotes: [Quote, ...Quote[]] = [
  {
    text: "The only bad workout is the one that didn't happen.",
    author: "Unknown",
  },
  {
    text: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    author: "Winston Churchill",
  },
  {
    text: "The difference between try and triumph is just a little umph!",
    author: "Marvin Phillips",
  },
  {
    text: "The body achieves what the mind believes.",
    author: "Napoleon Hill",
  },
  {
    text: "Don't count the days, make the days count.",
    author: "Muhammad Ali",
  },
];
