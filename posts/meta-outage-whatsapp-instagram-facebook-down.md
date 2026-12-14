This morning my phone went quiet in the strangest way. Messages sat on one grey tick. Instagram wouldn't load. And for a few minutes, half of India did what I did: checked the Wi-Fi, restarted the phone, then opened X to see if it was just us.

It wasn't.

## What happened

On Monday, 14 December 2026, WhatsApp, Instagram, Facebook and Messenger ran into trouble for users around the world, including here in India. On Downdetector, the site that collects outage reports from users, complaints spiked across all of Meta's apps. People said messages weren't sending, feeds wouldn't load, posts wouldn't publish and media wouldn't go through.

As I write this, Meta hasn't said what caused it or how long it will take to fully fix. So I won't guess. If they publish an explanation, I'll add it here.

What I *can* talk about is the more interesting question: why do three different apps go down together, and how do you build an app that doesn't?

## Why three apps fall at once

WhatsApp, Instagram and Facebook look like separate products, but underneath they share a lot: data centres, networks, login systems, internal tools. That sharing is what makes Meta efficient. It's also why one problem can take everything down at the same time.

We've seen this before. In October 2021, a configuration change to Meta's network backbone took Facebook, Instagram and WhatsApp offline for around six hours. One change, three apps, billions of people.

## How you'd build an app to survive this

You can't make software that never fails. What you can do is make failure smaller, shorter and less painful. Here's how I'd think about it:

**1. Don't let one thing break everything.**
Find the parts that everything depends on, like login, networking and configuration, and give them backups in separate places. If one region or system goes down, another quietly takes over.

**2. Roll out changes slowly.**
Most big outages start with a change. So don't push a change to the whole world at once. Send it to 1% of servers, watch, then 10%, then everyone. If something looks wrong, undo it automatically before most people ever notice.

**3. Fail gracefully, not completely.**
If photos can't upload, text messages should still go through. If the feed can't refresh, show the last one you had. A half-working app feels very different from a blank screen.

**4. Let the phone do some of the work.**
WhatsApp already does a version of this: it saves your message on your phone and sends it when the connection comes back. The more an app can do offline, the less people feel an outage.

**5. Practise breaking things on purpose.**
Big tech teams switch off servers on purpose (it's called chaos engineering) to make sure the backups actually work. You don't want to discover a broken backup during the real thing.

**6. Talk to people early.**
A simple status page saying "we know, we're on it" stops millions of people from restarting their phones and blaming their Wi-Fi.

## The ops lesson for the rest of us

This is the part I care about most. So many small businesses in India run entirely on WhatsApp: orders, customer support, team updates. When it goes down, the business goes down with it.

If that's you, have a backup channel ready *before* you need it: an email list, an SMS option, or even a pinned "if WhatsApp is down, call us on…" message. Keep your important customer contacts somewhere other than one app. It costs nothing on a normal day and saves you on a day like today.

Outages will keep happening. The teams that come out fine are the ones who planned for them on a quiet Tuesday.
