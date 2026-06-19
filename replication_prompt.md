# Prompt to Replicate the Cinematic 3D Portfolio

**Copy and paste the following prompt to an AI coding assistant (like Claude, ChatGPT, or another instance) to replicate this exact portfolio:**

***

Build a high-end, Cinematic 3D Portfolio using React, TypeScript, Vite, React Three Fiber (R3F), and React Three Drei. The application must feature a scroll-driven 3D background with dynamic HTML overlays using premium glassmorphism.

### Tech Stack & Dependencies:
- `react`, `react-dom`, `three`
- `@react-three/fiber`, `@react-three/drei`
- `lucide-react` (for icons like Code, ChevronDown, Mail, Phone, Globe)
- `framer-motion` (optional, for additional UI animations)
- Standard Vanilla CSS (do not use Tailwind or external CSS frameworks)

### App Structure & Features:

1. **Loading Screen**:
   - A custom full-screen loader with the text "Initializing Cloud Environment" with a gradient text fill.
   - A loading progress bar element underneath.
   - On mount, use `setTimeout` to wait 1.2s before fading the loader out (opacity to 0) and disabling its pointer events, revealing the main canvas.

2. **3D Scene Setup (`src/App.tsx`)**:
   - Wrap the entire view in `<Canvas>` and `<ScrollControls pages={4} damping={0.14} distance={1.06}>`.
   - The primary scene consists of `<CameraRig>`, `<SkyWorld>`, `<WarpStars>`, and `<Scroll html>` components.

3. **Camera Rig & Scroll Dynamics**:
   - Use `<PerspectiveCamera makeDefault position={[0, 0, 5]} fov={56}>`.
   - In `useFrame`, calculate the camera's target Z position based on the scroll offset (moving from 0 down to -30 depth).
   - Adjust the camera's Y position slightly downwards (0 to -1.25) as the user scrolls.
   - Add a subtle continuous floating animation (sine wave based on `clock.elapsedTime`) to the camera to simulate a hovering feeling.

4. **WarpStars Component**:
   - Generate two sets of stars using `useMemo` to create `Float32Array` buffers:
     - `coreRef`: 1800 stars (color: #d7e7ff, size: 0.16)
     - `denseRef`: 3200 stars (color: #9cc4ff, size: 0.12)
   - In `useFrame`, move the star points along the Z-axis toward the camera based on scroll speed. If a star passes the camera, reset its position in the far distance.
   - Tie the opacity of `denseRef` to the scroll offset so more stars appear as the user scrolls deeper into the site.

5. **SkyWorld Component (`src/components/SkyWorld.tsx`)**:
   - Use Drei's `<Sky>` and `<Clouds>` components.
   - **Dynamic Time of Day**: Based on `scrollRef.current`, use `MathUtils.smoothstep` to transition through Morning -> Afternoon -> Sunset -> Night.
   - Use `new THREE.Color().lerpColors()` to dynamically transition the `<color attach="background">` and the colors/intensities of `<ambientLight>`, `<directionalLight>`, and `<pointLight>`.
   - Transition the `skyRef` uniforms (`rayleigh`, `turbidity`, `mieCoefficient`, `sunPosition`) dynamically based on scroll.
   - Include a `<Clouds>` group with about 5 distinct `<Cloud>` elements (adjusting volume, bounds, and speed) scattered in the background space. Slowly rotate the group in `useFrame`, shift their Y position based on scroll, and lerp their material colors to match the time of day.

6. **HTML Overlay & UI Styling (`src/index.css` & HTML in `App.tsx`)**:
   - Attach a `mousemove` event listener tracking mouse position (`clientX`, `clientY`) to map to CSS variables `--mx` and `--my`.
   - Use `--mx` and `--my` in CSS to drive an `auroraDrift` radial gradient background animation for a subtle glowing effect that slightly responds to the cursor.
   - Inside `<Scroll html>`, render 4 logical sections:
     - **Hero Section**: `<h1>` ("Mrithyunjayan M"), Subtitle ("Building Scalable Systems, Real-Time Applications, and Cloud-Native Solutions"), a "Cloud Engineer in Progress" pill badge, and GitHub/LinkedIn buttons. Include a bouncing "Scroll down to explore" indicator.
     - **About Section**: "About Mrithyunjayan" with a brief bio paragraph.
     - **Projects Section**: "Evolving Cloud Builds" intro, followed by a 3-column grid of project cards ("Smart Campus Manager", "CI/CD Pipeline", "NetScope"). Add a CSS `floatCard` keyframe animation with staggered delays (`animation-delay`) so the cards hover independently.
     - **Contact Section**: "Let's Connect" card with email, phone, and standard social icon buttons (styled as circular buttons).
   - **Premium Glassmorphism Design (`.glass-panel`)**:
     - Background: `linear-gradient` with semi-transparent dark blues.
     - `backdrop-filter: blur(12px) saturate(110%)`.
     - Inner shadows for depth: `box-shadow: 0 24px 58px rgba(...), inset 0 1px 0 rgba(...), inset 0 -30px 60px rgba(...)`.
     - Implement an animated, glowing gradient inner border using the `::after` pseudo-element with `-webkit-mask-composite: xor` and an animation (`borderPulse`) that rotates the hue.

Please generate the complete codebase consisting of `package.json`, `index.html`, `src/App.tsx`, `src/components/SkyWorld.tsx`, and `src/index.css` exactly replicating these specifications.
***
