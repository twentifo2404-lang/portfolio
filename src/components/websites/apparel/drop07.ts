import type { Product } from "@/components/websites/apparel/Drop";
import type { Look } from "@/components/websites/apparel/FitCheck";

/** Drop 07, the six pieces on sale. The main page sells them one by one; the fit check dresses the model in them. */

export const IMG = "/websites/apparel";
export const HOME = "/websites/apparel";
export const FIT = "/websites/apparel/model";

/** The strip of yellow that runs across each page. */
export const ticker = ["Senget sikit, baru cantik", "Drop 07 lands Friday, 9 pm", "300 of each, no restock", "Free shipping over RM 150"];

export const products: Product[] = [
  { id: "tee-hitam", backdrop: "#c5c3c2", name: "Tee Hitam", note: "Washed black, small mark on the chest.", price: 89, img: `${IMG}/tee-hitam.webp`, alt: "Washed black boxy T-shirt with a small Senget mark on the chest", sizes: ["S", "M", "L", "XL"] },
  { id: "tee-tulang", backdrop: "#bbb9b7", name: "Tee Tulang", note: "Bone white, the name across the back.", price: 89, img: `${IMG}/tee-tulang.webp`, alt: "Bone white boxy T-shirt with SENGET printed crooked across the back", sizes: ["S", "M", "L", "XL"] },
  { id: "tee-awas", backdrop: "#c1c1c1", name: "Tee Awas", note: "Road-sign yellow, bend-ahead graphic.", price: 89, img: `${IMG}/tee-kuning.webp`, alt: "Road-sign yellow boxy T-shirt with a black diamond warning sign on the chest", sizes: ["S", "M", "L", "XL"] },
  { id: "seluar", backdrop: "#cdcdcd", name: "Seluar Tukang", note: "Carpenter shorts in washed grey twill.", price: 129, img: `${IMG}/seluar.webp`, alt: "Baggy grey carpenter shorts with a hammer loop", sizes: ["S", "M", "L", "XL"] },
  { id: "topi", backdrop: "#c9c9c9", name: "Topi Lima", note: "Five-panel cap, yellow woven tag.", price: 59, img: `${IMG}/topi.webp`, alt: "Black five-panel cap with a small yellow tag on the front", sizes: ["One size"] },
  { id: "tote", backdrop: "#c2c2c2", name: "Beg Sikit", note: "Heavy canvas tote, holds a week of laundry.", price: 45, img: `${IMG}/tote.webp`, alt: "Natural canvas tote bag printed with the words Senget sikit", sizes: ["One size"] },
];

/** A piece as the model wears it: the product, in his size. */
const worn = (id: string, size: string) => {
  const product = products.find((p) => p.id === id)!;
  return { id: product.id, name: product.name, price: product.price, img: product.img, size };
};

/**
 * The same model, the same pose, the same spot, four times over: only the clothes change between the photographs,
 * which is what lets one be uncovered over another. Every look lists three things, so the list never changes height.
 */
export const looks: Look[] = [
  {
    id: "hitam",
    name: "Hitam",
    line: "The one we wear most. Washed black on washed grey, with the shorts sitting just under the knee.",
    photo: `${IMG}/model-hitam.webp`,
    wearing: "a washed black boxy tee and baggy grey carpenter shorts",
    pieces: [worn("tee-hitam", "L"), worn("seluar", "M")],
    own: "Socks and sneakers: his own",
  },
  {
    id: "tulang",
    name: "Tulang",
    line: "Bone on grey, cap on. The tee is plain in front and loud across the back.",
    photo: `${IMG}/model-tulang.webp`,
    wearing: "a bone white boxy tee, grey carpenter shorts and a black five-panel cap",
    pieces: [worn("tee-tulang", "L"), worn("seluar", "M"), worn("topi", "One size")],
  },
  {
    id: "awas",
    name: "Awas",
    line: "Road-sign yellow wants something quiet under it, and a tote for the walk home.",
    photo: `${IMG}/model-awas.webp`,
    wearing: "a road-sign yellow boxy tee, baggy black trousers and a canvas tote on one shoulder",
    pieces: [worn("tee-awas", "L"), worn("tote", "One size")],
    own: "Black trousers: his own",
  },
  {
    id: "lapis",
    name: "Lapis",
    line: "Layers, for cold cinemas and long bus rides: the black tee over a long sleeve.",
    photo: `${IMG}/model-lapis.webp`,
    wearing: "a washed black tee over a bone white long sleeve, baggy grey trousers and a black five-panel cap",
    pieces: [worn("tee-hitam", "L"), worn("topi", "One size")],
    own: "Long sleeve and trousers: his own",
  },
];
