import { mkdirSync, readFileSync, writeFileSync } from "fs"
import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import type { Plugin } from "vite"
import { PAGES, SITE } from "./src/lib/seo"

type Page = (typeof PAGES)["/"]
const fill = (html: string, page: Page) =>
  html
    .replaceAll("%TITLE%", page.title)
    .replaceAll("%DESCRIPTION%", page.description)
    .replaceAll("%URL%", SITE + page.path)
    .replaceAll("%SHARE_TITLE%", page.share.title)
    .replaceAll("%SHARE_TEXT%", page.share.text)
    .replaceAll("%SHARE_IMAGE%", SITE + page.share.image)
    .replaceAll("%SHARE_ALT%", page.share.alt)

const pages = (): Plugin => {
  let out = "dist"
  return {
    name: "pages",
    configResolved: (c) => void (out = c.build.outDir),
    transformIndexHtml: { order: "pre", handler: (html, ctx) => (ctx.server ? fill(html, PAGES["/"]) : html) },
    closeBundle() {
      const html = readFileSync(path.join(out, "index.html"), "utf8")
      for (const page of Object.values(PAGES)) {
        mkdirSync(path.join(out, page.path), { recursive: true })
        writeFileSync(path.join(out, page.path, "index.html"), fill(html, page))
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), pages()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})