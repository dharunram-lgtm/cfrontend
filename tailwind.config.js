/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "../api-service/*.js"
  ],
  theme: {
    extend: {
      colors: {
        "surface-tint": "#296195",
        "on-tertiary": "#ffffff",
        "secondary-fixed": "#93f2f2",
        "primary-fixed-dim": "#9ccaff",
        "on-tertiary-fixed": "#301400",
        "error-container": "#ffdad6",
        "on-tertiary-fixed-variant": "#703800",
        "on-tertiary-container": "#f5a365",
        "on-error-container": "#93000a",
        "background": "#f9f9fe",
        "inverse-surface": "#2e3034",
        "surface-container-highest": "#e1e2e7",
        "on-secondary-fixed": "#002020",
        "primary-container": "#004a7c",
        "primary": "#003358",
        "surface-container-low": "#f3f3f8",
        "surface-container-high": "#e7e8ed",
        "on-primary-fixed": "#001d35",
        "surface-bright": "#f9f9fe",
        "on-secondary": "#ffffff",
        "on-primary-fixed-variant": "#00497b",
        "outline-variant": "#c1c7d0",
        "surface-variant": "#e1e2e7",
        "error": "#ba1a1a",
        "inverse-on-surface": "#f0f0f5",
        "secondary": "#006a6a",
        "surface": "#f9f9fe",
        "on-background": "#191c1f",
        "secondary-container": "#90efef",
        "on-secondary-container": "#006e6e",
        "secondary-fixed-dim": "#76d6d5",
        "on-error": "#ffffff",
        "tertiary-fixed": "#ffdcc5",
        "tertiary-container": "#713800",
        "inverse-primary": "#9ccaff",
        "on-surface-variant": "#42474f",
        "tertiary": "#502600",
        "tertiary-fixed-dim": "#ffb782",
        "surface-dim": "#d9dade",
        "surface-container": "#ededf2",
        "surface-container-lowest": "#ffffff",
        "outline": "#727780",
        "on-secondary-fixed-variant": "#004f4f",
        "primary-fixed": "#d0e4ff",
        "on-primary-container": "#87baf3",
        "on-primary": "#ffffff",
        "on-surface": "#191c1f",
        
        // Keep old design tokens mapped to new colors to prevent any style breaks for custom components
        darkbg: "#f9f9fe", // mapped to background
        lighttext: "#191c1f", // mapped to on-surface
        accent: "#006a6a", // mapped to secondary
      },
      borderRadius: {
        "DEFAULT": "0.25rem",
        "lg": "0.5rem",
        "xl": "0.75rem",
        "full": "9999px"
      },
      spacing: {
        "gutter": "24px",
        "stack-sm": "8px",
        "margin-mobile": "16px",
        "base": "8px",
        "container-max": "1280px",
        "stack-md": "16px",
        "margin-desktop": "48px",
        "stack-lg": "32px"
      },
      fontFamily: {
        sans: ["Public Sans", "sans-serif"],
        "label-md": ["Public Sans", "sans-serif"],
        "headline-md": ["Public Sans", "sans-serif"],
        "headline-lg": ["Public Sans", "sans-serif"],
        "body-lg": ["Public Sans", "sans-serif"],
        "headline-xl": ["Public Sans", "sans-serif"],
        "body-sm": ["Public Sans", "sans-serif"],
        "headline-lg-mobile": ["Public Sans", "sans-serif"],
        "body-md": ["Public Sans", "sans-serif"],
        "headline-sm": ["Public Sans", "sans-serif"]
      },
      fontSize: {
        "label-md": ["12px", { "lineHeight": "16px", "letterSpacing": "0.05em", "fontWeight": "600" }],
        "headline-md": ["24px", { "lineHeight": "32px", "fontWeight": "600" }],
        "headline-lg": ["32px", { "lineHeight": "40px", "letterSpacing": "-0.01em", "fontWeight": "700" }],
        "body-lg": ["18px", { "lineHeight": "28px", "fontWeight": "400" }],
        "headline-xl": ["40px", { "lineHeight": "48px", "letterSpacing": "-0.02em", "fontWeight": "700" }],
        "body-sm": ["14px", { "lineHeight": "20px", "fontWeight": "400" }],
        "headline-lg-mobile": ["28px", { "lineHeight": "36px", "fontWeight": "700" }],
        "body-md": ["16px", { "lineHeight": "24px", "fontWeight": "400" }],
        "headline-sm": ["20px", { "lineHeight": "28px", "fontWeight": "600" }]
      }
    },
  },
  plugins: [],
}
