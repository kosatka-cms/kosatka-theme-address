# New Address

A theme for [Kosatka](https://github.com/kosatka-cms/kosatka): an estate
agency's site - flats and houses to buy and to rent. A dark teal head;
on the front page a street of the houses on sale, each drawn from its
listing's figures (its storeys, its walls, the year it was built) with a
price tag over it, a price slider that takes the tags of the dear ones
away and a button to the list, and the chosen house under the street with
its flats. A listing is a photo, the price and the price per square
metre, the size, an enamel address plate and the house drawn small with
a marker at the flat's storey; its page - a gallery, the figures, the
plan, the map, the other flats of the house drawn at their storeys and a
viewing form. Geologica, square corners.

![New Address](https://raw.githubusercontent.com/kosatka-cms/kosatka-theme-address/main/static/screenshot.jpg)

## Screenshots

The [demo site](#a-demo-site); a picture opens the whole page.

<table>
  <tr>
    <td width="50%"><a href="docs/screenshots/home.webp"><img src="docs/screenshots/home-preview.webp" alt="The front page"></a><br>The front page</td>
    <td width="50%"><a href="docs/screenshots/listings.webp"><img src="docs/screenshots/listings-preview.webp" alt="The list"></a><br>The list with its filters and the map</td>
  </tr>
  <tr>
    <td><a href="docs/screenshots/listing.webp"><img src="docs/screenshots/listing-preview.webp" alt="A listing"></a><br>A listing</td>
    <td><a href="docs/screenshots/no-photos.webp"><img src="docs/screenshots/no-photos-preview.webp" alt="A listing without photos"></a><br>A listing without photos: its house drawn</td>
  </tr>
  <tr>
    <td><a href="docs/screenshots/district.webp"><img src="docs/screenshots/district-preview.webp" alt="A district"></a><br>A district's page</td>
    <td><a href="docs/screenshots/rent.webp"><img src="docs/screenshots/rent-preview.webp" alt="To rent"></a><br>To rent: a month's price</td>
  </tr>
  <tr>
    <td colspan="2"><a href="docs/screenshots/phone-home.webp"><img src="docs/screenshots/phone-home-preview.webp" alt="The front page on a phone" width="24%"></a> <a href="docs/screenshots/phone-listing.webp"><img src="docs/screenshots/phone-listing-preview.webp" alt="A listing on a phone" width="24%"></a><br>On a phone: the front page, a listing</td>
  </tr>
</table>

## Install

```bash
app theme add https://github.com/kosatka-cms/kosatka-theme-address
```

Then commit `themes/` and choose *New Address* on *Appearance*. See
[Distributing a theme](https://kosatka-cms.github.io/kosatka/themes/distribute/).

The maps (the list's, the districts', a listing's) are the engine's
*Maps* module: a new site has it, on an older one turn it on on
*Modules*. Without it the theme shows everything else.

More themes for Kosatka: the [themes catalog](https://github.com/kosatka-cms/themes).

## A demo site

The theme comes with a demo site in English (`demo/en.yaml`): an estate
agency in a small river town - 25 flats and houses for sale and 5 to
rent in 17 houses, several flats in some of them, with their photos,
figures, districts and pins on the map, a few with a plan, some without
photos; the list with filters and the map, the districts, a "Call me
back" form - as on the screenshots. The town and its streets are made
up, the pins stand on a real map. The pictures come with the theme
(`demo/images`). On a new site:

```bash
app install -site-name "Riverford Homes" -admin-name admin -admin-email admin@example.com \
  -language en -demo-set address
```

Everything it creates is ordinary content, Views and blocks, changed or
deleted in the admin. It sells nothing: a viewing is asked for with the
form or by phone.

The screenshots above are of it: `python3 scripts/screenshots.py
http://127.0.0.1:8080` (the demo site's address) takes them again into
`docs/screenshots/` - Python 3 and Google Chrome are all it needs.

## A listing's fields

The theme reads a listing's figures from the fields its settings name
(*Appearance → New Address → Settings*), so any content type and any
field names work; the defaults are the demo site's:

| Setting | Default | What it is |
|---|---|---|
| The content type of the listings | `listing` | its pages get the theme's listing page |
| Field: the price | `field_price` | a number; its prefix and suffix ("$", " ₽") are the field's |
| Field: the price before it was lowered | `field_old_price` | a number, struck out beside the price |
| Field: to buy or to rent | `field_deal` | a list |
| The value meaning "to rent" | `rent` | its price is a month's, no price per square metre |
| The value meaning "to buy" | `sale` | the street shows these |
| Field: a flat, a studio, a house | `field_kind` | a list; its first option isn't named in the size ("3 rooms, 78 m²"), the others are ("Studio, 31.6 m²") |
| Field: the rooms, the area | `field_rooms`, `field_area` | numbers |
| Field: the flat's storey, the storeys of the house | `field_floor`, `field_storeys` | numbers: the marker on the house drawn |
| Field: the walls | `field_walls` | a list with the options `brick`, `panel`, `monolith`, `wood` - they draw the house: brick - an old house (built before 1945) or a brick block, panel - a panel block, monolith - a tower, wood - a cottage |
| Field: the year it was built | `field_year` | a number |
| Field: the house | `field_house` | a taxonomy field, a term per house named as "Park Road, 9": the address plate (the street, the number), the flats of one house |
| Field: a line about the listing | `field_note` | a text |
| Field: the phone of the one who shows it | `field_phone` | a phone: the *Call* button |
| The address of the list of listings | `/listings` | the street's button and the plates lead there |
| Its filters' parameters: the highest price, buying or renting, the house | `price`, `deal`, `house` | the street's slider, a plate's link to its house's listings |
| Logging in and registration in the header | off | |

A field the site hasn't got is left out: a listing without the walls is
drawn as a brick one of its year, one without photos shows its house
drawn.

## Lists

A View's display can choose one of the theme's templates (*Theme
template*). They read the fields of the settings above.

- `street` - the street: the houses of the listings drawn side by side
  with the lowest price of each over it, a price slider, the chosen house
  with its flats under it. Give it the listings for sale;
- `listings` - the list's rows: the photo, the price and the price per
  square metre, the size, the plate, where it is, how many more flats
  its house has (the house field's *Tag format*: *Links with the number
  of other items*), the house drawn small;
- `cards` - large cards, the first one twice the size;
- `mini` - small cards in a row: the photo, the plate, the price (the
  old one struck out), the size;
- `house` - a listing's attachment: the other flats of its house (a
  filter *Shares terms with the current item* on the houses' vocabulary)
  drawn at their storeys on the house, the listings beside it.

On the list's page the filters go into the dark head and the order
beside the number found; a filter of a few options (to buy or to rent)
is a row of buttons. On a phone the filters fold behind a button (the
row of buttons stays) and a *List* / *Map* switch shows the sidebar's
map in place of the list.

## Regions

The engine's regions, so blocks placed for another theme stay where they
are, and the theme's own:

| Region | Where | What it is for |
|---|---|---|
| *Header* | the header | the main menu; on a phone behind the *Menu* button |
| *Header actions* | the header's end | a phone number |
| *Hero* | under the front page's title, dark | a View with the `street` template |
| *Sidebar* | beside the content, sticky | the list's map |
| *Bands* | pale bands under the content, a title large | Views with the `cards` and `mini` templates, texts |
| *Dark band, blocks side by side* | a dark band | the blocks one under another on the left, the last one (a map) on the right the whole height |
| *Call to action* | a white band at the end | a text and a form side by side |

Use the visibility of a block (*Front page only*, *Specific pages*) to
keep the front page's bands there. A new site gets the copyright block
and a "Powered by Kosatka CMS" block in *Footer bottom line*; both are
ordinary blocks to change or remove on *Blocks*.

## A listing's page

The head: the gallery of the first picture field (a picture at a time,
arrows, the others in a row; without pictures - the house drawn), the
plate, the size, where it is, the price and the price per square metre,
*Arrange a viewing* (to the *Call to action* band, when it has blocks)
and the phone. On a phone the price and the *Call* button stay at the
foot of the screen.

Then its text beside a table of its short fields, its other pictures (a
plan) and its map, each under its label, and the attached Views: the
other flats of the house drawn at their storeys, similar listings (the
demo's: the same deal and kind - flats to rent under a flat to rent).

## A house's and a district's page

The title, and beside it the subscriptions module's *Follow* button, when
the site has the module on: a visitor who follows a house hears of its
new listings. Then the term's description and its listings as rows.

## Fonts

Geologica, with Latin and Cyrillic. It comes with the theme
(`static/fonts`, SIL Open Font License 1.1) and the site serves it: no
requests to other servers.

## Translations

The theme's own strings: English, Russian, German and Spanish
(`translations/`).

## License

MIT
