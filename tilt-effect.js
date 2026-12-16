const maxTilt = -100; // Maximum tilt angle in degrees

  document.addEventListener('mousemove', (e) => {
    // Calculate mouse position from -1 to 1 relative to screen center
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;

    // Invert Y so tilting follows the cursor naturally
    const rotateX = (-y * maxTilt).toFixed(2);
    const rotateY = (x * maxTilt).toFixed(2);

    document.documentElement.style.setProperty('--rx', `${rotateX}deg`);
    document.documentElement.style.setProperty('--ry', `${rotateY}deg`);
  });

  // Reset smoothly when the mouse leaves the window
  document.addEventListener('mouseleave', () => {
    document.documentElement.style.setProperty('--rx', '0deg');
    document.documentElement.style.setProperty('--ry', '0deg');
  });
