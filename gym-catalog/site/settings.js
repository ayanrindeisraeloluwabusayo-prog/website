// CHANGE THE STORE'S DETAILS, COLOURS, SIZES AND EVERY WORD HERE.
// Only change what is between the quote marks " ", the numbers, or true / false. Keep the commas.
// Parts in { } are filled in by the catalog, like {n} for a number. You can move them or take them out.
window.SETTINGS = {

  // ## Store and prices | The store's name, number and discount.
  storeName: "Your Store",      // Store name: Shown at the top of the list and to customers.
  whatsapp: "",                 // WhatsApp number: With the country code and no plus, like 2348012345678. Customers' "chat" button appears once this is filled in.
  logo: "",                     // Logo: A picture file name, like logo.png. Send the picture to Claude to add it. Empty shows the store name in words.
  logoAndName: false,           // Show the name beside the logo: Off shows only the logo.
  currency: "₦",                // Money sign: Goes in front of every price.
  discount: 20,                 // Discount percent: Taken off everything, unless an item has its own discount. [0-90]
  customersSeeEverything: true, // Customers can open the whole catalog: They also see every price. Off means they see only what you sent.

  // ## Colours | Start from a ready-made set, or tap a square to choose your own.
  mainColour: "#3159cf",        // Main colour: Buttons, ticks and savings. The one strong colour, so the eye goes there.
  textColour: "#171a20",        // Writing: Near black, so prices can be read in bright sun.
  softColour: "#565b62",        // Smaller writing: Grey, so it stays behind the names and prices.
  pageColour: "#ffffff",        // Page: White keeps the list clean.
  backdrop: "#e3e6ea",          // Behind the machines: Light grey, because most machines are black and need something pale behind them.
  stripColour: "",              // Type headings: The strip behind words like Treadmills. It follows the main colour until you choose one.
  buttonColour: "#e9ecf1",      // Second button: Pale, so it does not fight the main button.
  oldPriceLine: "#b3261e",      // Line through the old price: Red says this price is gone.
  outlineColour: "#868d96",     // Outlines: The lines around the search box and type buttons.
  lineColour: "#dfe2e6",        // Lines between items: Thin and pale, only there to separate.

  // ## Font, edges and sizes | How the writing looks, how round things are and how big they are.
  font: "Figtree",              // Font: Figtree was chosen because its numbers are wide and easy to read.
  scale: 100,                   // Size of everything: 100 is normal, lower is smaller. Changes the whole screen together. [60-130]
  boldness: 0,                  // Thickness of all the writing: Below 0 is thinner, above 0 is thicker.
  nameWeight: 600,              // Boldness of item names: Bolder is easier to scan. [400-800 by 100]
  corners: 8,                   // Corners: Left is sharp, right is round. [0-24]
  outline: 1.5,                 // Outline thickness: A thin line is enough to show a box. [0-4 by 0.5]
  listPicture: 72,              // Picture size in the list: Bigger pictures mean fewer items on the screen. [0-120 by 4]
  rowSpace: 9,                  // Space between items: More space is calmer, less space fits more. [2-24]
  nameSize: 16.5,               // Item name size in the list: [13-24 by 0.5]
  priceSize: 18,                // Price size in the list: [14-28]
  titleSize: 34,                // Item name size on its own screen: [22-52]
  bigPriceSize: 26,             // Price size on its own screen: [18-44]

  // ## Show or hide | Turn off any part you do not want.
  showSearch: true,             // Search box: With up to 200 goods, typing is faster than scrolling.
  showTypes: true,              // Type buttons: One tap shows only bikes, or only benches.
  showSort: true,               // Sorting: Lowest or highest price first.
  showCount: true,              // Number of items: The small line under the type buttons.
  showCompare: true,            // Tick boxes and Compare: For comparing goods or sending several together.
  showSend: true,               // Send buttons: Sends the goods, prices and full details.
  showOldPrice: true,           // Old price, crossed out: The saving is clear at a glance.
  showSaving: true,             // Saving line: The "20% off, save" line, so nobody has to calculate.
  showMore: true,               // Full details button: The full details are still there when you scroll.
  pictureFirst: false,          // Picture above the name: On the one-item screen. Off puts the name and price first.
  listFacts: 2,                 // Facts under each name in the list: Taken from the first specifications. [0-3]
  keyFacts: 3,                  // Facts under the big picture: Also taken from the first specifications. [0-4]

  // LOOKS OF SINGLE PARTS. The design room writes this.
  styles: {},

  // EVERY WORD
  words: {
    // ## Words on the list
    search: "Name, type or specification",       // Search box hint
    all: "All",                                  // First type button
    countOne: "{n} item",                        // Number of items, when there is one
    countMany: "{n} items",                      // Number of items
    sortType: "By type",                         // Sorting: normal
    sortLow: "Lowest price first",               // Sorting: cheapest
    sortHigh: "Highest price first",             // Sorting: dearest
    askPrice: "Ask for price",                   // When an item has no price yet
    outOfStock: "Out of stock",                  // When an item is finished
    emptyTitle: "Nothing matches that",          // When a search finds nothing
    emptyText: "Try fewer letters, or look through everything.", // Line under that
    showAll: "Show everything",                  // Button under that
    picked: "{n} picked",                        // Bar at the bottom: how many are ticked
    clear: "Clear",                              // Bar at the bottom: untick all
    sendShort: "Send",                           // Bar at the bottom: send button

    // ## Words on one item
    position: "{n} of {total}",                  // Number at the top
    saving: "{percent}% off, save {amount}",     // Saving line
    details: "Full details",                     // Full details button and heading
    noSpecs: "Ask the store for the specifications.", // When an item has no specifications
    compare: "Compare",                          // Compare button and heading
    send: "Send on WhatsApp",                    // Send button

    // ## Words on the compare screen
    missing: "Not available",                    // When an item does not have that fact
    youSave: "You save",                         // Saving row
    sendBoth: "Send both on WhatsApp",           // Send button

    // ## Words a customer sees
    giftOne: "The item you asked about, with full details.",         // Line at the top, one item
    giftMany: "The {n} items you asked about, with full details.",   // Line at the top, several items
    seeAll: "See the whole catalog",             // Button to see everything
    chat: "Chat with the store",                 // Button to message you
    chatMessage: "Hello, I am interested in:",   // Start of the message they send you

    // ## Words in the WhatsApp message you send
    message: "Here are the goods you asked about:", // First line
    messageOff: "({percent}% off)",              // After each price
    messageLink: "Pictures and full details:",   // Line above the link

    // ## Small messages that pop up
    pickedOne: "Picked. Pick one more to compare",     // After the first tick
    pickedTwo: "2 picked. Go back to compare them",    // After the second tick
    removed: "Removed",                                // After unticking
    newPrices: "New prices are in",                    // New prices found
    samePrices: "You already have the latest prices",  // No new prices
    noInternet: "No internet. Showing the saved prices", // No internet

    // ## Words in the three-dots menu
    menuTitle: "This catalog",                   // Heading
    savingNote: "Saving pictures for offline use, {n} left...", // While it saves
    savedNote: "Saved on this phone. It works without internet.", // When it has saved
    notSaved: "{n} pictures are not saved yet. Open this again with internet.", // If some did not save
    cannotSave: "Open it in Chrome or Safari to use it without internet.", // If the browser cannot save
    lastChecked: "Prices last checked:",         // Before the date
    checkPrices: "Check for new prices",         // Button
    phoneTitle: "Put it on your phone",          // Second heading
    addButton: "Add to home screen",             // Button, on phones that allow it
    androidSteps: "Open this page in Chrome. | Tap the three dots at the top. | Tap Add to Home screen.", // Steps for Android, with | between steps
    iphoneSteps: "Open this page in Safari. | Tap the Share button. | Tap Add to Home Screen. | Open it once from the new icon while you have internet.", // Steps for iPhone, with | between steps
    close: "Close",                              // Close button
    errorTitle: "The goods list did not open",   // If the list fails to open
    errorText: "Check the internet, then open the catalog again." // Line under that
  }
};
