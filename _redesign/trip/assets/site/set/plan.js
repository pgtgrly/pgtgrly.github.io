// Where things stand.

/* Where things stand. A narrow screen gets a narrower room full of the same things. */
export const PLAN = (tall) =>
  tall
    ? {
        shelf: 0.7,
        sx: [-0.98, 0.98],
        rows: [
          ['PRANAV', -1.03, 2.74, 0.338, 0.86, 0.006],
          ['GARG', -1.03, 1.86, 0.512, 0.86, 0.004],
        ],
        table: [-0.3, -0.62],
        chair: [0.8, -1.02, -0.62],
        pot: [1.32, -2.02],
        rug: [0.12, -0.55, 1.12, 0.84],
        block: -0.44,
        pitch: 0.165,
        lamp: 0.46,
        radio: -0.8,
        books: 5,
      }
    : {
        shelf: 0.92,
        sx: [-1.12, 1.22],
        rows: [
          ['PRANAV', -2.05, 2.72, 0.668, 0.68, 0.018],
          ['GARG', -2.05, 2.02, 1.012, 0.68, 0.018],
        ],
        table: [-0.42, -0.72],
        chair: [1.02, -1.0, -0.62],
        pot: [1.86, -1.98],
        rug: [0.24, -0.74, 1.2, 0.8],
        block: -0.34,
        pitch: 0.172,
        lamp: 0.74,
        radio: -0.8,
        books: 1.08,
      };
