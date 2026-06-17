interface GlitchOverlayProps {
    intensity: number;
    scrubbing: boolean;
    reducedMotion: boolean;
}

export function GlitchOverlay({
    intensity,
    scrubbing,
    reducedMotion,
}: GlitchOverlayProps) {
    if (reducedMotion || intensity < 0.05) return null;

    const active = intensity > 0.08;
    const heavy = intensity > 0.45;

    return (
        <div
            className={`glitch-overlay ${scrubbing ? "glitch-overlay--scrubbing" : ""} ${heavy ? "glitch-overlay--heavy" : ""}`}
            style={{ ["--time-glitch" as string]: intensity }}
            aria-hidden
        >
            {active && (
                <>
                    <div className="glitch-overlay__rgb" />
                    <div className="glitch-overlay__bars" />
                    <div className="glitch-overlay__tear" />
                    {heavy && <div className="glitch-overlay__flash" />}
                </>
            )}
        </div>
    );
}
