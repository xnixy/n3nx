import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface TerminalLine {
    type: "input" | "output" | "error";
    text: string;
}

interface TerminalProps {
    open: boolean;
    onClose: () => void;
    year: number;
    onResetTime: () => void;
}

const HELP_TEXT = `available commands:
  help     list commands
  whoami   identity
  time     temporal coordinates
  nenx     alias check
  reset    return to t+171
  clear    wipe output
  exit     close terminal`;

function runCommand(
    raw: string,
    ctx: { year: number; onResetTime: () => void },
): TerminalLine[] {
    const cmd = raw.trim().toLowerCase();

    switch (cmd) {
        case "":
            return [];
        case "help":
            return [{ type: "output", text: HELP_TEXT }];
        case "whoami":
            return [{ type: "output", text: "N3NX // observer class" }];
        case "time":
        case "date": {
            const now = new Date();
            const h = String(now.getHours()).padStart(2, "0");
            const m = String(now.getMinutes()).padStart(2, "0");
            const s = String(now.getSeconds()).padStart(2, "0");
            return [
                {
                    type: "output",
                    text: `${ctx.year}.${now.getMonth() + 1}.${now.getDate()} // ${h}:${m}:${s} UTC+${ctx.year - now.getFullYear()}y`,
                },
            ];
        }
        case "nenx":
            return [
                {
                    type: "output",
                    text: "alias domain acknowledged → n3nx.com",
                },
            ];
        case "reset":
            ctx.onResetTime();
            return [{ type: "output", text: "chronometer synced to 2197" }];
        case "clear":
            return [{ type: "output", text: "__CLEAR__" }];
        case "exit":
        case "quit":
            return [{ type: "output", text: "__EXIT__" }];
        case "scroll":
            return [
                {
                    type: "output",
                    text: "scroll wheel scrubs the timeline. try going past 2300.",
                },
            ];
        case "status":
            return [
                {
                    type: "output",
                    text: "signal stable // mode: observe // origin: unresolved",
                },
            ];
        default:
            return [{ type: "error", text: `unknown command: ${raw.trim()}` }];
    }
}

export function Terminal({ open, onClose, year, onResetTime }: TerminalProps) {
    const [lines, setLines] = useState<TerminalLine[]>([
        { type: "output", text: "temporal shell v0.2197 // type help" },
    ]);
    const [input, setInput] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (open) {
            const t = setTimeout(() => inputRef.current?.focus(), 100);
            return () => clearTimeout(t);
        }
    }, [open]);

    useEffect(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
    }, [lines]);

    const submit = useCallback(() => {
        const value = input;
        if (!value.trim()) return;

        setLines((prev) => [...prev, { type: "input", text: value }]);
        setInput("");

        const results = runCommand(value, { year, onResetTime });
        for (const line of results) {
            if (line.text === "__CLEAR__") {
                setLines([
                    {
                        type: "output",
                        text: "temporal shell v0.2197 // type help",
                    },
                ]);
                return;
            }
            if (line.text === "__EXIT__") {
                onClose();
                return;
            }
        }
        setLines((prev) => [...prev, ...results]);
    }, [input, year, onResetTime, onClose]);

    useEffect(() => {
        if (!open) return;

        const onKey = (e: KeyboardEvent) => {
            if (e.key === "`" && document.activeElement !== inputRef.current) {
                e.preventDefault();
                onClose();
            }
        };

        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    return createPortal(
        <AnimatePresence>
            {open && (
                <motion.div
                    className="terminal-backdrop"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) onClose();
                    }}
                >
                    <motion.div
                        className="terminal-overlay"
                        role="dialog"
                        aria-label="Temporal shell"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 16 }}
                        transition={{ duration: 0.25 }}
                        onMouseDown={(e) => e.stopPropagation()}
                    >
                        <div className="terminal-header">
                            <span>temporal_shell</span>
                            <button
                                type="button"
                                className="terminal-close"
                                onClick={onClose}
                                aria-label="Close"
                            >
                                ×
                            </button>
                        </div>
                        <div className="terminal-body" ref={scrollRef}>
                            {lines.map((line, i) => (
                                <div
                                    key={i}
                                    className={`terminal-line terminal-line--${line.type}`}
                                >
                                    {line.type === "input"
                                        ? `> ${line.text}`
                                        : line.text}
                                </div>
                            ))}
                        </div>
                        <div className="terminal-input-row">
                            <span>&gt;</span>
                            <input
                                ref={inputRef}
                                className="terminal-input"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") submit();
                                    if (e.key === "Escape") onClose();
                                }}
                                spellCheck={false}
                                autoComplete="off"
                                aria-label="Terminal input"
                            />
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body,
    );
}
