import gsap from "gsap";
import {
    forwardRef,
    type ButtonHTMLAttributes,
    type CSSProperties,
    type MouseEvent,
    type ReactNode,
    useImperativeHandle,
    useRef,
} from "react";

type MagneticFrameButtonSize = "sm" | "md" | "lg";
type MagneticFrameButtonType = "primary" | "secondary";
type MagneticFrameButtonThemeName =
    | "blue"
    | "cyan"
    | "emerald"
    | "violet"
    | "rose"
    | "neutral";

type MagneticFrameButtonTheme = {
    accent: string;
    foreground: string;
    surface: string;
    glow: string;
};

type NativeButtonType = ButtonHTMLAttributes<HTMLButtonElement>["type"];

export interface MagneticFrameButtonProps
    extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "type"> {
    children?: ReactNode;
    text?: ReactNode;
    size?: MagneticFrameButtonSize;
    type?: MagneticFrameButtonType;
    htmlType?: NativeButtonType;
    theme?: MagneticFrameButtonThemeName | MagneticFrameButtonTheme;
    magnetic?: boolean;
    magnetStrength?: number;
    onHoverStart?: (event: MouseEvent<HTMLButtonElement>) => void;
    onHoverEnd?: (event: MouseEvent<HTMLButtonElement>) => void;
}

const themeMap: Record<MagneticFrameButtonThemeName, MagneticFrameButtonTheme> = {
    blue: {
        accent: "#1b5def",
        foreground: "#f8fbff",
        surface: "rgba(27, 93, 239, 0.28)",
        glow: "rgba(27, 93, 239, 0.28)",
    },
    cyan: {
        accent: "#06b6d4",
        foreground: "#ecfeff",
        surface: "rgba(6, 182, 212, 0.24)",
        glow: "rgba(6, 182, 212, 0.24)",
    },
    emerald: {
        accent: "#10b981",
        foreground: "#ecfdf5",
        surface: "rgba(16, 185, 129, 0.24)",
        glow: "rgba(16, 185, 129, 0.24)",
    },
    violet: {
        accent: "#8b5cf6",
        foreground: "#f5f3ff",
        surface: "rgba(139, 92, 246, 0.24)",
        glow: "rgba(139, 92, 246, 0.26)",
    },
    rose: {
        accent: "#f43f5e",
        foreground: "#fff1f2",
        surface: "rgba(244, 63, 94, 0.22)",
        glow: "rgba(244, 63, 94, 0.24)",
    },
    neutral: {
        accent: "#d4d4d8",
        foreground: "#fafafa",
        surface: "rgba(212, 212, 216, 0.14)",
        glow: "rgba(212, 212, 216, 0.18)",
    },
};

const sizeClasses: Record<MagneticFrameButtonSize, string> = {
    sm: "px-5 py-2.5 text-sm min-h-10",
    md: "px-7 py-3.5 text-base min-h-12",
    lg: "px-9 py-4 text-lg min-h-14",
};

const frameSizeClasses: Record<MagneticFrameButtonSize, string> = {
    sm: "before:h-3.5 before:w-3.5 after:h-3.5 after:w-3.5",
    md: "before:h-5 before:w-5 after:h-5 after:w-5",
    lg: "before:h-6 before:w-6 after:h-6 after:w-6",
};

const typeClasses: Record<MagneticFrameButtonType, string> = {
    primary: [
        "text-[var(--mfb-foreground)]",
        "border-[var(--mfb-accent)]",
        "before:scale-x-100 before:opacity-100 before:bg-[var(--mfb-surface)]",
        "hover:text-[var(--mfb-accent)] hover:before:scale-x-0 hover:before:origin-right",
    ].join(" "),
    secondary: [
        "text-[var(--mfb-accent)]",
        "border-[color-mix(in_srgb,var(--mfb-accent)_55%,transparent)]",
        "before:scale-x-0 before:opacity-0 before:bg-[var(--mfb-surface)]",
        "hover:border-[var(--mfb-accent)] hover:before:scale-x-100 hover:before:opacity-100",
    ].join(" "),
};

const classNames = (...classes: Array<string | false | null | undefined>) =>
    classes.filter(Boolean).join(" ");

const getTheme = (
    theme: MagneticFrameButtonProps["theme"],
): MagneticFrameButtonTheme => {
    if (!theme) return themeMap.blue;
    return typeof theme === "string" ? themeMap[theme] : theme;
};

const MagneticFrameButton = forwardRef<
    HTMLButtonElement,
    MagneticFrameButtonProps
