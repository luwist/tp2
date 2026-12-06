const ink = '#17171F';
const cream = '#FFFDF7';
const yellow = '#FFC531';
const yellowSoft = '#FFE88A';
const yellowHover = '#FFF3C4';

const selectColors = {
  root: {
    background: cream,
    disabledBackground: '#F1EBD9',
    filledBackground: cream,
    filledHoverBackground: cream,
    filledFocusBackground: cream,
    borderColor: ink,
    hoverBorderColor: ink,
    focusBorderColor: ink,
    invalidBorderColor: '#D6293E',
    color: ink,
    disabledColor: '#8A8A94',
    placeholderColor: '#9A9AA5',
    invalidPlaceholderColor: '#D6293E',
  },
  dropdown: {
    color: ink,
  },
  overlay: {
    background: cream,
    borderColor: ink,
    color: ink,
  },
  option: {
    color: ink,
    focusBackground: yellowHover,
    focusColor: ink,
    selectedBackground: yellowSoft,
    selectedColor: ink,
    selectedFocusBackground: yellowSoft,
    selectedFocusColor: ink,
  },
};

export const SelectPreset = {
  root: {
    borderRadius: '12px',
    paddingX: '16px',
    paddingY: '0', // el alto se define en css
    shadow: 'none',
    focusRing: {
      width: '0',
      style: 'none',
      color: 'transparent',
      offset: '0',
      shadow: '3px 3px 0 #FFC531',
    },
  },
  overlay: {
    borderRadius: '12px',
    shadow: `4px 4px 0 ${ink}`,
  },
  list: {
    padding: '6px',
    gap: '4px',
  },
  option: {
    padding: '10px 12px',
    borderRadius: '8px',
  },
  // La app tiene un solo tema: mismos colores en light y dark
  colorScheme: {
    light: selectColors,
    dark: selectColors,
  },
  css: () => `
    .p-select {
      height: 44px;
      align-items: center;
      border-width: 2px;
      font-family: "Bricolage Grotesque", sans-serif;
      transition: box-shadow 0.15s ease;
    }

    .p-select-label {
      font-size: 14px;
      font-weight: 600;
    }

    .p-select:not(.p-disabled).p-focus,
    .p-select:not(.p-disabled).p-select-open {
      outline: 0;
      box-shadow: 3px 3px 0 ${yellow};
    }

    .p-select-overlay {
      margin-top: 4px;
      border-width: 2px;
      font-family: "Bricolage Grotesque", sans-serif;
    }

    .p-select-option {
      font-size: 14px;
      font-weight: 500;
    }

    .p-select-option.p-select-option-selected {
      font-weight: 700;
    }
  `,
};