
import { useEffect, useRef } from "react";

const FallingSakura = () => {
  const canvasRef = useRef(null);
  const animationFrameRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    canvas.width = width;
    canvas.height = height;

    const numberOfPetals = 5;
    const petals = [];

    // Generate random numbers within a range
    const random = (min, max) =>
      Math.random() * (max - min) + min;

    // Sakura petal colors
    const petalColors = [
      "#FDE8E9",
      "#F9D7DA",
      "#F5C6CB",
      "#F2B5BC",
    ];

    // Create petals
    for (let i = 0; i < numberOfPetals; i++) {
      petals.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: random(8, 16),
        color:
          petalColors[
            Math.floor(Math.random() * petalColors.length)
          ],
        speedX: random(-0.3, 0.3),
        speedY: random(0.5, 0.9),
        rotation: random(0, Math.PI * 2),
        wobble: random(0, Math.PI * 2),
        wobbleSpeed: random(0.02, 0.05),
      });
    }

    // Draw one petal
    const drawPetal = (petal) => {
      ctx.save();

      ctx.translate(petal.x, petal.y);
      ctx.rotate(petal.rotation);

      ctx.beginPath();

      ctx.moveTo(0, 0);

      ctx.bezierCurveTo(
        -petal.size / 2,
        -petal.size / 3,
        -petal.size / 3,
        -petal.size,
        0,
        -petal.size / 1.5
      );

      ctx.bezierCurveTo(
        petal.size / 3,
        -petal.size,
        petal.size / 2,
        -petal.size / 3,
        0,
        0
      );

      ctx.fillStyle = petal.color;
      ctx.fill();

      ctx.restore();
    };

    // Update petal position
    const updatePetal = (petal) => {
      petal.x +=
        petal.speedX + Math.sin(petal.wobble) * 0.2;

      petal.y += petal.speedY;
      petal.rotation += 0.01;
      petal.wobble += petal.wobbleSpeed;

      // Wrap petals around screen
      if (petal.x < -petal.size) {
        petal.x = width + petal.size;
      }

      if (petal.x > width + petal.size) {
        petal.x = -petal.size;
      }

      if (petal.y > height + petal.size) {
        petal.y = -petal.size;
      }
    };

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      petals.forEach((petal) => {
        drawPetal(petal);
        updatePetal(petal);
      });

      animationFrameRef.current =
        requestAnimationFrame(animate);
    };

    animate();

    // Handle window resizing
    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener("resize", handleResize);

    // Cleanup
    return () => {
      window.removeEventListener("resize", handleResize);

      cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 1,
        pointerEvents: "none",
        width: "100%",
        height: "100%",
}}
    />
  );
};

export default FallingSakura;
