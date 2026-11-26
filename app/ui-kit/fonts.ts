import localFont from "next/font/local";

// Only the Persian face is loaded locally; Latin keeps the default sans stack.
// The variable is applied to <html> by the locale layout, so `--font-sans`
// falls back to the browser stack in English.
export const yekanBakhFaNum = localFont({
  src: [
    {
      path: "../assets/fonts/YekanBakhFaNum-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../assets/fonts/YekanBakhFaNum-SemiBold.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-yekan",
  display: "swap",
});
