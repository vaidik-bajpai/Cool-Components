import { useEffect, useRef } from "react";

const GLITCH_CHARS = "アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
const MIN_FONT_SIZE = 16;
const MAX_FONT_SIZE = 24;

class Symbol {
    x: number;
    y: number;
    text: string;
    fontSize: number;
    canvasHeight: number;
    lastTime: number;
    fps: number;
    nextFrame: number;
    timer: number;
    fontWeight: number;
    fontAlpha: number;

    constructor(lane: number, canvasHeight: number) {
        this.x = lane * MAX_FONT_SIZE;
        this.y = 0;
        this.fontSize = this.#getRandomFontSize();
        this.canvasHeight = canvasHeight;
        this.fps = this.#getRandomFPS();
        this.nextFrame = 1000 / this.fps;
        this.timer = 0;
        this.lastTime = 0;
        this.fontWeight = this.#getRandomFontWeight();
        this.fontAlpha = this.#getRandomFontAlpha();
    }

    #getRandomFontSize(): number {
        return MIN_FONT_SIZE + Math.ceil(Math.random() * (MAX_FONT_SIZE - MIN_FONT_SIZE));
    }

    #getRandomFontWeight(): number {
        const weights = [300, 400, 500, 600, 700];
        return weights[Math.floor(Math.random() * weights.length)];
    }

    #getRandomFontAlpha(): number {
        return Math.random() * 0.2;
    }

    #getRandomFPS() {
        return 5 + Math.ceil(Math.random() * 10);
    }

    draw(ctx: CanvasRenderingContext2D, timestamp: number) {
        this.text = GLITCH_CHARS.charAt(Math.floor(Math.random() * GLITCH_CHARS.length));
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;

        if (this.timer > this.nextFrame) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
            ctx.fillRect(this.x - MAX_FONT_SIZE / 2, 0, MAX_FONT_SIZE, this.canvasHeight);

            ctx.fillStyle = `rgba(0, 0, 0, ${this.fontAlpha})`;
            ctx.textAlign = 'center';
            ctx.font = `${this.fontWeight} ${this.fontSize}px monospace`;
            ctx.fillText(this.text, this.x, this.y * this.fontSize);

            if (this.y * this.fontSize > this.canvasHeight && Math.random() > 0.99) {
                this.y = 0;
                this.fontWeight = this.#getRandomFontWeight();
                this.fontAlpha = this.#getRandomFontAlpha();
                this.fps = this.#getRandomFPS();
                this.nextFrame = 1000 / this.fps;
                this.timer = 0;
            } else {
                this.y += 1;
            }

            this.timer = 0;
        } else {
            this.timer += deltaTime;
        }
    }
};

const MatrixRain = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const ctxRef = useRef<CanvasRenderingContext2D>(null);
    const lanes = useRef<number>(0);
    const symbols = useRef<Symbol[]>([]);
    const animationFrameRef = useRef(null);

    const init = () => {
        if (!canvasRef || !canvasRef.current) {
            return;
        }

        const canvas = canvasRef.current;
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;

        ctxRef.current = canvas.getContext('2d');

        lanes.current = Math.floor(canvas.width / MAX_FONT_SIZE);
    };

    const create = () => {
        for (let i = 0; i < lanes.current; i++) {
            symbols.current.push(new Symbol(i, canvasRef.current.height));
        }

        console.log(symbols.current);
    };

    const animate = (timestamp: number) => {
        symbols.current.forEach((sym) => {
            sym.draw(ctxRef.current, timestamp);
        })

        requestAnimationFrame(animate);
    };

    useEffect(() => {
        init();
        create();
        animationFrameRef.current = requestAnimationFrame(animate);

        return () => {
            if (animationFrameRef.current !== null) {
                cancelAnimationFrame(animationFrameRef.current);
            }

            symbols.current = [];
        };
    }, []);

    return (
        <canvas ref={canvasRef} />
    )
}

export default MatrixRain;