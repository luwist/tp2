const ink = '#17171F';
const cream = '#FFFDF7';
const accent = '#FFC531';
const accentSoft = '#FFE98A';

const galleriaColors = {
  root: {
    borderColor: ink,
  },
  navButton: {
    background: cream,
    hoverBackground: accentSoft,
    color: ink,
    hoverColor: ink,
    focusRing: { color: ink, shadow: 'none' },
  },
  thumbnailNavButton: {
    background: cream,
    hoverBackground: accentSoft,
    color: ink,
    hoverColor: ink,
    focusRing: { color: ink, shadow: 'none' },
  },
  caption: {
    background: ink,
    color: cream,
  },
  indicatorButton: {
    background: cream,
    hoverBackground: accentSoft,
    activeBackground: accent,
    focusRing: { color: cream, shadow: 'none' },
  },
  insetIndicatorList: {
    background: 'rgb(23 23 31 / 75%)',
  },
  insetIndicatorButton: {
    background: 'rgb(255 253 247 / 45%)',
    hoverBackground: 'rgb(255 253 247 / 70%)',
    activeBackground: cream,
  },
  closeButton: {
    background: cream,
    hoverBackground: accentSoft,
    color: ink,
    hoverColor: ink,
    focusRing: { color: cream, shadow: 'none' },
  },
};

export const GalleriaPreset = {
  root: {
    borderWidth: '0',
    borderRadius: '0',
    transitionDuration: '0.15s',
  },
  navButton: {
    size: '3rem',
    gutter: '1rem',
    prev: { borderRadius: '14px' },
    next: { borderRadius: '14px' },
    focusRing: { width: '2px', style: 'solid', offset: '3px' },
  },
  navIcon: {
    size: '1.5rem',
  },
  thumbnailNavButton: {
    size: '2rem',
    borderRadius: '10px',
    gutter: '0.5rem',
    focusRing: { width: '2px', style: 'solid', offset: '3px' },
  },
  thumbnailNavButtonIcon: {
    size: '1rem',
  },
  caption: {
    padding: '1rem',
  },
  indicatorList: {
    gap: '0.5rem',
    padding: '1rem',
  },
  indicatorButton: {
    width: '14px',
    height: '14px',
    borderRadius: '4px',
    focusRing: { width: '2px', style: 'solid', offset: '3px' },
  },
  closeButton: {
    size: '3rem',
    gutter: '1rem',
    borderRadius: '14px',
    focusRing: { width: '2px', style: 'solid', offset: '3px' },
  },
  closeButtonIcon: {
    size: '1.5rem',
  },
  // La app tiene un solo tema: mismos colores en light y dark
  colorScheme: {
    light: galleriaColors,
    dark: galleriaColors,
  },
  css: () => `
    .p-galleria-mask.p-overlay-mask {
      background: rgb(23 23 31 / 85%);
      backdrop-filter: blur(6px);
    }

    .p-galleria.p-galleria-fullscreen {
      font-family: "Bricolage Grotesque", sans-serif;
    }

    .p-galleria-close-button,
    .p-galleria-nav-button,
    .p-galleria-thumbnail-nav-button {
      border: 2px solid ${ink};
      box-shadow: 3px 3px 0 ${ink};
      transition: transform 0.1s ease, box-shadow 0.1s ease, background 0.15s ease;
    }

    .p-galleria-close-button:hover,
    .p-galleria-nav-button:not(.p-disabled):hover,
    .p-galleria-thumbnail-nav-button:not(.p-disabled):hover {
      transform: translate(1px, 1px);
      box-shadow: 2px 2px 0 ${ink};
    }

    .p-galleria-close-button:active,
    .p-galleria-nav-button:not(.p-disabled):active,
    .p-galleria-thumbnail-nav-button:not(.p-disabled):active {
      transform: translate(3px, 3px);
      box-shadow: 0 0 0 ${ink};
    }

    .p-galleria-nav-button.p-disabled,
    .p-galleria-thumbnail-nav-button.p-disabled {
      box-shadow: none;
      opacity: 0.4;
    }

    .p-galleria-close-button:focus-visible,
    .p-galleria-nav-button:not(.p-disabled):focus-visible,
    .p-galleria-thumbnail-nav-button:not(.p-disabled):focus-visible {
      outline: 2px solid ${cream};
      outline-offset: 3px;
      box-shadow: 3px 3px 0 ${ink};
    }

    .p-galleria-indicator-button {
      border: 2px solid ${ink};
      transition: transform 0.1s ease, background 0.15s ease, box-shadow 0.15s ease;
    }

    .p-galleria-indicator-button:hover {
      transform: translateY(-1px);
    }

    .p-galleria-indicator-active .p-galleria-indicator-button {
      box-shadow: 2px 2px 0 ${ink};
    }

    .p-galleria-indicator:focus-visible {
      outline: none;
    }

    .p-galleria-indicator:focus-visible .p-galleria-indicator-button {
      outline: 2px solid ${cream};
      outline-offset: 3px;
      box-shadow: none;
    }
  `,
};
