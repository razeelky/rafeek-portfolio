# Muhammed Rafeek — Portfolio

Plain HTML/CSS/JS. No build step, no framework, no backend.

## Preview
    cd rafeek-portfolio
    python3 -m http.server 5180     # then open http://localhost:5180

## Add real videos
Edit `content.js`. Put .mp4 files in `media/` and set `src: "media/yourfile.mp4"`
(or paste a YouTube/Vimeo embed URL in `embed`). Optional `poster` for a cover image.
Cards without a video show an "In the edit" badge.

## Other things to personalise
- Photo: `media/rafeek.png` (cropped from the CV — low resolution; replace with a sharper portrait).
- Contact details are in `index.html` (WhatsApp, email). The form opens the visitor's email app.

## Deploy
Drag the folder onto Netlify / Cloudflare Pages / Vercel, or push to GitHub Pages.
