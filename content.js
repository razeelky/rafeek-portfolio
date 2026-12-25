/*
  ============================================================
  EDIT THIS FILE TO ADD / CHANGE WORK  (no other code changes needed)
  ============================================================
  Each item appears on the page as a playable video, in this order.

    title     – name shown under the video
    meta      – small line, e.g. "Instagram Reel"
    instagram – a public Instagram reel/post link, e.g. "https://www.instagram.com/reel/XXXX/"
                (plays right on the page; the account must be public)
    src       – OR a video file in /media, e.g. "media/promo.mp4" (autoplays muted while on screen)
    embed     – OR a YouTube/Vimeo embed URL, e.g. "https://www.youtube.com/embed/XXXX" (shown wide, 16:9)
    portrait  – true for a vertical (9:16) video: gives it a tall frame that it fills
    landscape – true for an Instagram reel/post that is a real widescreen (16:9) video: trims Instagram's
                bottom bar and centres the video in the frame (use if you see likes/comments under a video)
*/
// Where the "See more on Instagram" button goes (the account the reels are posted from)
window.INSTAGRAM_PROFILE = "https://www.instagram.com/jstcreat/";

window.WORK = [
  { title: "Reel 01", meta: "Instagram Reel", instagram: "https://www.instagram.com/reel/DhXSckdOgZp/" },
  { title: "Reel 02", meta: "Instagram Reel", instagram: "https://www.instagram.com/reel/C_ajGIsSRDZ/" },
  { title: "Reel 03", meta: "Instagram Reel", instagram: "https://www.instagram.com/reel/DVYlUzgkmyN/", landscape: true },
  { title: "Reel 04", meta: "Instagram Reel", instagram: "https://www.instagram.com/reel/DhVBQPvuAIB/" },
  { title: "Reel 05", meta: "Instagram Reel", instagram: "https://www.instagram.com/reel/DhXREn0uQnw/" }
];
