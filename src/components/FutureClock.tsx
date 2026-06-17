import { useEffect, useState } from "react";

interface FutureClockProps {
    visible: boolean;
    year: number;
    scrubbing: boolean;
}

export function FutureClock({ visible, year, scrubbing }: FutureClockProps) {
    const [time, setTime] = useState("");

    useEffect(() => {
        if (!visible) return;

        const tick = () => {
            const now = new Date();
            const offset = year - now.getFullYear();
            const h = String(now.getHours()).padStart(2, "0");
            const m = String(now.getMinutes()).padStart(2, "0");
            const s = String(now.getSeconds()).padStart(2, "0");
            setTime(
                `${year}.${now.getMonth() + 1}.${now.getDate()} // ${h}:${m}:${s} UTC+${offset}y`,
            );
        };

        tick();
        const interval = setInterval(tick, 1000);
        return () => clearInterval(interval);
    }, [visible, year]);

    if (!visible) return null;

    return (
        <div
            className={`future-clock ${scrubbing ? "future-clock--scrubbing" : ""}`}
        >
            {time}
        </div>
    );
}
