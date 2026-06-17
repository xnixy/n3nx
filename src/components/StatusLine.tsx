import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { BASE_YEAR } from "../hooks/useTimeTravel";

const BASE_LINES = [
    "status: arrived from t+171",
    "mode: observe",
    "scroll to travel time",
    "click anywhere to open terminal",
    "signal origin: unresolved",
    "nenx.net → forwarded",
    "you were expected",
];

interface StatusLineProps {
    visible: boolean;
    year: number;
    scrubbing: boolean;
}

export function StatusLine({ visible, year, scrubbing }: StatusLineProps) {
    const [index, setIndex] = useState(0);

    const lines = useMemo(() => {
        if (scrubbing && year !== BASE_YEAR) {
            if (year >= 2600) return [`timeline unstable // ${year}`];
            if (year >= 2300) return [`temporal drift detected // ${year}`];
            if (year < 2026) return [`temporal paradox // ${year}`];
            return [`timeline offset // ${year}`];
        }
        return BASE_LINES;
    }, [year, scrubbing]);

    useEffect(() => {
        if (!visible) return;
        const interval = setInterval(() => {
            setIndex((i) => (i + 1) % lines.length);
        }, 4000);
        return () => clearInterval(interval);
    }, [visible, lines.length]);

    useEffect(() => {
        setIndex(0);
    }, [scrubbing, year]);

    if (!visible) return null;

    return (
        <div className="status-line">
            <AnimatePresence mode="wait">
                <motion.span
                    key={`${index}-${lines[index]}`}
                    initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                    transition={{ duration: 0.5 }}
                >
                    {lines[index]}
                </motion.span>
            </AnimatePresence>
        </div>
    );
}