>(
    (
        {
            children,
            text,
            size = "md",
            type = "primary",
            htmlType = "button",
            theme = "blue",
            magnetic = true,
            magnetStrength = 0.25,
            disabled,
            className,
            style,
            onMouseEnter,
            onMouseMove,
            onMouseLeave,
            onHoverStart,
            onHoverEnd,
            ...buttonProps
        },
        forwardedRef,
    ) => {
        const buttonRef = useRef<HTMLButtonElement>(null);
        const outlineRef = useRef<HTMLSpanElement>(null);
        const resolvedTheme = getTheme(theme);

        useImperativeHandle(forwardedRef, () => buttonRef.current as HTMLButtonElement);

        const themeStyle = {
            "--mfb-accent": resolvedTheme.accent,
            "--mfb-foreground": resolvedTheme.foreground,
            "--mfb-surface": resolvedTheme.surface,
            "--mfb-glow": resolvedTheme.glow,
            ...style,
        } as CSSProperties;

        const resetMagnet = () => {
            if (!buttonRef.current) return;

            gsap.to(buttonRef.current, {
                x: 0,
                y: 0,
                duration: 0.7,
                ease: "elastic.out(1, 0.4)",
                overwrite: "auto",
            });
        };

        const handleMouseEnter = (event: MouseEvent<HTMLButtonElement>) => {
            if (!disabled && outlineRef.current) {
                gsap.fromTo(
                    outlineRef.current,
                    { opacity: 0.8 },
                    { opacity: 0, duration: 0.2, ease: "power3.out" },
                );
            }

            onHoverStart?.(event);
            onMouseEnter?.(event);
        };

        const handleMouseMove = (event: MouseEvent<HTMLButtonElement>) => {
            if (magnetic && !disabled && buttonRef.current) {
                const rect = buttonRef.current.getBoundingClientRect();
                const x = event.clientX - rect.left - rect.width / 2;
                const y = event.clientY - rect.top - rect.height / 2;

                gsap.to(buttonRef.current, {
                    x: x * magnetStrength,
                    y: y * magnetStrength,
                    duration: 0.4,
                    ease: "power3.out",
                    overwrite: "auto",
                });
            }

            onMouseMove?.(event);
        };

        const handleMouseLeave = (event: MouseEvent<HTMLButtonElement>) => {
            resetMagnet();
            onHoverEnd?.(event);
            onMouseLeave?.(event);
        };

        const content = children ?? text;

        return (
            <button
                {...buttonProps}
                ref={buttonRef}
                type={htmlType}
                disabled={disabled}
                style={themeStyle}
                className={classNames(
                    "group relative isolate inline-flex items-center justify-center overflow-visible",
                    "border bg-transparent font-jetbrains font-medium tracking-normal",
                    "transition-[border-color,color,box-shadow,transform] duration-200 ease-out",
                    "outline-none select-none",
                    "focus-visible:ring-2 focus-visible:ring-[var(--mfb-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-black",
                    "hover:shadow-[0_8px_28px_var(--mfb-glow)]",
                    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45",
                    "before:absolute before:inset-0 before:-z-10 before:block before:origin-left",
                    "before:content-[''] before:transition-all before:duration-200 before:ease-out",
                    sizeClasses[size],
                    typeClasses[type],
                    className,
                )}
                onMouseEnter={handleMouseEnter}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
            >
                <span className="relative z-10 inline-flex items-center justify-center gap-2 whitespace-nowrap">
                    {content}
                </span>

                <span
                    aria-hidden="true"
                    className={classNames(
                        "pointer-events-none absolute inset-0",
                        frameSizeClasses[size],
                        "before:absolute before:-left-4 before:-top-4 before:border-l-2 before:border-t-2 before:border-[var(--mfb-accent)]",
                        "before:content-[''] before:transition-all before:duration-300 before:ease-out",
                        "after:absolute after:-bottom-4 after:-right-4 after:border-b-2 after:border-r-2 after:border-[var(--mfb-accent)]",
                        "after:content-[''] after:transition-all after:duration-300 after:ease-out",
                        "group-hover:before:-left-2 group-hover:before:-top-2",
                        "group-hover:after:-bottom-2 group-hover:after:-right-2",
                        disabled && "opacity-60",
                    )}
                />
                <span
                    aria-hidden="true"
                    className={classNames(
                        "pointer-events-none absolute inset-0",
                        frameSizeClasses[size],
                        "before:absolute before:-right-4 before:-top-4 before:border-r-2 before:border-t-2 before:border-[var(--mfb-accent)]",
                        "before:content-[''] before:transition-all before:duration-300 before:ease-out",
                        "after:absolute after:-bottom-4 after:-left-4 after:border-b-2 after:border-l-2 after:border-[var(--mfb-accent)]",
                        "after:content-[''] after:opacity-0 after:transition-all after:duration-200 after:ease-out",
                        "group-hover:before:-right-2 group-hover:before:-top-2",
                        "group-hover:after:-bottom-2 group-hover:after:-left-2 group-hover:after:opacity-100",
                        disabled && "opacity-60",
                    )}
                />
                <span
                    ref={outlineRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-2 border border-[var(--mfb-accent)] opacity-0"
                />
            </button>
        );
    },
);

MagneticFrameButton.displayName = "MagneticFrameButton";

export default MagneticFrameButton;
