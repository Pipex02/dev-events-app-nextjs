"use client";

import { ArrowDown } from "lucide-react";

export default function ExploreButton() {
    return (
        <button type="button" className="mt-7 mx-auto"id="explore-btn" onClick={() => { console.log("Explore Events") }}>
            <a href="#events">Explore Events <ArrowDown className="ml-2" size={20} /></a>
        </button>
    );
}