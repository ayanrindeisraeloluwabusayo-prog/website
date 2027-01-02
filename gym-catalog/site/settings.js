// CHANGE THE STORE'S DETAILS, COLOURS AND WORDS HERE.
// Only change what is between the quote marks " ". Keep the commas.
window.SETTINGS = {
  // The store
  storeName: "Your Store",
  whatsapp: "",                 // with country code and no plus or spaces, like "2348012345678"
  logo: "",                     // a picture inside the pictures folder, like "logo.png". Empty = store name in words

  // Prices
  currency: "₦",
  discount: 20,                 // percent off everything, unless goods.csv gives an item its own discount

  // What customers can open from a link you send them
  customersSeeEverything: true, // true = they get a "See the whole catalog" button. false = no button

  // Colours. Each one is a code; find codes by searching "colour picker" on Google
  mainColour: "#3159cf",        // buttons, ticks and savings. The one strong colour, so the eye goes there
  textColour: "#171a20",        // the writing. Near black, so it can be read outdoors
  backdrop: "#e3e6ea",          // the grey behind the machines. Dark machines stand out on it
  oldPriceLine: "#b3261e",      // the line through the old price. Red says "this price is gone"

  // Lettering. Choose one: Figtree, Inter, Plus Jakarta Sans, Archivo, Nunito, Sora
  font: "Figtree",

  // Edges
  corners: 8,                   // 0 = sharp corners, 8 = slightly soft, 24 = very round
  outline: 1.5,                 // thickness of the lines around the search box and type buttons
  outlineColour: "#868d96",     // colour of those lines

  // Words on the buttons
  words: {
    search: "Name, type or specification",
    details: "Full details",
    compare: "Compare",
    send: "Send on WhatsApp",
    seeAll: "See the whole catalog",
    chat: "Chat with the store",
    missing: "Not available",     // shown in Compare when an item has no such fact
    message: "Here are the goods you asked about:"
  }
};
