import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1f2933",
        paper: "#faf8f5",
        accent: "#8c5a3c",
        line: "#e7e2da",
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', '"Songti SC"', "Georgia", "serif"],
        sans: ['-apple-system', '"PingFang SC"', '"Microsoft YaHei"', "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
