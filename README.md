# Bloop

A coffee shop you can order from, where the navbar is the cup you are filling.

Every drink you add drops into the bar at the top of the page and the coffee rises. When it reaches the brim, delivery is free. When it is empty, there is nothing to pay for.

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks and writes the site to `dist/`. It runs from any folder or host. |
| `npm test` | The rules of the shop: prices, delivery, opening hours, bookings, springs. |
| `npm run build && npm run e2e` | Orders coffee in a real browser, on desktop and phone, every way it can be done. |

## What a customer can do

- Say where they are and see how long delivery takes and what it costs.
- Browse the menu, see what is inside each drink, and add it with one tap.
- Build a drink from nothing: two wooden hands hold the glass and pour in whatever you pull or pick. Size, milk, shots, ice, something sweet, and a name written on the glass.
- Order for delivery, pickup or a table, now or later, once or every week.
- Pay by card, transfer or cash (see the note below), then follow the order live.
- Book a table for up to eight, at four cafés, within opening hours.
- Order the same again from the tracking page.

The cup, the order and the booking survive a reload. Everything works by keyboard, and people who ask their device for less motion get a calm version.

## Make it a real shop

This is a concept. Nothing is charged and no coffee is made; the site says so in the footer, at checkout and on the tracking page. To open for business:

1. **`src/config.ts`** has the name, city, opening hours, free-delivery line and WhatsApp number. Fill in `whatsapp` and customers can send you their finished order as a message.
2. **`src/data/drinks.ts`** is the menu, with prices and allergens. **`src/data/places.ts`** has the cafés and the delivery areas. The delivery time and fee come from the distance between them, in `quote()` in `src/lib/order.ts`.
3. **Payments.** Choosing "card" ends where Paystack or Flutterwave would take over. That handover needs a merchant account and a small server, so it is not included. The site never asks for a card number itself.
4. **Orders.** `submit` in `src/pages/Checkout.tsx` checks the form, makes the order and keeps it in the customer's own browser. Send it to a server, a sheet or an inbox from there to receive it.

## Where the ideas came from

Eleven designs and three videos were joined into one shop.

| Reference | Where it lives now |
| --- | --- |
| Watch concept video | The hero: a drink that comes apart into what is inside it |
| Starbucks green, Nike Cloud, teal landing page | Three of the five hero worlds: *crumble*, *cloud*, *black* |
| Sip & Flow | The *swirl* world, and "Stay a while", where you book a table |
| Puppet strings and stage curtain | The *velvet* world, and "You pull the strings", a small theatre where two puppeteer's hands build your drink |
| UI colour set | "How dark do you take it?", the menu as a paint chart |
| Binoculars looking through paper | The finder, where two cups of coffee look for you |
| Profile card | The product cards |
| Accordion of pictures | "Four ways to get it" |
| Fragmented poster | "Sliced", a glass cut into its layers |
| New Circus | The Night Shift, a menu that opens after ten |
| Liquid, gooey interface video | The navbar, the steppers, the drops |
| "All in one place" motion video | The edit of the promo film |

## How it is built

React, TypeScript and Vite, with GSAP for sequences and Lenis for scrolling. No UI kit and no 3D engine: the liquid is a small water simulation on a canvas (`src/lib/water.ts`), the puppet theatre works out every finger, string and drop itself (`src/lib/puppets.ts`), and the drinks are photographs, cut out by hand and by script.

```
src/config.ts      the shop's own settings
src/data/          drinks, places, colour worlds
src/lib/           the rules of the shop, and the physics
src/components/    the navbar, the cup, product and choice panels
src/sections/      the home page, top to bottom
src/pages/         checkout and live tracking
tests/             rules, and real orders in a real browser
promo/             the finished promo film
```

## Credits

**Fonts** (SIL Open Font License): Bagel Fat One, Geologica, Covered By Your Grace.

