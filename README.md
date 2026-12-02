# Bottega

Back office for a small online shop that sells handmade ceramics: sales overview, orders and customers. Built with Angular and my [Tessera](https://github.com/Matteo-Caridi/tessera) components.

**[Open the app](https://matteo-caridi.github.io/bottega/)**

The shop, "Terra & Fuoco", is made up. The data (about 5,300 orders over twelve months) is generated in the browser from a fixed seed, so every visit shows the same numbers and the tests can rely on them.

## What it does

- **Overview**: last month's revenue, orders, average order value and returning customers, each compared with the month before; revenue by month; best sellers; latest orders. A callout links straight to the orders waiting to be shipped.
- **Orders**: the full list in one scrollable view, filtered by text (order number, customer, city), status and period. Filters are kept in the URL, so a filtered view can be bookmarked or shared. An order opens in a dialog, where it can be marked as shipped, with Undo in the confirmation toast.
- **Customers**: searchable, sortable and paginated, ordered by spend.
- Light and dark theme, remembered between visits; usable with the keyboard and a screen reader; works down to phone width.

## How it's built

- Angular 22, standalone components, Signals and `OnPush` everywhere; each page is lazy loaded.
- UI from Tessera (text field, select, table, dialog, toast, switch), installed from a packed build in `vendor/` until the library is on npm.
- The order list uses the CDK virtual scroll: only the rows on screen are in the DOM, so filtering thousands of orders stays instant.
- The revenue chart is plain SVG. Twelve bars didn't justify a charting library; the values are also available as a table for screen readers and for anyone who prefers numbers.
- Aggregates (monthly totals, best sellers, repeat rate) are `computed` signals over the order list, so marking an order as shipped updates the badge, the overview and the list together.

## Development

```bash
npm install
npm start        # http://localhost:4200
npm test
```
