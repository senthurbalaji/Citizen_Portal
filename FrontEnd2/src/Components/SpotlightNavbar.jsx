"use client";

import React, { useEffect, useRef, useState } from "react";
import { animate } from "framer-motion";
import { cn } from "../lib/utils";
import "./SpotlightNavbar.css";
import { Link, useLocation, useNavigate } from "react-router-dom";

export function SpotlightNavbar({
    items = [
        { label: "Home", href: "/" },
        { label: "Features", href: "/#features" },
        { label: "How It Works", href: "/#how" },
        { label: "About Us", href: "/about-us" },
        { label: "Contact", href: "/#contact" },
        { label: "Security", href: "/#Security" },
    ],
    className,
    onItemClick,
    defaultActiveIndex = 0,
}) {
    const navRef = useRef(null);
    const [activeIndex, setActiveIndex] = useState(defaultActiveIndex);
    const [hoverX, setHoverX] = useState(null);
    const location = useLocation();
    const navigate = useNavigate();

    // Refs for the "light" positions so we can animate them imperatively
    const spotlightX = useRef(0);
    const ambienceX = useRef(0);

    // Auto-detect active route
    useEffect(() => {
        const currentPath = location.pathname + location.hash;
        const index = items.findIndex(item => {
            // Simple matching logic
            if (item.href === "/" && currentPath === "/") return true;
            if (item.href !== "/" && currentPath.includes(item.href)) return true;
            return false;
        });
        if (index !== -1) {
            setActiveIndex(index);
        }
    }, [location, items]);

    useEffect(() => {
        if (!navRef.current) return;
        const nav = navRef.current;

        const handleMouseMove = (e) => {
            const rect = nav.getBoundingClientRect();
            const x = e.clientX - rect.left;
            setHoverX(x);
            // Direct update for immediate feedback
            spotlightX.current = x;
            nav.style.setProperty("--spotlight-x", `${x}px`);
        };

        const handleMouseLeave = () => {
            setHoverX(null);
            // When mouse leaves, spring the spotlight back to the active item
            const activeItem = nav.querySelector(`[data-index="${activeIndex}"]`);
            if (activeItem) {
                const navRect = nav.getBoundingClientRect();
                const itemRect = activeItem.getBoundingClientRect();
                const targetX = itemRect.left - navRect.left + itemRect.width / 2;

                animate(spotlightX.current, targetX, {
                    type: "spring",
                    stiffness: 200,
                    damping: 20,
                    onUpdate: (v) => {
                        spotlightX.current = v;
                        nav.style.setProperty("--spotlight-x", `${v}px`);
                    }
                });
            }
        };

        nav.addEventListener("mousemove", handleMouseMove);
        nav.addEventListener("mouseleave", handleMouseLeave);

        return () => {
            nav.removeEventListener("mousemove", handleMouseMove);
            nav.removeEventListener("mouseleave", handleMouseLeave);
        };
    }, [activeIndex]);

    // Handle the "Ambience" (Active Item) Movement
    useEffect(() => {
        if (!navRef.current) return;
        const nav = navRef.current;

        // Small timeout to allow DOM to settle if needed
        setTimeout(() => {
            const activeItem = nav.querySelector(`[data-index="${activeIndex}"]`);
            if (activeItem) {
                const navRect = nav.getBoundingClientRect();
                const itemRect = activeItem.getBoundingClientRect();
                const targetX = itemRect.left - navRect.left + itemRect.width / 2;

                animate(ambienceX.current, targetX, {
                    type: "spring",
                    stiffness: 200,
                    damping: 20,
                    onUpdate: (v) => {
                        ambienceX.current = v;
                        nav.style.setProperty("--ambience-x", `${v}px`);
                    },
                });
            }
        }, 50);
    }, [activeIndex]);

    const handleItemClick = (item, index) => {
        setActiveIndex(index);
        onItemClick?.(item, index);
    };

    return (
        <div className={cn("spotlight-wrapper", className)}>
            <nav
                ref={navRef}
                className="spotlight-nav"
            >
                {/* Content */}
                <ul className="nav-list">
                    {items.map((item, idx) => (
                        <li key={idx} className="nav-list-item">
                            <a
                                href={item.href}
                                data-index={idx}
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleItemClick(item, idx);

                                    const [targetPath, targetHash] = item.href.split('#');
                                    const currentPath = location.pathname;

                                    if (targetHash) {
                                        // If we are on the same page (ignoring the hash part of current location)
                                        // e.g. target is /#features and we are at /, or target is #features
                                        const isSamePage = currentPath === targetPath || (targetPath === '' || targetPath === '/');

                                        if (isSamePage) {
                                            const element = document.getElementById(targetHash);
                                            if (element) {
                                                element.scrollIntoView({ behavior: 'smooth' });
                                                // Optional: update URL without scroll/reload
                                                window.history.pushState(null, '', item.href);
                                            }
                                        } else {
                                            // Different page with hash -> navigate
                                            navigate(item.href);
                                        }
                                    } else {
                                        // No hash, standard navigation
                                        if (location.pathname !== item.href) {
                                            navigate(item.href);
                                        }
                                    }
                                }}
                                className={cn(
                                    "nav-link",
                                    activeIndex === idx ? "active" : ""
                                )}
                            >
                                {item.label}
                            </a>
                        </li>
                    ))}
                </ul>

                {/* LIGHTING LAYERS */}

                {/* 1. The Moving Spotlight (Follows Mouse) */}
                <div
                    className="spotlight-layer"
                    style={{
                        opacity: hoverX !== null ? 1 : 0,
                        background: `
              radial-gradient(
                120px circle at var(--spotlight-x) 100%, 
                var(--spotlight-color, rgba(0,0,0,0.1)) 0%, 
                transparent 50%
              )
            `
                    }}
                />

                {/* 2. The Active State Ambience (Stays on Active) */}
                <div
                    className="ambience-layer"
                    style={{
                        background: `
                  radial-gradient(
                    60px circle at var(--ambience-x) 0%, 
                    var(--ambience-color, rgba(0,0,0,1)) 0%, 
                    transparent 100%
                  )
                `
                    }}
                />
            </nav>
        </div>
    );
}

export default SpotlightNavbar;
