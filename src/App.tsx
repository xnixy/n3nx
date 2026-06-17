import { useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BootSequence } from "./components/BootSequence";
import { FutureClock } from "./components/FutureClock";
import { Logo } from "./components/Logo";
import { ParticleField } from "./components/ParticleField";
import { StatusLine } from "./components/StatusLine";
import { useReducedMotion } from "./hooks/useReducedMotion";
import "./App.css";

type Phase = "boot" | "arrival" | "idle";

function App() {
    const reducedMotion = useReducedMotion();
    const [phase, setPhase] = useState<Phase>(reducedMotion ? "idle" : "boot");

    const handleBootComplete = useCallback(() => {
        setPhase("arrival");
        setTimeout(() => setPhase("idle"), 800);
    }, []);

    const showLogo = phase === "arrival" || phase === "idle";
    const particlesActive = phase !== "boot";

    return (
        <div className="app">
            <ParticleField
                active={particlesActive}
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
                <Logo visible={showLogo} reducedMotion={reducedMotion} />
                <StatusLine visible={phase === "idle"} />
            </div>

            <FutureClock visible={phase === "idle"} />

            <div className="noise" />
            <div className="vignette" />
            <div className="scanlines" />
        </div>
    );
}

export default App;
