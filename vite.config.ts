import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {
  getComponentChunkLinks as getReactComponentChunkLinks,
  getFontLinks as getReactFontLinks,
  getIconLinks as getReactIconLinks,
  getMetaTagsAndIconLinks as getReactMetaTagsAndIconLinks,
} from '@porsche-design-system/components-react/partials';
import {
  getComponentChunkLinks as getJsComponentChunkLinks,
  getFontLinks as getJsFontLinks,
  getIconLinks as getJsIconLinks,
  getLoaderScript,
  getMetaTagsAndIconLinks as getJsMetaTagsAndIconLinks,
} from '@porsche-design-system/components-js/partials';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const rootDir = dirname(fileURLToPath(import.meta.url));
const excludedDirectories = new Set(['.git', '.wrangler', 'coverage', 'dist', 'node_modules']);

function discoverHtmlEntries(directory = rootDir, entries: string[] = []) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!excludedDirectories.has(entry.name) && !entry.name.startsWith('.')) {
        discoverHtmlEntries(resolve(directory, entry.name), entries);
      }
      continue;
    }

    if (entry.isFile() && entry.name === 'index.html') {
      entries.push(resolve(directory, entry.name));
    }
  }

  return entries;
}

function htmlEntryPoints() {
  return Object.fromEntries(
    discoverHtmlEntries().map((file) => {
      const path = relative(rootDir, file).split(sep).join('/');
      return [path === 'index.html' ? 'main' : path.replace(/\.html$/, ''), file];
    }),
  );
}

function reactHeadPartials() {
  return {
    name: 'pds-react-head-partials',
    transformIndexHtml(html: string) {
      if (!html.includes('id="root"')) return html;
      const partials = [
        getReactFontLinks(),
        getReactIconLinks(),
        getReactComponentChunkLinks(),
        getReactMetaTagsAndIconLinks({ appTitle: 'ouranos' }),
      ].join('');
      return html.replace('</head>', `${partials}</head>`);
    },
  };
}

