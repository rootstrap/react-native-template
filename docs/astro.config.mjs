import { defineConfig, passthroughImageService } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightLlmsTxt from 'starlight-llms-txt';

const site = 'https://rootstrap.github.io';
const base = 'react-native-template';

// https://astro.build/config
export default defineConfig({
  site,
  base,
  integrations: [
    starlight({
      title: 'Rootstrap React Native Template',
      plugins: [starlightLlmsTxt()],
      description: `Your All-in-One Solution for Building Outstanding React Native/Expo Apps. From editor setup to store submission, we've got you covered!`,
      expressiveCode: {
        themes: ['dracula', 'solarized-light'],
      },
      logo: {
        light: '/src/assets/rootstrap-black.svg',
        dark: '/src/assets/rootstrap-white.svg',
        replacesTitle: true,
      },
      components: {
        LastUpdated: './src/components/LastUpdated.astro',
      },
<<<<<<< HEAD
      social: {
        github: 'https://github.com/rootstrap/react-native-template',
      },
=======
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/obytes/react-native-template-obytes' },
      ],
>>>>>>> 004452d
      head: [
        {
          tag: 'meta',
          attrs: { property: 'og:image', content: site + 'og.jpg?v=1' },
        },
        {
          tag: 'meta',
          attrs: { property: 'twitter:image', content: site + 'og.jpg?v=1' },
        },
        {
          tag: 'link',
          attrs: { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'preconnect',
            href: 'https://fonts.gstatic.com',
            crossorigin: true,
          },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: 'https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&display=swap',
          },
        },
        {
          tag: 'script',
          attrs: {
            src: 'https://cdn.jsdelivr.net/npm/@minimal-analytics/ga4/dist/index.js',
            async: true,
          },
        },
      ],
      sidebar: [
        {
          label: 'Overview',
          link: '/overview',
        },
        {
          label: 'Changes over Obytes Starter',
          link: '/changes-over-obytes',
          badge: 'new',
        },
        {
          label: 'Start Here',
          items: [
            // Each item here is one entry in the navigation menu.
            {
              label: 'Create New App',
              link: '/getting-started/create-new-app/',
            },
            {
              label: 'Customize Your App',
              link: '/getting-started/customize-app/',
            },
            {
              label: 'Rules and Conventions',
              link: '/getting-started/rules-and-conventions/',
            },
            {
              label: 'Project Structure',
              link: '/getting-started/project-structure/',
            },
            {
              label: 'Environment Variables and Configurations',
              link: '/getting-started/environment-vars-config/',
            },
          ],
        },
        {
          label: 'UI Components & Theming',
          items: [
            // Each item here is one entry in the navigation menu.
            {
              label: 'UI & Theming',
              link: '/ui-and-theme/ui-theming/',
            },
            {
              label: 'Fonts',
              link: '/ui-and-theme/fonts/',
            },
            {
              label: 'UI Components',
              link: '/ui-and-theme/components/',
            },
            {
              label: 'iPhone Duo & Wide Screens',
              link: '/ui-and-theme/wide-screens/',
              badge: 'new',
            },
            {
              label: 'Forms',
              link: '/ui-and-theme/forms/',
            },
          ],
        },
        {
          label: 'Guides',
          items: [
            // Each item here is one entry in the navigation menu.
            {
              label: 'Navigation',
              link: '/guides/navigation/',
            },
            {
              label: 'Authentication',
              link: '/guides/authentication/',
            },
            {
              label: 'Data Fetching',
              link: '/guides/data-fetching/',
            },
            {
              label: 'Native Networking (Nitro Fetch)',
              link: '/guides/nitro-fetch/',
              badge: 'new',
            },
            {
              label: 'React Compiler',
              link: '/guides/react-compiler/',
              badge: 'new',
            },
            {
              label: 'Internationalization',
              link: '/guides/internationalization/',
            },
            {
              label: 'Storage',
              link: '/guides/storage/',
            },
            {
              label: 'Analytics',
              link: '/guides/analytics/',
              badge: 'new',
            },
            {
              label: 'Upgrade Dependencies',
              link: '/guides/upgrading-deps/',
            },
            {
              label: 'Migrating to v10',
              link: '/guides/migrating-to-v10/',
              badge: 'new',
            },
          ],
        },
        {
          label: 'Recipes',
          items: [
            // Each item here is one entry in the navigation menu.
            {
              label: 'Sentry Setup',
              link: '/recipes/sentry-setup/',
            },
            {
              label: 'AI Device Control (Argent)',
              link: '/recipes/argent-setup/',
              badge: 'new',
            },
            {
              label: 'Custom Tab Bar',
              link: '/recipes/custom-tab-bar/',
              badge: 'new',
            },
          ],
        },
        {
          label: 'Testing',
          items: [
            // Each item here is one entry in the navigation menu.
            {
              label: 'Overview',
              link: '/testing/overview/',
            },
            {
              label: 'Unit Testing',
              link: '/testing/unit-testing/',
            },
            {
              label: 'E2E Testing',
              link: '/testing/end-to-end-testing/',
            },
          ],
        },
        {
          label: 'CI/CD',
          items: [
            // Each item here is one entry in the navigation menu.
            {
              label: 'Overview',
              link: '/ci-cd/overview/',
            },
            {
              label: 'Releasing Process',
              link: '/ci-cd/app-releasing-process/',
            },
            {
              label: 'Workflows Reference',
              link: '/ci-cd/workflows-references/',
            },
          ],
        },
        {
          label: 'Libraries Recommendation',
          link: '/libraries-recommendation',
        },
        {
          label: 'FAQ',
          link: '/faq',
        },
        {
          label: 'CHANGELOG',
          link: '/changelog',
        },
        {
          label: 'How to contribute ?',
          link: '/how-to-contribute',
        },
        {
          label: 'Reviews',
          link: '/reviews',
        },
        {
          label: 'Stay Updated',
          link: '/stay-updated',
        },
      ],
      customCss: ['./src/styles/custom.css'],
      lastUpdated: true,
    }),
  ],
  image: {
    service: passthroughImageService(),
  },
  // Prevent Vite from externalizing zod, which conflicts with the root project's zod@4
  vite: {
    ssr: {
      noExternal: ['zod'],
    },
  },
});
