# Portfolio Website with CMS

Interactive portfolio website with built-in content management system and SEO optimization.

## Features
- Interactive portfolio with hero, about, skills, projects, testimonials, contact sections
- Resume page with timeline layout
- Dark/Light theme toggle
- Built-in CMS admin panel
- Responsive design
- Smooth scroll animations
- SEO optimized (meta tags, Open Graph, JSON-LD, sitemap, robots.txt)

## Quick Start

Open `index.html` in a browser to view the portfolio.

## CMS Admin

Access the admin panel at `/admin/login.html`
- **Username:** `admin`
- **Password:** `admin123`

The CMS stores data in localStorage (browser). For production, replace with a real backend.

## Hosting

Works with any static host (Netlify, Vercel, GitHub Pages):
1. Push folder contents to a repository
2. Connect host to repository
3. Deploy

Includes `netlify.toml` for Netlify and `.htaccess` for Apache servers.

## Customization

Edit `assets/data/portfolio.json` and `assets/data/resume.json` to change default content. Or use the CMS admin panel.