**Film**: `promo/bloop-promo.mp4` is the full promo, and the site plays a shorter cut without the contact card. It opens on a delivery rider who pulls up, waves and asks who ordered the coffee; the rider and the toy town were modelled in Blender for this film. Both voices are synthetic (Kokoro, Apache 2.0). The music, the scooter and every bubble were synthesised too, so there is nothing to license.

**Photographs**: all from [Unsplash](https://unsplash.com/license), free to use. Each is listed by its file name, so `https://images.unsplash.com/photo-<id>` opens the original.

<details>
<summary>Photo list</summary>

| Used for | Id |
| --- | --- |
| Caramel Crumble | 1579888071069-c107a6f79d82 |
| Slow Swirl | 1461023058943-07fcbe16d735 |
| Strawberry Cloud | 1579954115545-a95591f28bfc |
| Velvet Mocha | 1577805947697-89e18249d767 |
| Long black | 1572286258217-40142c1c6a70 |
| Takeaway cup | 1578314675249-a6910f80cc4e |
| Glass you build, sliced glass | 1504753793650-d4a2b783c15e, 1520031607889-97ba0c7190ff |
| Cream, cold brew, malt, cookie shake | 1589396575653-c09c794ff6a6, 1499961024600-ad094db305cc, 1553787499-6f9133860278, 1619158401201-8fa932695178 |
| Flat white, latte, cappuccino, cortado, espresso | 1534778101976-62847782c213, 1595434091143-b375ced5fe5c, 1485808191679-5f86510681a2, 1534687941688-651ccaafbff8, 1610889556528-9a770e32642f |
| Matcha, boba, zobo, croissant | 1515823064-d6e0c04616a7, 1558857563-b371033873b8, 1601390395693-364c0e22031a, 1555507036-ab1f4038808a |
| Night Shift | 1610632380989-680fe40816c6 |
| Beans, biscuit, chocolate, honey, almond | 1587734195503-904fca47e0e9, 1597733153203-a54d0fbc47de, 1511381939415-e44015466834, 1558642452-9d2a7deb7f62, 1548907040-4baa42d10919 |
| Cherry, strawberry, ice | 1528821128474-27f963b062bf, 1601004890684-d8cbf643f5f2, 1527661591475-527312dd65f5, 1513558161293-cdaf765ed2fd |
| Leaves, clouds, pink sky | 1501004318641-b39e6451bec6, 1614594975525-e45190c55d0b, 1419833173245-f59e1b93f9ee, 1501630834273-4b5604d2ee31 |
| Hand and milk jug | 1592663527359-cf6642f54cff |
| Puppeteer's hands, by Anna Khromova | 1787922279979-1b9fee936790 |
| Stage curtain, by Rob Laughter | 1514306191717-452ec28c7814 |
| Milk bottle, by No Revisions | 1576186726115-4d51596775d1 |
| Coconut, by Tijana Drndarski | 1588413336022-43f5326d33b4 |
| Portafilter, by Jonathan Carroll | 1605394947004-fc9a5e73a85f |
| Caramel, by Yulia Khlebnikova | 1568657704598-602700bd9694 |
| Oats, by Jocelyn Morales | 1598048851887-0263d4f43e73 |
| Eight cups on a table | 1498804103079-a6351b050096 |
| Coffee-cup eyes | 1510591509098-f4fdc6d0ff04 |
| Rider and scooter | 1617347454431-f49d7ff5c3b1 |
| Pickup, table, weekly beans | 1495474472287-4d71bcdd2085, 1554118811-1e0d58224f24, 1494314671902-399b18174975 |
| Glass in "Stay a while" | 1517701550927-30cf4ba1dba5 |
| Yaba, Lekki, Ikeja, Victoria Island | 1554118811-1e0d58224f24, 1600093463592-8e36ae95ef56, 1534040385115-33dcb3acba5b, 1521017432531-fbd92d768814 |

</details>

Designed and built by [Chris](https://portfolio1-five-gules-77.vercel.app/).
