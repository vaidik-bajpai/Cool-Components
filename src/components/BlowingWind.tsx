import { useEffect, useRef } from "react";

interface Leaf {
    x: number;
    y: number;
    velocityX: number;
    velocityY: number;
    radius: number;

    angle: number;
    angularVelocity: number;

    twist: number;
    twistSpeed: number;

    swayOffset: number;
    swaySpeed: number;
    swayAmount: number;

    windResponse: number;
    gravity: number;
    drag: number;
    opacity: number;
}

const BlowingWind = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const ctxRef = useRef<CanvasRenderingContext2D | null>(null);

    const WIND_SPEED_X = useRef<number>(650);

    const MIN_LEAF_SIZE = useRef<number>(5);
    const MAX_LEAF_SIZE = useRef<number>(10);
    const MAX_LEAF_ONSCREEN = useRef<number>(10);

    const leafArray = useRef<Leaf[]>([]);
    const animationFrameId = useRef<number | null>(null);
    const lastTimeRef = useRef<number>(0);
    const GRAVITY = useRef<number>(120);
    const TERMINAL_VELOCITY_Y = useRef<number>(260);
    const WIND_DRAG = useRef<number>(0.995);
    const BASE_WIND_SPEED = useRef<number>(180);
    const GUST_STRENGTH = useRef<number>(180);
    const MAX_FALL_SPEED = useRef<number>(180);

    const sizeRef = useRef({
        width: 1,
        height: 1,
        scale: 1,
    });

    const updateCanvasSize = () => {
        const canvas = canvasRef.current;
        if (!canvas || !canvas.parentElement) return;

        const parent = canvas.parentElement;
        const rect = parent.getBoundingClientRect();

        const dpr = window.devicePixelRatio || 1;

        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;

        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctxRef.current = ctx;

        /**
         * 1 means around desktop/full width.
         * Smaller parent = smaller scale.
         * Larger parent = slightly larger scale.
         */
        sizeRef.current = {
            width: rect.width,
            height: rect.height,
            scale: Math.max(0.55, Math.min(1.25, rect.width / 1200)),
        };
    };

    const getLeafCount = () => {
        const { width, height } = sizeRef.current;

        const area = width * height;

        return Math.max(6, Math.min(40, Math.floor(area / 45000)));
    };

    const createLeaf = (): Leaf => {
        const { width, height, scale } = sizeRef.current;

        const minSize = 2 * scale;
        const maxSize = 6 * scale;

        const radius = minSize + Math.random() * (maxSize - minSize);

        const baseWind = width * 0.18;
        const randomWind = width * 0.08;

        return {
            x: -radius - Math.random() * width * 0.25,
            y: Math.random() * height * 0.85,

            velocityX: baseWind + Math.random() * randomWind,
            velocityY: -height * 0.04 + Math.random() * height * 0.08,

            radius,

            angle: Math.random() * Math.PI * 2,
            angularVelocity: (Math.random() - 0.5) * 3,

            twist: Math.random() * Math.PI * 2,
            twistSpeed: 3 + Math.random() * 8,

            swayOffset: Math.random() * Math.PI * 2,
            swaySpeed: 0.8 + Math.random() * 2.5,
            swayAmount: height * (0.025 + Math.random() * 0.04),

            windResponse: 0.8 + Math.random() * 2.4,
            gravity: height * (0.05 + Math.random() * 0.08),
            drag: 0.985 + Math.random() * 0.012,

            opacity: 0.35 + Math.random() * 0.65,
        };
    };
    const createLeafArray = () => {
        leafArray.current = [];

        const count = getLeafCount();

        for (let i = 0; i < count; i++) {
            const leaf = createLeaf();

            // Spread leaves across the parent on first render
            leaf.x = Math.random() * sizeRef.current.width;
            leaf.y = Math.random() * sizeRef.current.height;

            leafArray.current.push(leaf);
        }
    };

    const drawLeaf = (leaf: Leaf) => {
        const ctx = ctxRef.current;
        if (!ctx) return;

        const size = leaf.radius;

        /**
         * This creates fake 3D twisting.
         * When twistScale is near 1, the leaf is wide.
         * When twistScale is near 0, the leaf looks thin/sideways.
         */
        const twistScale = Math.cos(leaf.twist);
        const visibleWidth = Math.max(Math.abs(twistScale), 0.12);

        ctx.save();

        ctx.translate(leaf.x, leaf.y);
        ctx.rotate(leaf.angle);
        ctx.scale(twistScale < 0 ? -visibleWidth : visibleWidth, 1);
        ctx.globalAlpha = leaf.opacity;

        ctx.beginPath();

        ctx.moveTo(0, -size * 2);

        ctx.bezierCurveTo(
            size * 1.4,
            -size * 1.2,
            size * 1.4,
            size * 1.2,
            0,
            size * 2
        );

        ctx.bezierCurveTo(
            -size * 1.4,
            size * 1.2,
            -size * 1.4,
            -size * 1.2,
            0,
            -size * 2
        );

        ctx.closePath();

        const gradient = ctx.createLinearGradient(0, -size * 1.8, 0, size * 1.8);
        gradient.addColorStop(0, "rgba(255,255,255,0.95)");
        gradient.addColorStop(0.45, "rgba(255,255,255,0.85)");
        gradient.addColorStop(0.7, "rgba(240,245,255,0.65)");
        gradient.addColorStop(1, "rgba(255,255,255,0.35)");

        ctx.fillStyle = gradient;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(0, -size * 1.6);
        ctx.lineTo(0, size * 1.6);
        ctx.strokeStyle = "#d7f5a4";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.globalAlpha = 1;

        ctx.restore();
    };

    const drawLeaves = () => {
        for (let i = 0; i < leafArray.current.length; i++) {
            drawLeaf(leafArray.current[i]);
        }
    };

    const updateLeaves = (deltaTime: number, time: number) => {
        const { width, height } = sizeRef.current;

        const baseWind = width * 0.18;
        const gustStrength = width * 0.16;
        const maxFallSpeed = height * 0.22;

        const gust =
            baseWind +
            Math.sin(time * 0.7) * gustStrength +
            Math.sin(time * 2.3) * width * 0.05 +
            Math.sin(time * 4.8) * width * 0.025;

        for (let i = 0; i < leafArray.current.length; i++) {
            const leaf = leafArray.current[i];

            leaf.velocityX +=
                (gust - leaf.velocityX) * leaf.windResponse * deltaTime;

            leaf.velocityX *= Math.pow(leaf.drag, deltaTime * 60);

            leaf.velocityY += leaf.gravity * deltaTime;
            leaf.velocityY = Math.min(leaf.velocityY, maxFallSpeed);

            const verticalBreeze =
                Math.sin(time * leaf.swaySpeed + leaf.swayOffset) * leaf.swayAmount;

            leaf.x += leaf.velocityX * deltaTime;
            leaf.y += (leaf.velocityY + verticalBreeze) * deltaTime;

            leaf.angle +=
                leaf.angularVelocity * deltaTime +
                Math.sin(time * leaf.swaySpeed + leaf.swayOffset) * 0.015;

            leaf.twist += leaf.twistSpeed * deltaTime;

            if (leaf.x - leaf.radius > width || leaf.y - leaf.radius > height) {
                leafArray.current[i] = createLeaf();
            }
        }
    };

    const animate = (time: number) => {
        const canvas = canvasRef.current;
        const ctx = ctxRef.current;

        if (!canvas || !ctx) return;

        const deltaTime = (time - lastTimeRef.current) / 1000;
        lastTimeRef.current = time;

        const seconds = time / 1000;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        updateLeaves(deltaTime, seconds);
        drawLeaves();

        animationFrameId.current = requestAnimationFrame(animate);
    };
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !canvas.parentElement) return;

        updateCanvasSize();
        createLeafArray();

        const resizeObserver = new ResizeObserver(() => {
            updateCanvasSize();

            const targetCount = getLeafCount();

            while (leafArray.current.length < targetCount) {
                leafArray.current.push(createLeaf());
            }

            while (leafArray.current.length > targetCount) {
                leafArray.current.pop();
            }
        });

        resizeObserver.observe(canvas.parentElement);

        animationFrameId.current = requestAnimationFrame(animate);

        return () => {
            resizeObserver.disconnect();

            if (animationFrameId.current) {
                cancelAnimationFrame(animationFrameId.current);
            }
        };
    }, []);

    return (
        <div className="w-screen h-screen bg-black">
            <canvas ref={canvasRef} className="block h-full w-full" />
        </div>
    );
};

export default BlowingWind;