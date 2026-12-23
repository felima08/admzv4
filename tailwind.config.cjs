module.exports = {
  content: [
    './src/**/*.{html,js,svelte,ts}',
    './node_modules/flowbite-svelte/**/*.{html,js,svelte,ts}',
  ],
  theme: {
    extend: {
        colors: {
                'dark-card': '#424242', 
            },
    },
  },
  plugins: [
    require('flowbite/plugin')
  ],
  
};