# Èlú Clothes, Lagos

A clothes shop for one label. Every piece is Èlú's own, and everything can be ordered: 49 pieces, from agbada to ripped jean shorts, plus a hoodie you dye and print yourself.

*Èlú* is the Yoruba name of the plant behind indigo-dyed adire cloth. That gave the site its one idea: by day the page is undyed cotton, by night it has been through the indigo vat. Each section is a panel of the same garment, and scrolling sews it to the next.

## Run it

```bash
cd elu
npm install
npm run dev        # work on it
npm run build      # makes dist/, which can sit on any web host, in any folder
npm test           # 54 quick checks: sums, sizes, search, catalogue, photos
npm run e2e        # shops in the built site with a real browser
```

`npm run e2e` needs `npm run build` first, and Playwright: `npm i -D playwright && npx playwright install chromium`.

## Where each reference went

| Reference | In the shop | File |
| --- | --- | --- |
| boost.ai boxes | The first screen. The small cards are photographs of the work: cut, sew, press | `sections/Hero.tsx` |
| Horseshoe Ridge card | The product card. The round arrow orders: press it, pick a size, and it flies into the bag | `components/PieceCard.tsx` |
| Infinite Space | The fitting room: 26 outfits on three rails, kaftans, jeans and casual. Tap a card and the person puts that outfit on. On a phone the person stands in the middle with the cards under their feet | `sections/Fitting.tsx`, `lib/dress.ts` |
| PRODUCTIVITY+ papers | CUT, DYE, SEW, WEAR: how a piece is made, flying past as you scroll | `sections/Papers.tsx`, `three/` |
| Fashion DENIM | DENIM, with a person standing in as the letter I | `sections/Denim.tsx` |
| Hands holding jeans | The hands under the denim, and the hand that carries your bag: one folded layer for each thing in it | `sections/Hands.tsx`, `components/Stack.tsx` |
| The list that turns into bars | Denim prices that turn into what one wear costs | `sections/Hands.tsx` |
| Nike collage | The yellow tracksuit, one photo cut into pieces | `sections/Sun.tsx` |
| FIGHT | FIGHT the harmattan: the coats | `sections/Fight.tsx` |
| Peeking through the page | Two hands tear the page open and the blank hoodie is behind it | `sections/Slit.tsx` |
| Kick off your design career | Kick off your own hoodie: dye it, write on it, order it | `sections/Make.tsx` |
| Connecting you to experiences | Search by where you are going in it | `sections/Find.tsx` |
| Picture this + Profiles | The comments, joined: tap a name and their cursor brings what they bought and said | `sections/Talk.tsx` |
| Moon and sun switch | Day cloth or indigo night, in the bar and big in the footer. Press it or drag it slowly | `components/Toggle.tsx`, `lib/theme.ts` |
| We provide the best house | The shop page: people on a round platform you can turn, with the search card in front | `pages/Shop.tsx`, `components/Platform.tsx` |

## What is real and what is practice

Real: the bag, sums, delivery fees (free from ₦150,000), sizes, search, filters, the fitting room, the hoodie maker, and a checkout that checks Nigerian phone numbers.

Practice, until you connect it:

- **Paying.** Nobody is charged and no order is sent anywhere. Connect it in `shop.place()` in `src/lib/shop.ts`.
- **Following an order.** The steps move on a timer (`STEP_MS`), not with a real rider.
- **Comments.** The six on show are samples, and the page says so. New ones are kept only on the visitor's own device (`src/data/said.ts`).

Before selling for real:

1. Photograph your own pieces. These photos are free to use, but they show other makers' clothes.
2. Check that the name is free to use and register it.
3. Replace prices, cloth weights and sewing times in `src/data/pieces.ts` with your own.

## Change things

- **Add a piece:** one entry in `src/data/pieces.ts`, then its pictures in `public/img/piece` (big), `card` and `thumb`. `npm test` says if one is missing or the wrong size.
- **Put it in the fitting room:** a cut-out picture in `public/img/look` and one line in `src/data/looks.ts`, with the rail it hangs on.
- **Colours, day and night:** the top of `src/styles/base.css`. Every colour slides between its two ends as the switch is dragged.
- **Delivery areas and fees:** `ZONES` in `src/lib/shop.ts`.

It works from 320 px phones to wide screens, upright or sideways, with only a keyboard, with motion switched off, and in browsers that refuse to store anything. Buttons, pictures and form errors are labelled for screen readers.

## Photographs

All from [Unsplash](https://unsplash.com/license), cut out, cropped and colour-matched for the shop.

Kaftans and agbada: Bruno Ngarukiye. Straight jean and stone jean: Or Hakim. Railway denim set: Stephen Tettey Atsu. Half-and-half set: kevin Clonee. Curve jean: McFollis. Ripped jean shorts: Simon Ebele. Night denim jacket: Saie Hussain. Stripe shirt: Faizan Bhadarka. Court set and stone suit: Praise Judah. Mango and pepper sweatshirts: SJ Objio. Sketch shirt: Sanket Mishra. Black crew knit: Devin Santiago. Mint tee: Anton Polidovets. Brick shirt: Daniel Deiev. Flare jean, wide trouser, big tee: Anton K Wibowo. Clay, ink-dot and rope-belt dresses, tie-waist jean: engin akyurt. Cropped jacket: Good Faces. Hoodie and the hands that tear the page: Mediamodifier. Lilac dress, rose shirt, powder set: McFollis. Denim shirt dress: Cleopas Monbest. Wrap coat: chantelle taylor. Trench and the face behind the page: Christian Agbede. Check knit: Dam Dam. Ember knit: AZUKI .V. The carrying hand: Towfiqu barbhuiya. Jeans: Claire Abdo. Arms and the empty hand: Sincerely Media. Cloth being cut: SIL Group, Oyemike Princewill. Sewing: Nasiru Othman. Ironing: Dzulfikar Alkautsar. Rider: ib daye. Parcel: RoseBox. Rail of clothes: AZUKI .V. Rest of the workshop: Erwin Bosman, Metin Ozer, mark wang, Samuel Jerónimo, Jimmy Liu. Portraits beside the comments: Good Faces, McFollis, Jabari Timothy, Diana Simumpande, Emediong Umoh, INFRAME Studio's.

Photographer not recorded, Unsplash photo id: cable knit 1574201635302, sun tracksuit 1515886657613, cape coat 1603189343302, thread 1586216583199, denim close-up 1706802196230.

Typeface: [Anybody](https://github.com/Etcetera-Type-Co/Anybody) by Etcetera Type Co, SIL Open Font License.
