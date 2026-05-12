import 'vuetify/styles';
import '@mdi/font/css/materialdesignicons.css';
import { createVuetify } from 'vuetify';

const offshoreTheme = {
  dark: true,
  colors: {
    background:  '#070b18',
    surface:     '#0e1424',
    'surface-bright': '#172036',
    'surface-variant': '#1a2540',
    'on-surface-variant': '#b6c2e0',
    primary:     '#00d4ff',
    'primary-darken-1': '#0098cc',
    secondary:   '#7c5cff',
    accent:      '#00ffa3',
    info:        '#3aa0ff',
    success:     '#00d68f',
    warning:     '#ffb648',
    error:       '#ff4e6a',
    critical:    '#ff2e63'
  },
  variables: {
    'border-color': '#1e2a47',
    'border-opacity': 0.6,
    'high-emphasis-opacity': 1,
    'medium-emphasis-opacity': 0.78
  }
};

export default createVuetify({
  theme: {
    defaultTheme: 'offshoreTheme',
    themes: { offshoreTheme }
  },
  defaults: {
    VCard: { rounded: 'lg' },
    VBtn:  { rounded: 'md' },
    VTextField: { variant: 'outlined', density: 'comfortable' }
  }
});
