module.exports = {
<<<<<<< HEAD
  '**/*.{js,jsx,ts,tsx}': (filenames) => [
    `npx eslint --fix ${filenames
      .map((filename) => `"${filename}"`)
      .join(' ')}`,
  ],
  'src/translations/*.(json)': (filenames) => [
    `npx eslint --fix ${filenames
      .map((filename) => `"${filename}"`)
=======
  '**/*.{js,jsx,ts,tsx}': filenames => [
    `eslint --fix ${filenames
      .map(filename => `"${filename}"`)
      .join(' ')}`,
  ],
  '**/*.json': filenames => [
    `eslint --fix ${filenames
      .map(filename => `"${filename}"`)
>>>>>>> 004452d
      .join(' ')}`,
  ],
};
