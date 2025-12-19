import Link from "next/link";
import Image from "next/image";

export interface EventCardProps {
    title: string;
    slug: string;
    image: string;
    date: string;
    startTime: string;
    endTime: string;
    location: string;
}

export default function EventCard({ title, slug, image, date, startTime, endTime, location }: EventCardProps) {
    return (
        <Link href={`/events/${slug}`} id="event-card">
            <Image src={image} alt={title} width={410} height={300} className="poster" />

            <div className="flex flex-row gap-2">
                <Image src="/icons/pin.svg" alt="location" width={14} height={14} />
                <p>{location}</p>
            </div>

            <p className="title">{title}</p>
            
            <div className="datetime">
                <div className="flex flex-row gap-2">
                    <Image src="/icons/calendar.svg" alt="date" width={14} height={14} />
                    <p>{date} </p>
                    <p>|</p>
                </div>
                <div className="flex flex-row gap-2">
                    <Image src="/icons/clock.svg" alt="time" width={14} height={14} />
                    <div className="flex flex-row gap-2">
                        <p>{startTime}</p>
                        <p>{endTime}</p>
                    </div>
                </div>
            </div>
        </Link>
    );
}