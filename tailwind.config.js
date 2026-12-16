/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx}", "./src/**/*.{js,jsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#D96B43",
        terracotta: "#D96B43",
        "terracotta-hover": "#E07148",
        "terracotta-muted": "#390C00",
        surface: "#111317",
        "surface-container": "#161B22",
        "surface-high": "#1E242E",
        outline: "#282E38",
        "outline-variant": "#343C49",
        error: "#FF5449",
        "canvas-white": "#FFFFFF",
        "ink-black": "#000000",
      },
      fontFamily: {
        "inter-regular": ["Inter_400Regular"],
        "inter-medium": ["Inter_500Medium"],
        "inter-semibold": ["Inter_600SemiBold"],
        "inter-bold": ["Inter_700Bold"],
        "mono-medium": ["JetBrainsMono_500Medium"],
      },
      fontSize: {
        "headline-lg": [
          "22px",
          { lineHeight: "28px", letterSpacing: "-0.3px" },
        ],
        "title-md": ["16px", { lineHeight: "22px", letterSpacing: "-0.1px" }],
        "body-md": ["14px", { lineHeight: "20px", letterSpacing: "0px" }],
        "body-sm": ["12px", { lineHeight: "16px", letterSpacing: "0px" }],
        "label-lg": ["14px", { lineHeight: "20px", letterSpacing: "0px" }],
        "label-sm": ["12px", { lineHeight: "16px", letterSpacing: "0.1px" }],
        "mono-sm": ["11px", { lineHeight: "16px", letterSpacing: "0px" }],
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "card-gap": "12px",
        "gutter-md": "16px",
        "page-margin": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "8px",
        md: "12px",
        lg: "16px",
        full: "9999px",
      },
    },
  },
  plugins: [],
};
