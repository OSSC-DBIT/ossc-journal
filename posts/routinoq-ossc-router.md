## The problem

Our club had a strange problem. We had internet, and we had no router.

What we did have was a server, sitting in the club, wired into the campus network and into our LAN. The connection was there, humming away in a box on a shelf. The trouble was getting it off that shelf and into everyone's phones and laptops. A server is not a router. It was not built to hand out Wi-Fi to a room full of people.

So two of us, [Mithun Gowda B](https://github.com/mithun50) and [Pavan Gowda S K](https://github.com/PavanGowda1906), both core members of the OpenSource Students Club, decided to build the missing piece ourselves. We call it [routinoq](https://github.com/OSSC-DBIT/routinoq), the OSSC Router.

## The idea

The plan was almost suspiciously simple. Take a tiny [Arduino UNO Q](https://www.arduino.cc/), a small and inexpensive board, and plug it into our server with a single USB cable. The server already had the internet. Over that one cable, the little board quietly draws the connection from the server, and then it does the one thing the server could not: it puts that internet into the air as Wi-Fi.

Switch it on, and a network called "ossc router" appears in the room. Phones join it, laptops join it, and the whole club is online, all of it flowing through a board small enough to sit in your palm.

## What it turned into

Once we had Wi-Fi coming out of the board, we kept going, because a good router is more than just a signal. routinoq now gives the club a proper network:

- A **main network** for members, and a separate **guest network** that is kept apart from everything else, so visitors can get online without touching the club's own devices.
- A **VPN**, so members can reach the club network safely from home, as if they were sitting in the room.
- **Ad blocking and sensible filtering** built in, so the browsing is cleaner for everyone by default.
- A **calm, simple web page** to manage all of it, instead of the usual confusing router screens.

It behaves like a real, grown-up router. It just happens to be one we built, running on our own hardware, with no monthly box rented from anyone.

## Why we wrote it in Rust

The board is small, so everything running on it has to be lean. That is exactly why we chose Rust.

Rust let us keep the whole thing light on its feet. We were careful about memory from the start, so the router uses very little of it and leaves the little board plenty of room to breathe. Each part of the router is its own small, self-contained program, kept separate from the others, so a hiccup in one piece cannot drag the rest down. The result is something that starts up in seconds and then simply stays up, quietly doing its job for days at a time. For a device that the entire club leans on to get online, "boring and reliable" is the highest compliment we can give it.

## Keeping an eye on it from anywhere

There was one catch with tucking a router next to the server. It lives in a corner, often out of Wi-Fi range from where we actually sit and work. If something went wrong, we would be the last to know.

So we taught it to talk to us. routinoq has a **Telegram bot** built in. It messages us on its own when something needs attention, like the board running warm, and we can message it back from anywhere to ask how things are going. We do not need to be in the room, or even on the same network. The router sits quietly in its corner and keeps us posted, wherever we happen to be.

## Built by the club, open for everyone

routinoq is open source. We built it for our own club, to solve our own very real "internet but no router" problem, but the whole thing is out in the open for anyone to read, learn from, or build on.

- The project: [github.com/OSSC-DBIT/routinoq](https://github.com/OSSC-DBIT/routinoq)
- Built by: [Mithun Gowda B](https://github.com/mithun50) and [Pavan Gowda S K](https://github.com/PavanGowda1906), two core members of the OpenSource Students Club, DBIT.

It started as a cable, a tiny board, and a question: could we turn our server's internet into Wi-Fi ourselves? It turns out we could. Build. Break. Contribute.

## Acknowledgements

We are sincerely grateful to [Dr. Dheeraj D](https://github.com/dijju), Convener of OSSC, and [Mr. Bharath A](https://github.com/Bharatha375), Faculty Coordinator of OSSC, for their immersive guidance and constant support throughout this project. Thank you for backing us and helping us bring routinoq to life.
