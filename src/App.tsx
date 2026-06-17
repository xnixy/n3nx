import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BootSequence } from "./components/BootSequence";
import { FutureClock } from "./components/FutureClock";
import { Logo } from "./components/Logo";
import { ParticleField } from "./components/ParticleField";
import { StatusLine } from "./components/StatusLine";
import { GlitchOverlay } from "./components/GlitchOverlay";
import { Terminal } from "./components/Terminal";
import { useReducedMotion } from "./hooks/useReducedMotion";
import { useTimeTravel } from "./hooks/useTimeTravel";
import "./App.css";

type Phase = "boot" | "arrival" | "idle";

function App() {
    const reducedMotion = useReducedMotion();
    const [phase, setPhase] = useState<Phase>(reducedMotion ? "idle" : "boot");
    const [terminalOpen, setTerminalOpen] = useState(false);

    const idle = phase === "idle";
    const timeTravelActive = idle && !terminalOpen;

    const { year, glitchIntensity, isScrubbing, reset } =
        useTimeTravel(timeTravelActive);

    const handleBootComplete = useCallback(() => {
        setPhase("arrival");
        setTimeout(() => setPhase("idle"), 800);
    }, []);

    const closeTerminal = useCallback(() => {
        setTerminalOpen(false);
    }, []);

    const openTerminal = useCallback(() => {
        setTerminalOpen(true);
    }, []);

    useEffect(() => {
        if (!idle) return;

        const onKey = (e: KeyboardEvent) => {
            if (e.key !== "`") return;
            if (
                e.target instanceof HTMLInputElement ||
                e.target instanceof HTMLTextAreaElement
            )
                return;
            e.preventDefault();
            setTerminalOpen((open) => !open);
        };

        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [idle]);

    const showLogo = phase === "arrival" || phase === "idle";
    const particlesActive = phase !== "boot";

    return (
        <div
            className={`app ${glitchIntensity > 0.05 ? "app--time-glitch" : ""} ${isScrubbing ? "app--scrubbing" : ""}`}
            style={{ ["--time-glitch" as string]: glitchIntensity }}
            onClick={() => {
                if (idle && !terminalOpen) openTerminal();
            }}
        >
            {timeTravelActive && (
                <div className="interaction-layer" aria-hidden />
            )}
            <ParticleField
                active={particlesActive}
                reducedMotion={reducedMotion}
                glitchIntensity={glitchIntensity}
                scrubbing={isScrubbing}
            />

            <GlitchOverlay
                intensity={glitchIntensity}
                scrubbing={isScrubbing}
                reducedMotion={reducedMotion}
            />

            {phase === "boot" && (
                <BootSequence
                    onComplete={handleBootComplete}
                    reducedMotion={reducedMotion}
                />
            )}

            <AnimatePresence>
                {phase === "arrival" && !reducedMotion && (
                    <motion.div
                        className="arrival-flash"
                        initial={{ opacity: 0.8 }}
                        animate={{ opacity: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                    />
                )}
            </AnimatePresence>

            <div className="app-center">
                <Logo
                    visible={showLogo}
                    reducedMotion={reducedMotion}
                    glitchIntensity={glitchIntensity}
                />
                <StatusLine
                    visible={idle}
                    year={year}
                    scrubbing={isScrubbing}
                />
            </div>

            <FutureClock visible={idle} year={year} scrubbing={isScrubbing} />

            <Terminal
                open={terminalOpen}
                onClose={closeTerminal}
                year={year}
                onResetTime={reset}
            />

            <div
                className="noise"
                style={{ opacity: 0.04 + glitchIntensity * 0.12 }}
            />
            <div className="vignette" />
            <div className="scanlines" />
        </div>
    );
}

export default App;
