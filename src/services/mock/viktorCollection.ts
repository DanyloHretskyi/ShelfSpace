import type { Item, Shelf } from '../../domain/types'

const collections: {
  id: string
  destinationId: 'books' | 'vinyl' | 'miniatures'
  title: string
  description: string
  category: string
  tags: string[]
  finds: [name: string, image: string, description: string][]
}[] = [
  {
    id: 'darkroom', destinationId: 'miniatures', title: 'Darkroom finds', description: 'Film gear from the days before autofocus.',
    category: 'Cameras', tags: ['film', 'analog'],
    finds: [
      ['Silver rangefinder', 'film-camera.webp', 'A fully mechanical camera with a worn olive strap.'],
      ['Compact 35 mm camera', 'camera.svg', 'Small enough to keep in a coat pocket.'],
      ['Rangefinder with amber film', 'film-camera.webp', 'Paired with a roll saved for autumn light.'],
    ],
  },
  {
    id: 'postmarks', destinationId: 'vinyl', title: 'Faraway postmarks', description: 'Postage and correspondence sorted by subject.',
    category: 'Stamps', tags: ['postal history', 'paper'],
    finds: [
      ['Blue and copper stamp album', 'stamp-album.webp', 'Two pages of engraved stamps with railway and coastal motifs.'],
      ['Coastal lighthouse stamps', 'stamp-album.webp', 'A small group of used stamps with clear cancellations.'],
      ['Railway commemorative stamps', 'stamp-album.webp', 'Engraved locomotives and stations on aged paper.'],
    ],
  },
  {
    id: 'timepieces', destinationId: 'vinyl', title: 'Keeping time', description: 'Mechanical watches with a little wear on the case.',
    category: 'Watches', tags: ['brass', 'mechanical'],
    finds: [
      ['Brass pocket watch', 'pocket-watch.webp', 'A cream dial and a winding crown polished by use.'],
      ['Hunter-case watch', 'pocket-watch.webp', 'The hinged cover still closes with a sharp click.'],
      ['Railway pocket watch', 'pocket-watch.webp', 'A readable face with bold markers for checking the time quickly.'],
    ],
  },
  {
    id: 'streetcars', destinationId: 'miniatures', title: 'Streetcars in miniature', description: 'Small models from an imagined city tramway.',
    category: 'Models & Kits', tags: ['railway', 'scale model'],
    finds: [
      ['Crimson streetcar', 'model-tram.webp', 'Hand-painted red and ivory with a short display track.'],
      ['Depot building kit', 'miniature.svg', 'Painted in subdued colors to match the street scenes.'],
      ['Ivory-roof streetcar', 'model-tram.webp', 'A variation with weathering around the lower panels.'],
    ],
  },
  {
    id: 'field-guides', destinationId: 'books', title: 'Field guide library', description: 'Pocket books for looking a little closer outdoors.',
    category: 'Books & Comics', tags: ['botany', 'field guides'],
    finds: [
      ['Pocket fern guide', 'forest.svg', 'Handy drawings for distinguishing the smaller ferns.'],
      ['Illustrated book of mushrooms', 'books.svg', 'A compact edition with carefully annotated plates.'],
      ['Guide to upland birds', 'forest.svg', 'A few pencil marks from an earlier owner.'],
    ],
  },
  {
    id: 'record-sleeves', destinationId: 'vinyl', title: 'Sleeves and grooves', description: 'Records chosen as much for their sleeves as their sound.',
    category: 'Vinyl & Music', tags: ['vinyl', 'instrumental'],
    finds: [
      ['Late Train Sessions', 'record.svg', 'A live instrumental set in its original paper sleeve.'],
      ['Evening Quartet', 'vinyl.svg', 'A quiet pressing with a beautifully restrained cover.'],
      ['Night Signals', 'record.svg', 'A late-night radio recording with handwritten liner notes.'],
    ],
  },
  {
    id: 'illustrated', destinationId: 'books', title: 'Illustrated editions', description: 'Books with embossed covers, maps, and good paper.',
    category: 'Books & Comics', tags: ['illustrations', 'hardcover'],
    finds: [
      ['The Lantern Road', 'books.svg', 'A clothbound story with a foldout map.'],
      ['The Orchard in Winter', 'forest.svg', 'Woodcuts printed on soft, uncoated paper.'],
      ['Tales from a River Town', 'books.svg', 'A small run illustrated by a local printmaker.'],
    ],
  },
  {
    id: 'dioramas', destinationId: 'miniatures', title: 'Small-scale scenes', description: 'Handmade pieces for tiny streets and landscapes.',
    category: 'Miniatures', tags: ['handmade', 'diorama'],
    finds: [
      ['Forest railway cottage', 'miniature.svg', 'A hand-painted cottage with a steep moss-colored roof.'],
      ['Platform shelter', 'model-tram.webp', 'Part of a tram stop scene built on a narrow base.'],
      ['Mountain station building', 'miniature.svg', 'Windows and trim are cut from thin card.'],
    ],
  },
  {
    id: 'print-drawer', destinationId: 'books', title: 'Print drawer', description: 'Paper ephemera kept flat between sheets of tissue.',
    category: 'Art & Prints', tags: ['printmaking', 'paper'],
    finds: [
      ['Aerial contact sheet', 'camera.svg', 'A set of small proof prints made from negatives.'],
      ['Hillside woodcut', 'forest.svg', 'A dark green impression with the block texture still visible.'],
      ['Engraved bookplate', 'books.svg', 'Gold ink on heavy cream stock for a private library.'],
    ],
  },
]

export const viktorDemoCollections = collections.map(
  ({ id, destinationId, title, description, category, tags, finds }, shelfIndex) => {
    const legacyShelf: Shelf = {
      id: `viktor-demo-${id}`,
      ownerId: 'olena',
      title,
      description,
      coverUrl: `/images/${finds[0][1]}`,
    }
    const items: Item[] = finds.map(([name, image, itemDescription], order) => ({
      id: `viktor-demo-${id}-${order + 1}`,
      shelfId: destinationId,
      ownerId: 'olena',
      name,
      description: itemDescription,
      category,
      tags,
      imageUrl: `/images/${image}`,
      order,
      createdAt: new Date(Date.UTC(2026, 10, 8 + shelfIndex, 10 + order)).toISOString(),
    }))
    return { destinationId, legacyShelf, items }
  },
)
