import { useCallback, useEffect, useState } from "react";

export const BASE_YEAR = 2197;
const MIN_YEAR = 1984;
const MAX_YEAR = 2999;

export function getGlitchIntensity(year: number, isScrubbing: boolean): number {
    let intensity = 0;

    if (isScrubbing) intensity += 0.5;

    const drift = Math.abs(year - BASE_YEAR);
    intensity += Math.min(0.4, drift / 120);

    if (year < 2026) intensity += 0.35;

    if (year >= 2300) {
        if (year < 2400) intensity += ((year - 2300) / 100) * 0.4;
        else if (year < 2600) intensity += 0.4 + ((year - 2400) / 200) * 0.35;
        else intensity += 0.75 + ((year - 2600) / 400) * 0.25;
    }

    return Math.min(1, intensity);
}

function wheelDelta(e: WheelEvent): number {
    let delta = e.deltaY;
    if (e.deltaMode === 1) delta *= 16;
    if (e.deltaMode === 2) delta *= window.innerHeight;
    return delta;
}

export function useTimeTravel(active: boolean) {
    const [year, setYear] = useState(BASE_YEAR);
    const [isScrubbing, setIsScrubbing] = useState(false);

    const scrub = useCallback((delta: number) => {
        if (delta === 0) return;
        setYear((y) => Math.min(MAX_YEAR, Math.max(MIN_YEAR, y + delta)));
        setIsScrubbing(true);
    }, []);

    useEffect(() => {
        if (!isScrubbing) return;
        const t = setTimeout(() => setIsScrubbing(false), 1200);
        return () => clearTimeout(t);
    }, [isScrubbing, year]);

    useEffect(() => {
        if (!active) return;

        const onWheel = (e: WheelEvent) => {
            e.preventDefault();
            e.stopPropagation();
            const delta = wheelDelta(e);
            const step = Math.max(1, Math.round(Math.abs(delta) / 12));
            scrub(delta > 0 ? step : -step);
        };

        let touchY = 0;

        const onTouchStart = (e: TouchEvent) => {
            if (e.touches.length !== 1) return;
            touchY = e.touches[0].clientY;
        };

        const onTouchMove = (e: TouchEvent) => {
            if (e.touches.length !== 1) return;
            const y = e.touches[0].clientY;
            const delta = touchY - y;
            if (Math.abs(delta) > 12) {
                e.preventDefault();
                scrub(delta > 0 ? 4 : -4);
                touchY = y;
            }
        };

        document.addEventListener("wheel", onWheel, {
            passive: false,
            capture: true,
        });
        document.addEventListener("touchstart", onTouchStart, {
            passive: true,
        });
        document.addEventListener("touchmove", onTouchMove, { passive: false });

        return () => {
            document.removeEventListener("wheel", onWheel, { capture: true });
            document.removeEventListener("touchstart", onTouchStart);
            document.removeEventListener("touchmove", onTouchMove);
        };
    }, [active, scrub]);

    const reset = useCallback(() => setYear(BASE_YEAR), []);

    return {
        year,
        glitchIntensity: getGlitchIntensity(year, isScrubbing),
        isScrubbing,
        reset,
        offset: year - new Date().getFullYear(),
    };
}
