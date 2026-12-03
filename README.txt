HJ BIRTHDAY WEBSITE — MASTER PROJECT
====================================

This is the complete connected multi-page birthday website for Hitisha (HJ).

START THE WEBSITE
1. Extract the ZIP folder.
2. Open the HJ_Birthday_Master folder in VS Code.
3. Install the VS Code extension “Live Server” if you do not already have it.
4. Right-click index.html and choose “Open with Live Server”.
5. Enter the password 0912 (DDMM) to unlock the birthday adventure.

PAGES INCLUDED
- index.html       Password gate with blurred supplied birthday background, glowing keypad,
                   wrong-code shake and golden portal transition.
- welcome.html     Approved HEY HJ welcome message and JOY × CHATAK theme.
- countdown.html   Live countdown to 9 December 2026, 12:00 AM IST; cake intro,
                   restrained confetti and fireworks (repeats every 10 seconds).
- memories.html    Four scrapbook chapters and photo placeholders.
- timeline.html    Friendship timeline from November through HJ Day.
- letter.html      Dreamy Golden letter with envelope flap 3D opening, rising parchment,
                   Playfair Display / Cormorant Garamond / Dancing Script typography,
                   gold emphasis, and subtle mouse tilt.
- gallery.html     Character image gallery placeholders for your own assets.
- quiz.html        Interactive personalised friendship quiz with score.
- gift.html        Click-to-open mystery gift reveal.
- surprise.html    Final birthday message and closing page.

ADD YOUR OWN PHOTOS
- Memories: put your pictures in assets/memories/ and replace the placeholder blocks
  in memories.html with <img src="assets/memories/your-photo.jpg" alt="Memory">.
- Character gallery: put your chosen character images in assets/characters/ and replace
  the placeholder blocks in gallery.html with image tags.
- You can add captions by editing the small text below each image.

ADD BACKGROUND MUSIC
- Put your chosen audio file at assets/birthday-music.mp3.
- Use the “Play music” control in the navigation. Browsers require a user gesture before
  playing audio; the player is therefore user-controlled. The music file is not included.

CUSTOMISE
- Change the timeline, quiz questions, captions, and letter copy directly in their HTML
  files. The approved letter sign-off is “Your friend, Archit ❤️”.
- The password is 0912 in script.js. This is a fun birthday gate, not secure authentication;
  the password is visible to anyone who inspects the page source.

NOTES
- The exact supplied homepage background is included as assets/homepage-background.webp.
- Google Fonts are loaded online; the site needs an internet connection for those fonts.
- The site works as a static website; no backend or database is required.
- On mobile, the 3D letter tilt is reduced for usability. Animations respect reduced-motion
  accessibility preferences.
- The memories and character image areas remain placeholders until you add your images.

LATEST VISUAL UPDATE
- Restored the deep plum-purple background across the main website pages.
- The Secret Letter page alone uses the dreamy champagne-gold glowing background.
- Opening the envelope reveals little wings; it flies away while the parchment comes forward and types the letter. The letter page scrolls normally for the full message.


LATEST VISUAL/PERFORMANCE UPDATE
- Countdown now uses the site's plum-purple theme; golden glow remains exclusive to letter.html.
- Welcome page has a refined dimensional glass-card treatment and layered hero.
- Secret letter typewriter uses lightweight paragraph text updates instead of creating thousands of character spans.
- Letter paper text wraps within the paper width on desktop and mobile.
- Custom cursor uses fixed viewport coordinates and remains aligned while scrolling.

LATEST NAVIGATION UPDATE
- The top chapter/options navigation has been removed; the optional music control remains as a small bottom-left dock.
- The Welcome page ends with the supplied Doraemon illustration carrying a redesigned signboard: “NEXT STOP / COUNTDOWN”. Tap the character or banner to continue.
- The Countdown page ends with the same character carrying “JUST FOR YOU / SECRET LETTER”. Tap it to open the letter.
- The signboard characters float gently; hover/tap feedback and a short fade transition make navigation feel responsive. Reduced-motion preferences are respected.
- The supplied illustration is retained as the character artwork; the banner lettering is overlaid by the website so it can be styled responsively.


LATEST UPDATE: Chapter navigation now uses the supplied flying Doraemon image as a character-only click target (no banner). The welcome character opens Countdown; the countdown character opens the Secret Letter. Envelope opening, flight, and letter typing have been slowed for a calmer reveal.
