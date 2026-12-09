(() => { // Immediately-invoked function: keeps all variables private so they don't clash with anything else
  const $ = (s, c = document) => c.querySelector(s); // Shortcut: find the first element matching a CSS selector
  const $$ = (s, c = document) => [...c.querySelectorAll(s)]; // Shortcut: find all matching elements as a real array
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; // True if the user's device asks for less motion

  $('#year').textContent = new Date().getFullYear(); // Write the current year into the footer copyright

  /* ===== TYPING EFFECT ===== */
  const phrases = ['CompTIA A+ candidate.', 'CEE-TECH student.', 'Documentary director.', 'Problem solver.']; // Phrases to cycle through in the hero
  const typed = $('#typed'); // The span where the typed text appears
  let p = 0, c = 0, del = false; // p = phrase index, c = character count shown, del = true while deleting
  function type() { // Runs repeatedly to type and delete one character at a time
    const word = phrases[p]; // The phrase currently being typed
    typed.textContent = word.slice(0, c); // Show only the first c characters of the phrase
    if (!del && c < word.length) { c++; setTimeout(type, 70); } // Still typing: add a letter and continue after 70ms
    else if (!del) { del = true; setTimeout(type, 1500); } // Finished typing: pause 1.5s, then start deleting
    else if (c > 0) { c--; setTimeout(type, 35); } // Deleting: remove a letter, faster than typing
    else { del = false; p = (p + 1) % phrases.length; setTimeout(type, 300); } // Fully deleted: move to next phrase (looping back to the first)
  } // End of type()
  reduce ? (typed.textContent = phrases[0]) : setTimeout(type, 1200); // Reduced motion: show first phrase only; otherwise start typing after 1.2s

  /* ===== ABOUT PARAGRAPH: split into words for scroll highlight ===== */
  const statement = $('.statement'); // The About paragraph element
  const keywords = ['CEE-TECH', 'CompTIA', 'A+', 'documentary', 'troubleshooting', 'tech', 'IT']; // Words that will glow green instead of white
  statement.innerHTML = statement.textContent.trim().split(/\s+/).map(w => { // Split the text into words and wrap each one
    const clean = w.replace(/[.,]/g, ''); // Remove punctuation so "tech." still matches "tech"
    return `<span class="w${keywords.includes(clean) ? ' key' : ''}">${w}</span>`; // Wrap the word in a span, adding "key" if it's a keyword
  }).join(' '); // Join the spans back together with spaces
  const words = $$('.w', statement); // Collect all the new word spans

  function updateWords() { // Lights up words based on how far the paragraph is scrolled into view
    const r = statement.getBoundingClientRect(); // Position and size of the paragraph on screen
    const vh = window.innerHeight; // Height of the visible window
    const progress = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.25))); // Scroll progress clamped between 0 and 1
    const n = Math.floor(progress * words.length * 1.1); // How many words should be lit (1.1 ensures all finish lighting)
    words.forEach((w, i) => w.classList.toggle('on', i < n)); // Turn on the first n words, turn off the rest
  } // End of updateWords()

  /* ===== REVEAL ELEMENTS WHEN SCROLLED INTO VIEW ===== */
  const io = new IntersectionObserver(entries => { // Watches elements and reports when they enter the screen
    entries.forEach(e => { // Check each watched element
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } // When visible: add "in" class (triggers CSS animation) and stop watching
    }); // End of loop
  }, { threshold: 0.15 }); // Trigger once 15% of the element is visible
  $$('.reveal, .divider').forEach(el => io.observe(el)); // Start watching every reveal element and divider

  /* ===== SCROLL-DRIVEN EFFECTS ===== */
  const bar = $('#progress'), nav = $('#nav'), timeline = $('.timeline'); // Grab the progress bar, nav bar and timeline
  let lastY = 0, ticking = false; // lastY = previous scroll position; ticking prevents duplicate updates per frame
  function onScroll() { // Runs on scroll to update all scroll-based effects
    const y = window.scrollY; // Current scroll position in pixels
    const max = document.documentElement.scrollHeight - window.innerHeight; // Total scrollable distance
    bar.style.width = (y / max) * 100 + '%'; // Set progress bar width to the percentage scrolled
    nav.classList.toggle('hide', y > lastY && y > 200); // Hide nav when scrolling down past 200px; show when scrolling up
    lastY = y; // Remember this position for the next comparison

    const t = timeline.getBoundingClientRect(); // Position of the timeline on screen
    const tp = Math.min(1, Math.max(0, (window.innerHeight * 0.8 - t.top) / t.height)); // Timeline fill progress between 0 and 1
    timeline.style.setProperty('--line', tp); // Pass progress to CSS to grow the green line

    if (!reduce) $('.hero__title').style.transform = `translateY(${y * 0.25}px)`; // Parallax: hero name drifts down slower than the scroll
    updateWords(); // Refresh the About paragraph highlighting
    ticking = false; // Allow the next scroll event to schedule an update
  } // End of onScroll()
  window.addEventListener('scroll', () => { // Listen for scroll events
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } // Run onScroll once per screen frame for smooth performance
  }, { passive: true }); // Tells the browser we won't block scrolling
  onScroll(); // Run once on load to set the initial state

  /* ===== CURSOR GLOW ===== */
  const glow = $('#glow'); // The glow element
  window.addEventListener('pointermove', e => { // Whenever the pointer moves
    glow.style.left = e.clientX + 'px'; // Move glow to the pointer's horizontal position
    glow.style.top = e.clientY + 'px'; // Move glow to the pointer's vertical position
  }); // End of listener

  if (reduce) return; // Stop here for reduced-motion users: skip the effects below

  /* ===== 3D CARD TILT ===== */
  $$('[data-tilt]').forEach(card => { // For every card marked with data-tilt
    card.addEventListener('pointermove', e => { // When the pointer moves over the card
      const r = card.getBoundingClientRect(); // Card's position and size
      const x = (e.clientX - r.left) / r.width - 0.5; // Horizontal pointer position from -0.5 (left) to 0.5 (right)
      const y = (e.clientY - r.top) / r.height - 0.5; // Vertical pointer position from -0.5 (top) to 0.5 (bottom)
      card.style.transform = `perspective(800px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`; // Tilt up to 10° toward the pointer and lift slightly
    }); // End of pointermove listener
    card.addEventListener('pointerleave', () => { card.style.transform = ''; }); // When the pointer leaves, remove the tilt
  }); // End of card loop

  /* ===== MAGNETIC BUTTON ===== */
  $$('.magnetic').forEach(btn => { // For every element marked "magnetic"
    btn.addEventListener('pointermove', e => { // When the pointer moves over the button
      const r = btn.getBoundingClientRect(); // Button's position and size
      const x = e.clientX - (r.left + r.width / 2); // Horizontal distance from the button's centre
      const y = e.clientY - (r.top + r.height / 2); // Vertical distance from the button's centre
      btn.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`; // Pull the button 25% of the way toward the pointer
    }); // End of pointermove listener
    btn.addEventListener('pointerleave', () => { btn.style.transform = ''; }); // Snap the button back when the pointer leaves
  }); // End of button loop
})(); // End of the self-running function
