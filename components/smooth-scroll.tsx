"use client";
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css"; // recommended stylesheet; fixes edge cases

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.1,                      // lower = floatier; keep 0.08–0.12 for e-commerce
        smoothWheel: true,
        anchors: { offset: -190 },      // match  sticky header height
      }}
    >
      {children}
    </ReactLenis>
  );
}