function sharedLayoutPartials() {
  return {
    name: 'ouranos-shared-layout-partials',
    transformIndexHtml(html: string, context: { filename: string }) {
      const isAdmin = context.filename.includes(`${sep}admin-panel${sep}`);
      if (isAdmin || html.includes('<!-- OURANOS:NO-SHARED-HEADER -->')) return html;

      // Every public OURANOS page uses the exact Home overlay header.
      // The admin-panel directory is a standalone PDS administration template,
      // not part of the public brand website.
      const readPartial = (name: string) =>
        readFileSync(resolve(rootDir, 'src/components/layout', name), 'utf8');
      const sidebar = readPartial('sidebar.html');
      const pattern = readPartial('header-overlay.html').replace(
        '<!-- OURANOS:SIDEBAR -->',
        sidebar,
      );
      const header = readPartial('header.html').replace('<!-- OURANOS:TOPBAR -->', pattern);
      // The shared header is transparent. A single Home video is mounted in
      // each page's actual banner so it fills the complete hero, not the 80px header.
      let headerMarkup = header;
      const headerVideoStart = headerMarkup.indexOf('<video class="ouranos-header__video"');
      if (headerVideoStart >= 0) {
        const headerVideoEnd = headerMarkup.indexOf('</video>', headerVideoStart);
        if (headerVideoEnd >= 0) {
          headerMarkup =
            headerMarkup.slice(0, headerVideoStart) +
            headerMarkup.slice(headerVideoEnd + '</video>'.length);
        }
      }

      const bannerClasses = [
        'home-hero',
        'about-hero',
        'wheels-hero',
        'contact-hero',
        'customizer-hero',
        'fitment-hero',
        'forged-collection-hero',
        'discover-hero',
        'configure-heading',
        'experience-page-hero',
        'experience-hero',
        'legal-hero',
        'garage-hero',
        'account-shell',
        'wheel-trends-hero',
      ];
      const bannerMarkup =
        '<video class="ouranos-banner-video" autoplay muted loop playsinline preload="metadata" aria-hidden="true" tabindex="-1" poster="https://cdn.sanity.io/images/c8ihu5xk/production/590d943606b38e22443193de2bfc803dced2ff64-7008x4672.jpg"><source src="/videos/mood-porsche-gts.mp4" type="video/mp4"></video>' +
        '<div class="ouranos-banner-shade" aria-hidden="true"></div>';

      let transformed = html;
      for (const match of [...transformed.matchAll(/<video[^>]*>/gi)].reverse()) {
        const openingTag = match[0];
        const classStart = openingTag.indexOf('class="');
        if (classStart < 0) continue;
        const valueStart = classStart + 'class="'.length;
        const valueEnd = openingTag.indexOf('"', valueStart);
        if (valueEnd < 0) continue;
        const classNames = openingTag.slice(valueStart, valueEnd).replace(/\s+/g, ' ').split(' ');
        if (
          !['home-hero__video', 'forged-collection-hero__video'].some((name) =>
            classNames.includes(name),
          )
        ) {
          continue;
        }
        const videoStart = match.index ?? -1;
        const videoEnd = transformed.indexOf('</video>', videoStart);
        if (videoStart >= 0 && videoEnd >= 0) {
          transformed =
            transformed.slice(0, videoStart) + transformed.slice(videoEnd + '</video>'.length);
        }
      }
      const homeShade =
        '<div class="home-hero__shade col-span-full row-span-full" aria-hidden="true"></div>';
      transformed = transformed.replace(homeShade, '');

      let bannerTagIndex = -1;
      let bannerOpeningTag = '';
      for (const match of transformed.matchAll(/<[a-z][^>]*>/gi)) {
        const openingTag = match[0];
        const classStart = openingTag.indexOf('class="');
        if (classStart < 0) continue;
        const valueStart = classStart + 'class="'.length;
        const valueEnd = openingTag.indexOf('"', valueStart);
        if (valueEnd < 0) continue;
        const classNames = openingTag.slice(valueStart, valueEnd).replace(/\s+/g, ' ').split(' ');
        if (bannerClasses.some((className) => classNames.includes(className))) {
          bannerTagIndex = match.index ?? -1;
          bannerOpeningTag = openingTag;
          break;
        }
      }
      if (bannerTagIndex >= 0) {
        const markedOpeningTag = bannerOpeningTag.slice(0, -1) + ' data-ouranos-banner="true">';
        transformed =
          transformed.slice(0, bannerTagIndex) +
          markedOpeningTag +
          bannerMarkup +
          transformed.slice(bannerTagIndex + bannerOpeningTag.length);
      }
      const isHome = context.filename === resolve(rootDir, 'index.html');
      const isReactShell = !isAdmin;
      if (isReactShell) {
        // Shared React shell rollout: public pages use Fluent UI Header/Drawer/Footer.
        // Keep the existing AI assistant panel and its DOM controller contract.
        const headerStart = headerMarkup.indexOf('<header');
        const headerEnd = headerMarkup.indexOf('</header>', headerStart);
        const aiPanelStart = headerMarkup.indexOf('<aside id="ouranos-ai-panel"');
        if (headerStart >= 0 && headerEnd >= 0) {
          headerMarkup =
            '<div id="ouranos-react-header-root"></div>' +
            (aiPanelStart >= 0 ? headerMarkup.slice(aiPanelStart) : '');
        }
      }

      if (transformed.includes('<!-- OURANOS:HEADER -->')) {
        transformed = transformed.replace('<!-- OURANOS:HEADER -->', headerMarkup);
      } else if (!transformed.includes('class="ouranos-header"')) {
        transformed = transformed.replace(
          /<body\b[^>]*>/i,
          (openingTag) => `${openingTag}\\n${headerMarkup}`,
        );
      }

      if (transformed.includes('<!-- OURANOS:FOOTER -->')) {
        transformed = transformed.replace(
          '<!-- OURANOS:FOOTER -->',
          isReactShell ? '<div id="ouranos-react-footer-root"></div>' : readPartial('footer.html'),
        );
      }

      // Fail-safe shared shell mounting: legacy pages are inconsistent about
      // retaining the marker comments. Every public page must still receive
      // exactly one React header root and one React footer root.
      if (isReactShell) {
        if (!transformed.includes('id="ouranos-react-header-root"')) {
          transformed = transformed.replace(
            /<body\b[^>]*>/i,
            (openingTag) => `${openingTag}\n<div id="ouranos-react-header-root"></div>`,
          );
        }
        if (!transformed.includes('id="ouranos-react-footer-root"')) {
          transformed = transformed.replace(
            /<\/body>/i,
            '<div id="ouranos-react-footer-root"></div>\n</body>',
          );
        }
      }

      if (context.filename.includes(`${sep}terms-of-use${sep}`) || context.filename.includes(`${sep}cookie-policy${sep}`) || context.filename.includes(`${sep}privacy-policy${sep}`) || context.filename.includes(`${sep}privacy-request${sep}`) || context.filename.includes(`${sep}news-updates${sep}`) || context.filename.includes(`${sep}contact${sep}`) || context.filename.includes(`${sep}about-us${sep}`) || context.filename.includes(`${sep}engineering-tools${sep}`) || context.filename.includes(`${sep}vehicle-fitment-finder${sep}`)) {
        const pageStart = transformed.indexOf(context.filename.includes(`${sep}news-updates${sep}`) ? '<main class="news-shell">' : context.filename.includes(`${sep}contact${sep}`) ? '<main class="contact-shell">' : context.filename.includes(`${sep}about-us${sep}`) ? '<main class="about-shell">' : context.filename.includes(`${sep}engineering-tools${sep}`) ? '<main class="engineering-shell">' : context.filename.includes(`${sep}vehicle-fitment-finder${sep}`) ? '<main class="vf-shell">' : '<main class="legal-shell">');
        const pageEnd = transformed.indexOf('</main>', pageStart);
        if (pageStart >= 0 && pageEnd >= 0) {
          transformed =
            transformed.slice(0, pageStart) +
            '<div id="ouranos-react-page-root"></div>' +
            transformed.slice(pageEnd + '</main>'.length);
        }
      }

      if (isReactShell && !transformed.includes('/src/components/layout/mount.tsx')) {
        transformed = transformed.replace(
          '</body>',
          '<script type="module" src="/src/components/layout/mount.tsx"></script>\n</body>',
        );
      }

      // The Worker asset dev server does not reliably resolve a module script
      // injected late by an HTML transform. Inline the small shared controller
      // after stripping its CSS import, and add the stylesheet as a normal link.
      if (!transformed.includes('ouranos-header-styles')) {
        const headerStyles = readPartial('header.css');
        transformed = transformed.replace(
          '</head>',
          `<style id="ouranos-header-styles">\n${headerStyles}\n</style>\n</head>`,
        );
      }
      if (!isReactShell && !transformed.includes('ouranos-header-controller-inline')) {
        const controller = readPartial('header.js').replace(
          /^import ['"]\.\/header\.css['"];?\s*/m,
          '',
        );
        transformed = transformed.replace(
          '</body>',
          `<script id="ouranos-header-controller-inline">\n${controller}\n</script>\n</body>`,
        );
      }
      // Inline the AI controller after the shared markup is present. The Worker
      // asset smoke-test server can serve injected module scripts before their
      // dependencies are ready; a synchronous inline controller avoids that race.
      const aiController = readFileSync(
        resolve(rootDir, 'src/components/ai-assistant.js'),
        'utf8',
      ).replace(/^import ['"]\.\/ai-assistant\.css['"];?\s*/m, '');
      transformed = transformed.replace(/<script[^>]+ai-assistant\.js[^>]*><\/script>/g, '');
      if (!transformed.includes('ouranos-ai-controller-inline')) {
        const aiStyles = readFileSync(resolve(rootDir, 'src/components/ai-assistant.css'), 'utf8');
        transformed = transformed.replace(
          '</head>',
          `<style id="ouranos-ai-styles">\n${aiStyles}\n</style>\n</head>`,
        );
        transformed = transformed.replace(
          '</body>',
          `<script id="ouranos-ai-controller-inline">\n${aiController}\n</script>\n</body>`,
        );
      }
      return transformed;
    },
  };
}

function templatePartials() {
  return {
    name: 'pds-template-partials',
    transformIndexHtml(html: string, context: { filename: string }) {
      const isLegalReactPage = context.filename.includes(`${sep}terms-of-use${sep}`) || context.filename.includes(`${sep}cookie-policy${sep}`) || context.filename.includes(`${sep}privacy-policy${sep}`) || context.filename.includes(`${sep}privacy-request${sep}`) || context.filename.includes(`${sep}news-updates${sep}`) || context.filename.includes(`${sep}contact${sep}`) || context.filename.includes(`${sep}about-us${sep}`) || context.filename.includes(`${sep}engineering-tools${sep}`) || context.filename.includes(`${sep}vehicle-fitment-finder${sep}`);
      if (isLegalReactPage) return html;
      const isHome = context.filename === resolve(rootDir, 'index.html');
      const isAdmin = context.filename.includes('/admin-panel/');
      const isCustomizer = context.filename.includes('/customize/');
      const isDiscover = context.filename.includes('/discover/');
      const isCastWheelCollection = context.filename.includes('/cast-wheel-collection/');
      const isForgedWheels = context.filename.includes('/forged-wheels/');
      const isContact = context.filename.includes('/contact/');
      const isAboutUs = context.filename.includes('/about-us/');
      const validChunks = new Set([
        'accordion',
        'ai-tag',
        'banner',
        'button-pure',
        'button-tile',
        'button',
        'canvas',
        'carousel',
        'checkbox',
        'crest',
        'display',
        'divider',
        'drilldown',
        'fieldset',
        'flag',
        'flyout',
        'heading',
        'icon',
        'inline-notification',
        'input-date',
        'input-email',
        'input-month',
        'input-number',
        'input-password',
        'input-search',
        'input-tel',
        'input-text',
        'input-time',
        'input-url',
        'input-week',
        'link-pure',
        'link-tile-product',
        'link-tile',
        'link',
        'modal',
        'model-signature',
        'multi-select',
        'optgroup',
        'pagination',
        'pin-code',
        'popover',
        'radio-group',
        'scroller',
        'segmented-control',
        'select',
        'sheet',
        'spinner',
        'stepper-horizontal',
        'switch',
        'table',
        'tabs-bar',
        'tabs',
        'tag-dismissible',
        'tag',
        'text-list',
        'text',
        'textarea',
        'toast',
        'wordmark',
      ]);
      const components = [
        ...new Set(
          [...html.matchAll(/<p-([a-z0-9-]+)/g)]
            .map((match) => {
              const name = match[1];
              if (name.startsWith('table-')) return 'table';
              if (name === 'select-option') return 'select';
              if (name.startsWith('drilldown-')) return 'drilldown';
              return name;
            })
            .filter((name) => validChunks.has(name)),
        ),
      ];
      const appTitle = isHome
        ? 'Ouranos | Home'
        : isCustomizer
          ? 'Ouranos | Wheel Atelier'
          : isDiscover
            ? 'Ouranos | Discover Wheels'
            : isForgedWheels
              ? 'OURANOS | Forged Wheels'
              : isCastWheelCollection
                ? 'OURANOS | Cast wheel Collection'
                : isContact
                  ? 'Ouranos | Contact Us'
                  : isAboutUs
                    ? 'OURANOS | About Us — Beyond the Wheel'
                    : isAdmin
                      ? 'Ouranos Admin Panel'
                      : 'Ouranos';
      const partials = [
        getJsComponentChunkLinks({ components: components as never[] }),
        getJsFontLinks(),
        getJsIconLinks(),
        getJsMetaTagsAndIconLinks({ appTitle }),
      ].join('');
      return html
        .replace('</head>', `${partials}</head>`)
        .replace('</body>', `${getLoaderScript()}</body>`);
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    sharedLayoutPartials(),
    reactHeadPartials(),
    templatePartials(),
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: htmlEntryPoints(),
    },
  },
});
