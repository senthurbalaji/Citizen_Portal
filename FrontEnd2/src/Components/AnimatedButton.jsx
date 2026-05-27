import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';
import './AnimatedButton.css';

const AnimatedButton = ({
    children = 'Browse Components',
    className = '',
    as = 'button',
    onClick,
    href,
    to,
    ...rest
}) => {
    // Determine the component to render
    // If 'to' is provided, we might want to use Link from react-router-dom, 
    // but the animation props need to be on a motion component.
    // Framer motion can animate custom components if they forward refs.
    // For simplicity, we use the 'as' prop logic or default to motion.button/motion.a

    // If 'as' is a string (e.g. 'button', 'a'), use motion[as].
    // If 'as' is a component (e.g. Link), use motion(as) or motion.create(as).
    // framer-motion v10+ uses motion(Component).
    const Component = typeof as === 'string' ? (motion[as] || motion.button) : motion(as);

    // Animation configuration
    const transition = {
        stiffness: 20,
        damping: 15,
        mass: 2,
        scale: {
            type: 'spring',
            stiffness: 10,
            damping: 5,
            mass: 0.1,
        },
    };

    const whileTap = { scale: 0.97 };

    return (
        <Component
            {...rest}
            onClick={onClick}
            href={href}
            whileTap={whileTap}
            transition={transition}
            className={cn('animated-btn', className)}
        >
            <motion.span
                className="animated-btn-text"
                style={{
                    WebkitMaskImage:
                        'linear-gradient(-75deg, white calc(var(--mask-x) + 20%), transparent calc(var(--mask-x) + 30%), white calc(var(--mask-x) + 100%))',
                    maskImage:
                        'linear-gradient(-75deg, white calc(var(--mask-x) + 20%), transparent calc(var(--mask-x) + 30%), white calc(var(--mask-x) + 100%))',
                }}
                initial={{ '--mask-x': '100%' }}
                animate={{ '--mask-x': '-100%' }}
                transition={{
                    repeat: Infinity,
                    duration: 1,
                    ease: 'linear',
                    repeatDelay: 1,
                }}
            >
                {children}
            </motion.span>

            <motion.span
                className="animated-btn-shine"
                style={{
                    background:
                        'linear-gradient(-75deg, transparent 30%, var(--shine) 50%, transparent 70%)',
                    backgroundSize: '200% 100%',
                    mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                    maskComposite: 'exclude',
                    WebkitMask:
                        'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                    WebkitMaskComposite: 'xor',
                }}
                initial={{ backgroundPosition: '100% 0', opacity: 0 }}
                animate={{
                    backgroundPosition: ['100% 0', '0% 0'],
                    opacity: [0, 1, 0],
                }}
                transition={{
                    duration: 1,
                    repeat: Infinity,
                    ease: 'linear',
                    repeatDelay: 1,
                }}
            />
        </Component>
    );
};

export default AnimatedButton;
