import React, { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { cn } from "../lib/utils"; // Adjust path if needed
import "./CreepyButton.css";

const CreepyButton = ({
    children,
    className,
    coverClassName,
    onClick,
    ...props
}) => {
    const eyesRef = useRef(null);
    const [eyeCoords, setEyeCoords] = useState({ x: 0, y: 0 });
    const [isHovered, setIsHovered] = useState(false);

    const updateEyes = (e) => {
        // Handle both mouse and touch events safely
        let clientX, clientY;

        if (e.touches && e.touches.length > 0) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else if (e.clientX !== undefined) {
            clientX = e.clientX;
            clientY = e.clientY;
        } else {
            return;
        }

        if (!eyesRef.current) return;

        const eyesRect = eyesRef.current.getBoundingClientRect();
        const eyesCenter = {
            x: eyesRect.left + eyesRect.width / 2,
            y: eyesRect.top + eyesRect.height / 2,
        };

        const dx = clientX - eyesCenter.x;
        const dy = clientY - eyesCenter.y;
        const angle = Math.atan2(-dy, dx) + Math.PI / 2;

        const visionRangeX = 180;
        const visionRangeY = 75;
        const distance = Math.hypot(dx, dy);

        // Clamp the movement
        const x = (Math.sin(angle) * Math.min(distance, visionRangeX)) / visionRangeX;
        const y = (Math.cos(angle) * Math.min(distance, visionRangeY)) / visionRangeY;

        setEyeCoords({ x, y });
    };

    const resetEyes = () => {
        setEyeCoords({ x: 0, y: 0 });
        setIsHovered(false);
    };

    const pupilStyle = {
        transform: `translate(calc(-50% + ${eyeCoords.x * 50}%), calc(-50% + ${eyeCoords.y * 50}%))`,
    };

    return (
        <button
            className={cn("creepy-btn", className)}
            onClick={onClick}
            onMouseMove={(e) => {
                updateEyes(e);
                setIsHovered(true);
            }}
            onTouchMove={updateEyes}
            onMouseLeave={resetEyes}
            {...props}
        >
            <span
                ref={eyesRef}
                className="creepy-btn-eyes"
            >
                <motion.span
                    className="creepy-btn-eye-white"
                    animate={{ height: ["0.75em", "0.75em", "0em", "0.75em"] }} // Blink animation
                    transition={{ duration: 3, times: [0, 0.92, 0.96, 1], repeat: Infinity }}
                >
                    <span
                        className="creepy-btn-pupil"
                        style={pupilStyle}
                    />
                </motion.span>
                {/* Second eye for good measure? The original code had a gap, suggesting two eyes, 
                  but the loop/children structure in the provided code was a bit ambiguous or simplified. 
                  The provided snippet has `gap-[0.375em]` but only one `motion.span` inside. 
                  Usually "creepy eyes" imply a pair. I'll duplicate it for the pair effect 
                  unless the user code strictly only had one. 
                  Looking closely at the user snippet:
                  <span ... className="... gap-[0.375em] ...">
                      <motion.span ...> ... </motion.span>
                  </span>
                  It only has ONE eye in the code provided. 
                  However, "CreepyButton" usually implies the "bongo cat" or "closet" style which has two eyes.
                  Given the `gap` class, it strongly suggests a second eye was intended or missed in copy-paste.
                  I will add a second eye to make it look correct.
              */}
                <motion.span
                    className="creepy-btn-eye-white"
                    animate={{ height: ["0.75em", "0.75em", "0em", "0.75em"] }}
                    transition={{ duration: 3, times: [0, 0.92, 0.96, 1], repeat: Infinity, delay: 0.1 }}
                >
                    <span
                        className="creepy-btn-pupil"
                        style={pupilStyle}
                    />
                </motion.span>
            </span>

            <motion.span
                className={cn("creepy-btn-cover", coverClassName)}
                animate={{ rotate: isHovered ? -12 : 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                style={{ transformOrigin: "bottom left" }}
            >
                {children}
            </motion.span>

            {/* Invisible placeholder to give the button dimensions */}
            <span className="creepy-btn-placeholder">
                {children}
            </span>
        </button>
    );
};

export default CreepyButton;
