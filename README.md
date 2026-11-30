# CheatOnline - Document & Cheat Sheet Viewer

A fast, interactive, and responsive online document viewer for cheat sheets and study notes (featuring AI & PHP guides).

## 🌐 Live Website

- **GitHub Pages:** [https://yashchoudhary-fullstack.github.io/CheatOnline/](https://yashchoudhary-fullstack.github.io/CheatOnline/)

---

## ✨ Features

- **Document Switcher:** Seamlessly switch between documents (e.g., AI and PHP).
- **Smooth Page Navigation:** Jump to any page with direct input or scroll with auto-sync scrollspy.
- **Dynamic Zoom & View Modes:**
  - Fit to Width (ideal for mobile / reading text)
  - Fit to Page (ideal for desktop / viewing full document)
  - Zoom in & Zoom out controls (`Ctrl + Mouse Wheel` supported)
- **High Performance:** Dynamic asset loading via Vite for ultra-fast rendering.
- **Automated CI/CD:** Any change pushed to GitHub automatically builds and updates the live website within seconds.

---

## 🚀 How Updates Work (Even if Local Folder is Deleted)

Because this repository is fully configured with GitHub Actions CI/CD:

1. **Directly on GitHub (No Local Files Needed):**
   - Open this repo in your browser.
   - Press `.` (dot) on your keyboard to open the GitHub Web Editor (VS Code in browser).
   - Edit, add, or replace any files in `images/`, `style.css`, etc.
   - Commit changes -> The website automatically rebuilds and deploys!

2. **From Any Computer:**
   ```bash
   git clone https://github.com/yashchoudhary-fullstack/CheatOnline.git
   cd CheatOnline
   npm install
   npm run dev    # To test locally
   git push       # Automatically updates the live website
   ```

---

## 🛠️ Local Development

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Build for production
npm run build
```
