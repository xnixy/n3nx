import { useEffect, useRef } from "react";

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    alpha: number;
    trail: number;
}

interface ParticleFieldProps {
    active: boolean;
    reducedMotion: boolean;
    glitchIntensity: number;
    scrubbing: boolean;
}

const PARTICLE_COUNT = 280;
const ACCENT = { r: 0, g: 240, b: 255 };

export function ParticleField({
    active,
    reducedMotion,
    glitchIntensity,
    scrubbing,
}: ParticleFieldProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const mouseRef = useRef({ x: -9999, y: -9999 });
    const particlesRef = useRef<Particle[]>([]);
    const frameRef = useRef(0);
    const glitchRef = useRef(glitchIntensity);
    const scrubbingRef = useRef(scrubbing);

    useEffect(() => {
        glitchRef.current = glitchIntensity;
    }, [glitchIntensity]);

    useEffect(() => {
        scrubbingRef.current = scrubbing;
    }, [scrubbing]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio, 2);
            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;
            canvas.style.width = `${window.innerWidth}px`;
            canvas.style.height = `${window.innerHeight}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        const initParticles = () => {
            particlesRef.current = Array.from(
                { length: PARTICLE_COUNT },
                () => ({
                    x: Math.random() * window.innerWidth,
                    y: Math.random() * window.innerHeight,
                    vx: (Math.random() - 0.5) * 0.4,
                    vy: (Math.random() - 0.5) * 0.4,
                    size: Math.random() * 1.5 + 0.5,
                    alpha: Math.random() * 0.5 + 0.2,
                    trail: Math.random(),
                }),
            );
        };

        resize();
        initParticles();
        window.addEventListener("resize", () => {
            resize();
            initParticles();
        });

        const onMove = (e: MouseEvent | TouchEvent) => {
            const point = "touches" in e ? e.touches[0] : e;
            if (point)
                mouseRef.current = { x: point.clientX, y: point.clientY };
        };

        window.addEventListener("mousemove", onMove);
        window.addEventListener("touchmove", onMove, { passive: true });

        let animId: number;

        const draw = () => {
            frameRef.current++;
            const w = window.innerWidth;
            const h = window.innerHeight;
            const cx = w / 2;
            const cy = h / 2;
            const mouse = mouseRef.current;

            const glitch = glitchRef.current;
            const scrub = scrubbingRef.current;
            const trailAlpha = 0.18 - glitch * 0.08;

            ctx.fillStyle = `rgba(5, 5, 8, ${trailAlpha})`;
            ctx.fillRect(0, 0, w, h);

            if (scrub && glitch > 0.1 && frameRef.current % 6 === 0) {
                ctx.fillStyle = `rgba(255, 0, 170, ${glitch * 0.04})`;
                ctx.fillRect(0, Math.random() * h, w, 1 + Math.random() * 3);
            }

            const particles = particlesRef.current;

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];

                if (active && !reducedMotion) {
                    const dx = cx - p.x;
                    const dy = cy - p.y;
                    const dist = Math.hypot(dx, dy) || 1;
                    const chaos = 1 + glitch * 2.5;
                    const pull =
                        0.0008 *
                        chaos *
                        (1 + Math.sin(frameRef.current * 0.02 + p.trail * 6));
                    p.vx += (dx / dist) * pull;
                    p.vy += (dy / dist) * pull;

                    if (glitch > 0.15) {
                        const jitter = scrub ? glitch * 1.4 : glitch * 0.6;
                        p.vx += (Math.random() - 0.5) * jitter;
                        p.vy += (Math.random() - 0.5) * jitter;
                    }
                }

                const mdx = p.x - mouse.x;
                const mdy = p.y - mouse.y;
                const mdist = Math.hypot(mdx, mdy);
                if (mdist < 120 && mdist > 0) {
                    const force = (120 - mdist) / 120;
                    p.vx += (mdx / mdist) * force * 0.15;
                    p.vy += (mdy / mdist) * force * 0.15;
                }

                p.vx *= 0.96;
                p.vy *= 0.96;
                p.x += p.vx;
                p.y += p.vy;

                if (p.x < 0) p.x = w;
                if (p.x > w) p.x = 0;
                if (p.y < 0) p.y = h;
                if (p.y > h) p.y = 0;

                ctx.beginPath();
                ctx.arc(
                    p.x,
                    p.y,
                    p.size * (scrub ? 1 + glitch * 0.5 : 1),
                    0,
                    Math.PI * 2,
                );
                const magenta = scrub && Math.random() < glitch * 0.3;
                ctx.fillStyle = magenta
                    ? `rgba(255, 0, 170, ${p.alpha})`
                    : `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, ${p.alpha})`;
                ctx.fill();
            }

            if (active && !reducedMotion) {
                for (let i = 0; i < particles.length; i++) {
                    for (let j = i + 1; j < particles.length; j++) {
                        const a = particles[i];
                        const b = particles[j];
                        const d = Math.hypot(a.x - b.x, a.y - b.y);
                        const linkDist = 80 + glitch * 40;
                        if (d < linkDist) {
                            const alpha =
                                (1 - d / linkDist) * (0.12 + glitch * 0.2);
                            ctx.beginPath();
                            ctx.moveTo(a.x, a.y);
                            ctx.lineTo(b.x, b.y);
                            ctx.strokeStyle = `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, ${alpha})`;
                            ctx.lineWidth = 0.5;
                            ctx.stroke();
                        }
                    }
                }
            }

            animId = requestAnimationFrame(draw);
        };

        draw();

        return () => {
            cancelAnimationFrame(animId);
            window.removeEventListener("resize", resize);
            window.removeEventListener("mousemove", onMove);
            window.removeEventListener("touchmove", onMove);
        };
    }, [active, reducedMotion, glitchIntensity]);

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 0,
                pointerEvents: "none",
            }}
        />
    );
}
