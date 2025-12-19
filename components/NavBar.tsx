"use client";

import Link from "next/link";
import Image from "next/image";

export default function NavBar() {
    return (
        <header>
            <nav className="flex justify-between">
                <Link href="/" className="logo">
                    <Image
                        src="/icons/logo.png"
                        alt="logo"
                        width={24}
                        height={24}
                    />
                    <p>DevEvents</p>
                </Link>
                <ul>
                    <Link href="/">Home</Link>
                    <Link href="/events">Events</Link>
                    <Link href="/create-event">Create Event</Link>
                </ul>
            </nav>
        </header>
    );
}