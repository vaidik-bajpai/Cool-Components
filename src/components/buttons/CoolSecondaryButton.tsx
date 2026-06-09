import { useGSAP } from "@gsap/react";
import gsap from "gsap"
import { useRef } from "react"

interface CoolSecondaryButtonInterface {
    text: string
}

const CoolSecondaryButton = ({
    text
}: CoolSecondaryButtonInterface) => {
    const outlineRef = useRef<HTMLSpanElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);

    const handleMouseEnter = () => {
        if(!outlineRef) return;

        gsap.fromTo(outlineRef.current, {
            opacity: 0.8,
            
        }, {
            duration: 0.2,
            opacity: 0,
            ease: "power3.out",
        })
    }

    useGSAP(() => {
        if(!buttonRef || !buttonRef.current) return;
        const button = buttonRef.current;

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
                overwrite: "auto"
            })
        }

        const handleMouseLeave  = () => {
            gsap.to(button, {   
                x: 0,
                y: 0,
                duration: 0.7,
                ease: "elastic.out(1, 0.4)",
                overwrite: "auto",
            })
        }

        button.addEventListener("mousemove", handleMouseMove)
        button.addEventListener("mouseleave", handleMouseLeave)

        return () => {
            button.removeEventListener("mousemove", handleMouseMove)
            button.removeEventListener("mouseleave", handleMouseLeave)
        }
    }, [])

    return (
        <button className="
            font-jetbrains px-8 py-4 border border-bg-secondary/50 group relative isolate bg-transparent 
            hover:border-blue-primary

            before:absolute before:-inset-px
            before:-z-10
            before:content-['']
            before:bg-[linear-gradient(90deg,theme(colors.blue.primary)_0%,theme(colors.blue.primary)_100%)]
            before:duration-200
            before:scale-x-0
            before:opacity-0
            before:transition-all
            before:origin-left
            hover:before:bg-[position:0_0]
            hover:before:opacity-10
            hover:before:scale-x-100
        " 
        onMouseEnter={handleMouseEnter}
        ref={buttonRef}
        >
            {text}

            <span className="
                before:border-blue-primary
                before:content-['']
                before:absolute
                before:-top-4
                before:-left-4
                before:h-[15px]
                before:w-[15px]
                before:border-t-2
                before:border-l-2
                before:transform-all
                group-hover:before:-top-2
                group-hover:before:-left-2
                group-hover:before:opacity-100
                before:opacity-0
                before:duration-200

                after:content-['']
                after:border-blue-primary
                after:absolute
                after:-top-4
                after:-right-4
                after:h-[15px]
                after:w-[15px]
                after:border-t-2
                after:border-r-2
                after:transform-all
                group-hover:after:-top-2
                group-hover:after:-right-2
                group-hover:after:opacity-100
                after:opacity-0
                after:duration-200
            "></span>
            <span className="
                before:content-['']
                before:border-blue-primary
                before:absolute
                before:-bottom-4
                before:-left-4
                before:h-[15px]
                before:w-[15px]
                before:border-b-2
                before:border-l-2
                before:transform-all
                group-hover:before:-bottom-2
                group-hover:before:-left-2
                group-hover:before:opacity-100
                before:opacity-0
                before:duration-200

                after:content-['']
                after:border-blue-primary
                after:absolute
                after:-bottom-4
                after:-right-4
                after:h-[15px]
                after:w-[15px]
                after:border-b-2
                after:border-r-2
                after:transform-all
                group-hover:after:-bottom-2
                group-hover:after:-right-2
                group-hover:after:opacity-100
                after:opacity-0
                after:duration-200
            "></span>

            <span ref={outlineRef} className="
                absolute
                -inset-2
                bg-transparent
                opacity-0
                border-1
                pointer-events-none
                group-hover:border-blue-primary
            ">
            </span>
        </button>
    )
}

export default CoolSecondaryButton