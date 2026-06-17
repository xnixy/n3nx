import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

interface LogoProps {
    visible: boolean;
    reducedMotion: boolean;
    glitchIntensity: number;
}

const LETTERS = ["N", "3", "N", "X"] as const;

const FUTURE_OFFSETS = [
    { x: -180, y: -120, rotate: -25 },
    { x: 200, y: -80, rotate: 18 },
    { x: -140, y: 100, rotate: 12 },
    { x: 160, y: 130, rotate: -20 },
];

export function Logo({ visible, reducedMotion, glitchIntensity }: LogoProps) {
    const [hoveredThree, setHoveredThree] = useState(false);
    const [glitchPhase, setGlitchPhase] = useState(true);

    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const springX = useSpring(mouseX, { stiffness: 80, damping: 20 });
    const springY = useSpring(mouseY, { stiffness: 80, damping: 20 });

    useEffect(() => {
        if (!visible || reducedMotion) return;

        const onMove = (e: MouseEvent | TouchEvent) => {
            const point = "touches" in e ? e.touches[0] : e;
            if (!point) return;
            const cx = window.innerWidth / 2;
            const cy = window.innerHeight / 2;
            mouseX.set((point.clientX - cx) * 0.04);
            mouseY.set((point.clientY - cy) * 0.04);
        };

        window.addEventListener("mousemove", onMove);
        window.addEventListener("touchmove", onMove, { passive: true });
        return () => {
            window.removeEventListener("mousemove", onMove);
            window.removeEventListener("touchmove", onMove);
        };
    }, [visible, reducedMotion, mouseX, mouseY]);

    useEffect(() => {
        if (!visible || reducedMotion) {
            setGlitchPhase(false);
            return;
        }

        const t = setTimeout(() => setGlitchPhase(false), 1200);
        return () => clearTimeout(t);
    }, [visible, reducedMotion]);

    if (!visible) return null;

    return (
        <motion.div
            className="logo-wrap"
            style={{
                x: reducedMotion ? 0 : springX,
                y: reducedMotion ? 0 : springY,
            }}
        >
            <motion.div
                className={`logo ${glitchPhase ? "logo-glitch" : ""} ${glitchIntensity > 0.08 ? "logo-time-glitch" : ""}`}
                style={{ ["--time-glitch" as string]: glitchIntensity }}
                initial={
                    reducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, filter: "blur(20px)" }
                }
                animate={{
                    opacity: 1,
                    filter: "blur(0px)",
                }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            >
                {LETTERS.map((letter, i) => {
                    const isThree = letter === "3";
                    const display = isThree && hoveredThree ? "E" : letter;
                    const offset = FUTURE_OFFSETS[i];

                    return (
                        <motion.span
                            key={i}
                            className={`logo-letter ${isThree ? "logo-three" : ""}`}
                            initial={
                                reducedMotion
                                    ? { opacity: 1, x: 0, y: 0, rotate: 0 }
                                    : {
                                          opacity: 0,
                                          x: offset.x,
                                          y: offset.y,
                                          rotate: offset.rotate,
                                          filter: "blur(12px)",
                                      }
                            }
                            animate={{
                                opacity: 1,
                                x: 0,
                                y: 0,
                                rotate: 0,
                                filter: "blur(0px)",
                            }}
                            transition={{
                                duration: 1.4,
                                delay: reducedMotion ? 0 : 0.15 * i,
                                ease: [0.16, 1, 0.3, 1],
                            }}
                            onMouseEnter={
                                isThree
                                    ? () => setHoveredThree(true)
                                    : undefined
                            }
                            onMouseLeave={
                                isThree
                                    ? () => setHoveredThree(false)
                                    : undefined
                            }
                        >
                            {display}
                        </motion.span>
                    );
                })}
            </motion.div>

            <motion.div
                className="hologram-sweep"
                initial={{ top: "-10%" }}
                animate={{ top: "110%" }}
                transition={{
                    duration: 1.6,
                    delay: reducedMotion ? 0 : 0.3,
                    ease: "easeInOut",
                }}
            />
        </motion.div>
    );
}
