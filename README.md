# Bolt Food Merchant Catalog: an illustrative strategy

An application case study prepared by Tamara Bezljudova for the Senior Product Manager, Merchant Catalog application at Bolt.

Live demo:

- GitHub Pages: https://tbezljudova-bit.github.io/merchant-catalog-application-case/
- Grok Build: https://menu-catalog.apps.grok.bot

![The opening of the case](docs/screenshots/case-opening.png)

The case opens with the strategy, who prepared it, and what it adds on top of Bolt today.

## What's inside

### The case

A public audit of menus in Tallinn, Riga and Vilnius, and an illustrative year-one return.

![Coverage by city and type](docs/screenshots/case-coverage.png)

Coverage by city and type, with the share of items that show a photo, a description, allergen text, or a dietary tag.

![Illustrative year-one return](docs/screenshots/case-roi.png)

An illustrative year-one return, with a switch between the low, base, and high cases.

### Merchant import

A merchant starts from a link, a photo, or a file, then clears anything that blocks going live.

![Import start](docs/screenshots/merchant-import.png)

Import a menu from a link, a photo, or a file. Bolt's current options stay on the page.

![Ready draft](docs/screenshots/merchant-draft.png)

The ready draft groups fixes that block going live, and recommended changes, including allergens the merchant confirms.

### Ops review

Reviewers see who has waited longest against a 24 hour goal, and can approve a menu or send it back.

![Waiting list](docs/screenshots/ops-queue.png)

Twenty-three merchants waiting to go live, with hours waited and a view of how an agent could approve more of them later.

![Merchant review](docs/screenshots/ops-review.png)

A merchant review, with a bulk approve and a way to send the menu back.

All data, metrics, and the strategy are illustrative. Sources are cited in the case. This prototype is not affiliated with Bolt.

```bash
npm install
npm run dev
```
