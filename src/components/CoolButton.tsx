import { useGSAP } from "@gsap/react";
import gsap from "gsap"
import { useRef } from "react";

interface CoolButtonInterface {
    text: string
}

const CoolButton = ({ text }: CoolButtonInterface) => {
    const outlineRef = useRef<HTMLSpanElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);

    const onMouseEnter = () => {
        gsap.fromTo(
            outlineRef.current,
            {
                opacity: 0.5,
                scale: 1.12,
            },
            {
                opacity: 0,
                scale: 1,
                duration: 0.35,
                ease: "power3.out",
                overwrite: "auto",
            }
        );
    }

    useGSAP(() => {
        const button = buttonRef.current;
        if (!button) return;

        const strength = 0.25;

        const handleMouseMove = (e: MouseEvent) => {
            const rect = button.getBoundingClientRect();

            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            gsap.to(button, {
                x: x * strength,
                y: y * strength,
                duration: 0.4,
                ease: "power3.out",
                overwrite: "auto",
            });
        };

        const handleMouseLeave = () => {
            gsap.to(button, {
                x: 0,
                y: 0,
                duration: 0.7,
                ease: "elastic.out(1, 0.4)",
                overwrite: "auto",
            });
        };

        button.addEventListener("mousemove", handleMouseMove);
        button.addEventListener("mouseleave", handleMouseLeave);

        return () => {
            button.removeEventListener("mousemove", handleMouseMove);
            button.removeEventListener("mouseleave", handleMouseLeave);
        };
    }, []);

    return (
        <>
            <button id="cool-primary" ref={buttonRef} className="
                group relative px-8 py-4 text-white border bg-transparent text-white
                hover:shadow-blue-glow

                before:content-[''] 
                before:absolute 
                before:inset-0 
                before:block 
                before:bg-blue-primary
                before:origin-left
                before:scale-x-100
                before:transition-transform
                before:duration-200
                before:-z-10

                hover:before:scale-x-0
                hover:before:origin-right
                hover:text-blue-primary 
                
            " onMouseEnter={onMouseEnter}>
                {text}

                <span className="
                    before:content-['']
                    before:block
                    before:w-[22px]
                    before:h-[20px]
                    before:absolute
                    before:-top-4
                    before:-left-4
                    before:border-t-3
                    before:border-l-3
                    before:transition-all
                    before:duration-300
                    before:ease-out
                    group-hover:before:-top-2
                    group-hover:before:-left-2

                    after:content-['']
                    after:block
                    after:w-[22px]
                    after:h-[20px]
                    after:absolute
                    after:-bottom-4
                    after:-right-4
                    after:border-r-3
                    after:border-b-3
                    after:transition-all
                    after:duration-300
                    after:ease-out
                    group-hover:after:-bottom-2
                    group-hover:after:-right-2
                "></span>
                <span className="
                    before:content-['']
                    before:block
                    before:w-[22px]
                    before:h-[20px]
                    before:absolute
                    before:-top-4
                    before:-right-4
                    before:border-t-3
                    before:border-r-3
                    before:transition-all
                    before:duration-300
                    before:ease-out
                    group-hover:before:-top-2
                    group-hover:before:-right-2

                    after:content-['']
                    after:block
                    after:w-[22px]
                    after:h-[20px]
                    after:absolute
                    after:-bottom-4
                    after:-left-4
                    after:border-b-3
                    after:border-l-3
                    after:transition-all
                    after:duration-200
                    after:ease-out
                    after:opacity-0
                    group-hover:after:-bottom-2
                    group-hover:after:-left-2
                    group-hover:after:opacity-100
                "></span>

                <span
                    className="
                        pointer-events-none absolute -top-2 -bottom-2 -left-2 -right-2
                        border-1 border-blue-primary
                        opacity-0
                    "
                    ref={outlineRef}
                />
            </button>
        </>
    )
}

export default CoolButton;