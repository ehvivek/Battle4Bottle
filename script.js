gsap.registerPlugin(ScrollTrigger);

// Initialize Lenis for smooth scrolling
const lenis = new Lenis({
    duration: 1.5,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// Setup Canvas for Image Sequence
const canvas = document.getElementById("hero-lightpass");
const context = canvas.getContext("2d");

// Responsive Canvas Size
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    render();
}

window.addEventListener('resize', resizeCanvas);

// Image Sequence Settings
const frameCount = 229;
const currentFrame = index => (
  `ezgif-frame-${(index + 1).toString().padStart(3, '0')}.jpg`
);

const images = [];
const imageSequence = {
    frame: 0
};

// Preload Images
for (let i = 0; i < frameCount; i++) {
    const img = new Image();
    img.src = currentFrame(i);
    images.push(img);
}

resizeCanvas();

// Initial draw once first image loads
images[0].onload = render;

function render() {
    if (!images[imageSequence.frame] || !images[imageSequence.frame].complete) return;
    
    // Draw image to cover canvas
    const img = images[imageSequence.frame];
    
    // Calculate aspect ratios
    const hRatio = canvas.width / img.width;
    const vRatio = canvas.height / img.height;
    const ratio  = Math.max(hRatio, vRatio);
    
    const centerShift_x = (canvas.width - img.width * ratio) / 2;
    const centerShift_y = (canvas.height - img.height * ratio) / 2;  
    
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(img, 0, 0, img.width, img.height,
                      centerShift_x, centerShift_y, img.width * ratio, img.height * ratio); 
}

// Master Timeline for Canvas Frame Scrubbing
// Use GSAP timeline for scrubbing so we can align it with the sections.
gsap.to(imageSequence, {
    frame: frameCount - 1,
    snap: "frame",
    ease: "none",
    scrollTrigger: {
        trigger: ".scroll-container",
        start: "top top",
        end: "bottom bottom",
        scrub: 2 // scrub: 2 for heavy cinematic interpolation
    },
    onUpdate: render
});

// Subtle 3D Parallax Depth for the Canvas itself
// The background scale progression from 1.0 -> 1.15
gsap.to(canvas, {
    scale: 1.15,
    y: 30, // Subtle Y-axis movement
    ease: "none",
    scrollTrigger: {
        trigger: ".scroll-container",
        start: "top top",
        end: "bottom bottom",
        scrub: 2, 
    }
});


// Phase 1: The Hook Annotations
// Split text for stagger effect
const p1Heading = document.querySelector("#phase-1 h1");
p1Heading.innerHTML = p1Heading.innerText.split(' ').map(word => {
    return `<span style="display:inline-block; opacity:0; transform:translateY(30px);">${word}&nbsp;</span>`
}).join('');

const p1Timeline = gsap.timeline({
    scrollTrigger: {
        trigger: "#phase-1",
        start: "top 20%",
        end: "bottom 30%",
        toggleActions: "play reverse play reverse",
    }
});

p1Timeline.to("#phase-1 h1 span", {
    opacity: 1,
    y: 0,
    duration: 1,
    stagger: 0.1,
    ease: "power3.out"
})
.to("#phase-1 .fade-up-text", {
    opacity: 1,
    y: 0,
    duration: 1,
    stagger: 0.1,
    ease: "power3.out"
}, "-=0.5");

// Phase 1 leaves the screen smoothly as user scrolls down
gsap.to("#phase-1 .content", {
    opacity: 0,
    y: -50,
    scrollTrigger: {
        trigger: "#phase-1",
        start: "center top",
        end: "bottom top",
        scrub: 1
    }
});

// Phase 3: The Reveal Annotations
const p3Timeline = gsap.timeline({
    scrollTrigger: {
        trigger: "#phase-3",
        start: "top center",
        end: "bottom bottom",
        toggleActions: "play none none reverse",
    }
});

p3Timeline.to("#phase-3 .reveal-heading", {
    opacity: 1,
    y: 0,
    duration: 1,
    ease: "power3.out"
})
.to("#phase-3 .reveal-desc", {
    opacity: 1,
    y: 0,
    duration: 1,
    ease: "power3.out"
}, "-=0.7")
.to("#phase-3 .reveal-btn", {
    opacity: 1,
    y: 0,
    duration: 1,
    ease: "power3.out"
}, "-=0.7");

// Waterfall Sound (External MP3)
const waterfallAudio = new Audio('soul_serenity_sounds-jungle-nature-229896.mp3');
waterfallAudio.loop = true;
waterfallAudio.volume = 0; // Start at 0 for fade in

function fadeAudio(audio, targetVolume, duration) {
    const step = 0.05;
    const interval = duration / (Math.abs(audio.volume - targetVolume) / step);
    
    if (audio.fadeInterval) clearInterval(audio.fadeInterval);
    
    audio.fadeInterval = setInterval(() => {
        if (audio.volume < targetVolume) {
            audio.volume = Math.min(targetVolume, audio.volume + step);
        } else {
            audio.volume = Math.max(targetVolume, audio.volume - step);
        }
        
        if (audio.volume === targetVolume) {
            clearInterval(audio.fadeInterval);
            if (targetVolume === 0) audio.pause();
        }
    }, interval);
}

let isSoundPlaying = false;
const soundToggleBtn = document.getElementById('sound-toggle');
const iconMute = document.querySelector('.icon-mute');
const iconUnmute = document.querySelector('.icon-unmute');

soundToggleBtn.addEventListener('click', () => {
    isSoundPlaying = !isSoundPlaying;
    
    if (isSoundPlaying) {
        waterfallAudio.play().catch(e => console.log('Audio play failed:', e));
        fadeAudio(waterfallAudio, 0.5, 500); // Fade in to 50% volume over 500ms
        iconMute.style.display = 'none';
        iconUnmute.style.display = 'block';
    } else {
        fadeAudio(waterfallAudio, 0, 500); // Fade out
        iconMute.style.display = 'block';
        iconUnmute.style.display = 'none';
    }
});
