import { useGSAP } from "@gsap/react";
import gsap from "gsap";

interface HeroImageInterface {
    imgHref: string;
}

const HeroImage = ({ imgHref }: HeroImageInterface) => {
    useGSAP(() => {
        const tl = gsap.timeline();

        tl.fromTo(
            ".hero-image__blur",
            { clipPath: "inset(0 0 0 0)" },
            {
                clipPath: "inset(0 0 100% 0)",
                duration: 3,
                ease: "circ.inOut",
                delay: 0.1,
            },
            0
        );

        tl.fromTo(
            ".hero-image__scan-line",
            { bottom: "0%" },
            {
                bottom: "100%",
                duration: 3,
                ease: "circ.inOut",
                delay: 0.1,
                opacity: 0.1,
                height: "12px",
            },
            0
        );

        tl.fromTo(
            ".hero-image__scan-line-1",
            { bottom: "-10%" },
            {
                bottom: "100%",
                duration: 2.6,
                ease: "circ.inOut",
                delay: 0.3,
                opacity: 0.1,
            },
            0
        );

        // glitch near the end
        tl.to(
            ".hero-image__sharp",
            {
                skewX: -4,
                scaleX: 1.04,
                filter: "contrast(1.15) saturate(1.2) hue-rotate(25deg)",
                duration: 0.06,
                ease: "none",
            },
            2.55
        );

        tl.to(
            ".hero-glitch-a",
            {
                opacity: 0.75,
                x: -18,
                skewX: -14,
                duration: 0.05,
                ease: "none",
            },
            2.55
        );

        tl.to(
            ".hero-glitch-b",
            {
                opacity: 0.6,
                x: 22,
                skewX: 10,
                duration: 0.05,
                ease: "none",
            },
            2.6
        );

        tl.to(
            ".hero-glitch-c",
            {
                opacity: 0.5,
                x: -12,
                skewX: -8,
                duration: 0.05,
                ease: "none",
            },
            2.65
        );

        tl.to(
            [".hero-glitch-a", ".hero-glitch-b", ".hero-glitch-c"],
            {
                opacity: 0,
                x: 0,
                skewX: 0,
                duration: 0.08,
                ease: "none",
            },
            2.78
        );

        tl.to(
            ".hero-image__sharp",
            {
                skewX: 0,
                scaleX: 1,
                filter: "none",
                duration: 0.1,
                ease: "power2.out",
            },
            2.78
        );
    }, []);

    return (
        <div
            className="relative overflow-hidden w-sm aspect-[3/4]"
            style={{ ["--img" as string]: `url(${imgHref})` }}
        >
            <div className="absolute inset-0 w-full hero-image__sharp">
                <img
                    src={imgHref}
                    className="w-full h-full object-cover will-change-transform"
                    alt=""
                />
            </div>

            <div className="absolute inset-0 w-full blur-lg hero-image__blur">
                <img
                    src={imgHref}
                    className="w-full h-full object-cover"
                    alt=""
                />
            </div>

            <div className="absolute inset-0 z-10 pointer-events-none">

            </div>

            <div
                className="
                    hero-image__scan-line
                    absolute
                    left-0
                    bottom-0
                    w-full
                    h-[25px]
                    bg-linear-to-b
                    from-transparent
                    to-blue-primary
                    opacity-70
                    shadow-[0_0_20px_blue-500]
                    z-20
                "
            />

            <div
                className="
                    hero-image__scan-line-1
                    absolute
                    left-0
                    bottom-[-10%]
                    w-full
                    h-[4px]
                    bg-blue-primary
                    opacity-70
                    z-20
                "
            />

            <style>{`
                .hero-glitch {
                    background-image: var(--img);
                    background-size: cover;
                    background-position: center;
                    opacity: 0;
                    transform: translateX(0) skewX(0deg);
                    mix-blend-mode: screen;
                    will-change: transform, opacity;
                }

                .hero-glitch-a {
                    clip-path: inset(18% 0 68% 0);
                    filter: hue-rotate(90deg) saturate(2);
                }

                .hero-glitch-b {
                    clip-path: inset(42% 0 44% 0);
                    filter: hue-rotate(140deg) saturate(2.5);
                }

                .hero-glitch-c {
                    clip-path: inset(64% 0 22% 0);
                    filter: hue-rotate(70deg) saturate(1.8);
                }
            `}</style>
        </div>
    );
};

export default HeroImage;