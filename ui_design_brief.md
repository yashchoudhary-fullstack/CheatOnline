# UI Design Brief: Image-Based Document Viewer

## Project Overview
This project is a web-based document viewer that simulates a traditional PDF viewer but operates entirely on **sequential images**. 

Instead of rendering complex PDF files directly in the browser, a Python script pre-extracts the PDF pages into high-resolution images. These images are then seamlessly displayed in this custom viewer, creating a fast and native-feeling reading experience.

---

## 🛠️ Current Technology Stack
* **Frontend**: HTML5, Vanilla CSS (`style.css`), JavaScript (`main.js`).
* **Build Tool**: Vite (used for bundling and dynamic image imports).
* **Image Processing**: Python script (`extract.py`) using `PyMuPDF` (`fitz`) to slice PDFs into images.
* **Hosting / Deployment**: Firebase Hosting (deployed via a custom `deploy.ps1` script).

---

## ✨ Core Features & Functionality

### 1. Document Selection
Users can switch between different pre-loaded documents (e.g., "Adobe Scan", "Phone Scan") using a dropdown selector in the top toolbar.

### 2. Sequential Page Rendering
Images are dynamically loaded from specific local directories (e.g., `images/adobe/`, `images/phone/`). The JavaScript automatically sorts them numerically (1.jpg, 2.jpg, etc.) and stacks them vertically to mimic a multi-page PDF document.

### 3. Smart Scrolling (Scroll Spy)
As the user scrolls through the document, the application calculates which page is currently centered in the viewport and automatically updates the page counter in the toolbar.

### 4. Page Navigation
Users can see their current page out of the total pages (e.g., `1 / 10`). They can also type a specific page number into the input field and hit `Enter` to jump directly to that page.

### 5. Zoom Functionality
* **Buttons**: Zoom In / Zoom Out buttons in the toolbar scale the document from 50% to 300%.
* **Mouse Wheel**: `Ctrl + Mouse Scroll` allows for smooth zooming, exactly like native PDF viewers.

### 6. Additional Controls (Placeholders)
The UI currently has buttons for "Fit to Width", "Fit to Page", "Download", "Print", and "More Actions" which will need to be styled.

---

## 📐 Current Layout Structure

The layout is currently split into two main structural sections:

1. **Top Toolbar (`<header class="toolbar">`)**: 
   Fixed at the top. It is divided into three sections:
   * **Left**: Sidebar toggle menu, Document Selector.
   * **Center**: Page input/counter, Zoom controls, View controls.
   * **Right**: Download, Print, More options.
   
2. **Main Viewer (`<main class="viewer-container">`)**: 
   A scrollable area with a dark background. The document pages (`<div class="page">`) are vertically stacked inside this container. Pages have a white background and a subtle drop shadow to resemble physical paper.

---

## 🎨 Information & Goals for the UI Designer

**Your goal is to take this functional prototype and give it a premium, modern, and highly intuitive user interface.** 

Here are the key areas to focus on:

### 1. Aesthetic Direction
* We want a highly polished, professional look. You can choose to stick with a "Dark Mode" theme (which we currently have as a basic placeholder) or design a clean "Light Mode".
* Consider modern design trends like glassmorphism (translucent toolbars), subtle gradients, or refined typography.

### 2. Toolbar Optimization
* The toolbar needs to accommodate multiple control groups cleanly without feeling cluttered. 
* Group related actions logically and ensure active states (like inputs) look distinct.

### 3. Iconography
* We are currently using **Google Material Symbols** (`menu`, `remove`, `add`, `width_full`, `fit_screen`, `download`, `print`, `more_vert`).
* You can incorporate these, or propose a completely new, cohesive icon set that fits your design theme.

### 4. Empty & Loading States
* When no document is selected or images haven't loaded, there is a placeholder loading state. This needs a polished UI treatment (e.g., skeleton loaders, nice illustrations, or clean typography).

### 5. The "Paper" Experience
* Pages are currently styled to an A4 ratio width with a shadow. 
* Design how the pages look against the background. How should the spacing look? How do the shadows react?

### 6. Responsive Behavior
* Consider how the toolbar and the viewer behave on smaller screens (tablets/mobile). Some toolbar elements might need to collapse into a hamburger menu on smaller screens.

### 7. Technical Constraints
* We are using **Vanilla CSS and JavaScript** (No React/Vue). It would be ideal if the new design could be achieved primarily through CSS enhancements and minor HTML structure updates, rather than requiring a massive frontend framework rewrite.
