import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";

interface CoolGlitchTextInterface {
  text: string;
}





const CoolGlitchText = ({ text }: CoolGlitchTextInterface) => {
    const glitchChars = [
        "▀", //"▁", "▂", "▃", "▄", "▅", "▆", "▇",
        "█", // "▉", "▊", "▋", "▌", "▍", "▎", "▏",
        "▐", "░", //"▒", "▓", "▔", "▕", "▖", "▗",
        // "▘", "▙", "▚", "▛", "▜", "▝", "▞", "▟",
        "■",
        "▲", "△", "▼", "▽",
        "◆", "◇",
        ...text
    ];

    const randChar = () =>
  glitchChars[Math.floor(Math.random() * glitchChars.length)];

const randInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const randomNoise = (length: number) =>
  Array.from({ length }, randChar).join("");

    const textRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef(0);
  const totalFramesRef = useRef(90);

  const scramble = () => {
    if (!textRef.current) return;

    frameRef.current = 0;
    totalFramesRef.current = randInt(80, 120);

    gsap.ticker.remove(tick);
    gsap.ticker.add(tick);
  };

  const tick = () => {
    if (!textRef.current) return;

    const frame = frameRef.current;
    const totalFrames = totalFramesRef.current;
    const progress = frame / totalFrames;

    let output = "";

    [...text].forEach((char, index) => {
      if (char === " ") {
        output += " ";
        return;
      }

      const positionBias = index / text.length;
      const revealChance = progress * 1.35 - positionBias * 0.45;

      if (Math.random() < revealChance) {
        output += char;
      } else {
        output += randChar();
      }
    });

    const chaos = 1 - progress;

    const leftNoiseLength =
      Math.random() < chaos ? randInt(0, Math.ceil(chaos * 4)) : 0;

    const rightNoiseLength =
      Math.random() < chaos ? randInt(0, Math.ceil(chaos * 6)) : 0;

    output =
      randomNoise(leftNoiseLength) +
      output +
      randomNoise(rightNoiseLength);

    textRef.current.textContent = output;
    frameRef.current++;

    if (frameRef.current >= totalFrames) {
      gsap.ticker.remove(tick);
      textRef.current.textContent = text;
    }
  };

  useGSAP(() => {
    if (!textRef.current) return;

    textRef.current.textContent = text;
    scramble();

    return () => {
      gsap.ticker.remove(tick);
    };
  }, [text]);

  return (
    <div
      ref={textRef}
      className="glitch-text text-xl font-jetbrains text-black font-bold"
      onMouseEnter={scramble}
    >
      {text}
    </div>
  );
};

export default CoolGlitchText;