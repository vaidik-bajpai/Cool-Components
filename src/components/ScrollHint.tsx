import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ArrowDown } from 'lucide-react'

interface ScrollHintInterface {
    text: string
}

const ScrollHint = ({text}: ScrollHintInterface) => {
    useGSAP(() => {
        gsap.to(".animated-arrow", {
            opacity: 1,
            yPercent: 30,
            yoyo: true,
            repeat: -1,
            duration: 1,
        })
    }, [])

    return (
        <div className="font-jetbrains flex flex-col justify-center items-center tracking-wide leading-[1.4] text-xs select-none text-gray-400 gap-3">
            <div className=''>{text}</div>
            <ArrowDown className='animated-arrow opacity-50'/>
        </div>
    )
}

export default ScrollHint