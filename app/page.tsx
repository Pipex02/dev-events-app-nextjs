import ExploreButton from "@/components/ExploreButton";
import EventCard from "@/components/EventCard";
import { events } from "@/lib/events";

export default function Page() {
  return (
    <div>
    <section id="hero">
      <h1 className="text-center">The Hub for Every Dev <br /> Event You Can't Miss</h1>
      <p className="text-center">Join the community of developers and find the events you want to attend</p>
      <ExploreButton />
    </section>
    <section id="events">
        <div className="mt-20 space-y-7">
            <h3>Featured Events</h3>

            <ul className="events">
                {events.map((event) => (
                    <li key={event.title}>
                        <EventCard {...event} />
                    </li>
                ))}
            </ul>
        </div>
    </section>
    </div>
  );
}
